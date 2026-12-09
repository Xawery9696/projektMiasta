"use client";

import dynamic from "next/dynamic";
import { useRouter } from "next/navigation";
import { useState } from "react";

// Leaflet nie działa przy renderowaniu na serwerze, więc mapa ładuje się tylko w przeglądarce.
const LeafletMap = dynamic(() => import("./LeafletMap"), {
  ssr: false,
  loading: () => <div className="map-loading">Ładowanie mapy…</div>,
});

// Fazy gry: "start" | "guessing" | "revealed" | "finished"
export default function Game({ leaderboard }) {
  const router = useRouter();
  const [phase, setPhase] = useState("start");
  const [nick, setNick] = useState("");
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const [gameId, setGameId] = useState(null);
  const [round, setRound] = useState(1);
  const [totalRounds, setTotalRounds] = useState(5);
  const [city, setCity] = useState(null); // { id, name }
  const [guess, setGuess] = useState(null); // { lat, lng }
  const [reveal, setReveal] = useState(null); // { distanceKm, score, truth }
  const [next, setNext] = useState(null); // { id, name, round } albo null po ostatniej rundzie
  const [totalScore, setTotalScore] = useState(0);
  const [results, setResults] = useState([]); // [{ city, distanceKm, score }]

  async function call(url, payload) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error ?? "Coś poszło nie tak.");
    return data;
  }

  async function start(e) {
    e.preventDefault();
    setError(null);
    setBusy(true);
    try {
      const data = await call("/api/game/start", { nick });
      setGameId(data.gameId);
      setRound(data.round);
      setTotalRounds(data.totalRounds);
      setCity(data.city);
      setGuess(null);
      setReveal(null);
      setTotalScore(0);
      setResults([]);
      setPhase("guessing");
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  async function submit() {
    if (!gameId || !guess || !city) return;
    setError(null);
    setBusy(true);
    try {
      const data = await call("/api/game/guess", { gameId, lat: guess.lat, lng: guess.lng });
      setReveal({ distanceKm: data.distanceKm, score: data.score, truth: data.truth });
      setTotalScore(data.totalScore);
      setResults((r) => [...r, { city: data.truth.name, distanceKm: data.distanceKm, score: data.score }]);
      setNext(data.next);
      setPhase("revealed");
      if (data.finished) router.refresh(); // odśwież ranking
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  function nextCity() {
    if (!next) {
      setPhase("finished");
      return;
    }
    setCity({ id: next.id, name: next.name });
    setRound(next.round);
    setGuess(null);
    setReveal(null);
    setNext(null);
    setPhase("guessing");
  }

  if (phase === "start") {
    return (
      <main className="shell">
        <section className="intro">
          <h1>Zgadnij, gdzie jest miasto</h1>
          <p>Dostajesz nazwę polskiego miasta i klikasz na pustej mapie tam, gdzie według Ciebie leży. Pięć rund, im bliżej, tym więcej punktów.</p>
          <form onSubmit={start} className="nick-form">
            <label htmlFor="nick">Twój nick</label>
            <input id="nick" value={nick} onChange={(e) => setNick(e.target.value)} minLength={2} maxLength={20} required autoComplete="nickname" />
            <button type="submit" disabled={busy || nick.trim().length < 2}>{busy ? "Start…" : "Zacznij grę"}</button>
          </form>
          {error && <p role="alert" className="error">{error}</p>}
        </section>
        {leaderboard}
      </main>
    );
  }

  if (phase === "finished") {
    return (
      <main className="shell">
        <section className="intro">
          <h1>Koniec gry, {nick.trim()}</h1>
          <p className="big-score">{totalScore} pkt</p>
          <table className="table">
            <thead><tr><th>Runda</th><th>Miasto</th><th>Odległość</th><th>Punkty</th></tr></thead>
            <tbody>
              {results.map((r, i) => (
                <tr key={i}><td>{i + 1}</td><td>{r.city}</td><td>{r.distanceKm} km</td><td>{r.score}</td></tr>
              ))}
            </tbody>
          </table>
          <button onClick={() => setPhase("start")}>Zagraj jeszcze raz</button>
        </section>
        {leaderboard}
      </main>
    );
  }

  return (
    <div className="game">
      <header className="hud">
        <div>
          <span className="hud-label">Runda</span> <strong>{round}/{totalRounds}</strong>
        </div>
        <div className="city">{city?.name}</div>
        <div>
          <span className="hud-label">Punkty</span> <strong>{totalScore}</strong>
        </div>
      </header>

      <div className="map-wrap">
        <LeafletMap guess={guess} truth={reveal?.truth ?? null} locked={phase === "revealed"} onPick={setGuess} />
      </div>

      <footer className="bar">
        {phase === "guessing" && (
          <>
            <span className="hint">{guess ? "Możesz przesunąć znacznik kolejnym kliknięciem." : "Kliknij na mapie, gdzie leży to miasto."}</span>
            <button onClick={submit} disabled={!guess || busy}>{busy ? "Liczę…" : "Zatwierdź"}</button>
          </>
        )}
        {phase === "revealed" && reveal && (
          <>
            <span className="result">
              <strong>{reveal.distanceKm} km</strong> od celu, <strong>+{reveal.score} pkt</strong>
            </span>
            <button onClick={nextCity}>{next ? "Następne miasto" : "Zobacz podsumowanie"}</button>
          </>
        )}
        {error && <span role="alert" className="error">{error}</span>}
      </footer>
    </div>
  );
}
