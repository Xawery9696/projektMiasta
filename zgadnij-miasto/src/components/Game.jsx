"use client";

import dynamic from "next/dynamic";
import { useState } from "react";
import EndScreen from "@/components/EndScreen";
import StartScreen from "@/components/StartScreen";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { ROUNDS_PER_GAME } from "@/lib/geo";


const LeafletMap = dynamic(() => import("./LeafletMap"), { ssr: false });


async function sendPost(url, data) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });
  const json = await res.json();
  if (!res.ok) {
    throw new Error(json.error);
  }
  return json;
}

export default function Game() {

  const [phase, setPhase] = useState("start");
  const [nick, setNick] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const [gameId, setGameId] = useState(null);
  const [city, setCity] = useState(null); 
  const [guess, setGuess] = useState(null); 
  const [reveal, setReveal] = useState(null);
  const [totalScore, setTotalScore] = useState(0);
  const [results, setResults] = useState([]); 

  async function startGame(e) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      const data = await sendPost("/api/game/start", { nick: nick });
      setGameId(data.gameId);
      setCity(data.city);
      setGuess(null);
      setReveal(null);
      setTotalScore(0);
      setResults([]);
      setPhase("guessing");
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  async function sendGuess() {
    setError("");
    setBusy(true);
    try {
      const data = await sendPost("/api/game/guess", { gameId: gameId, lat: guess.lat, lng: guess.lng });
      const newResult = { city: data.truth.name, distanceKm: data.distanceKm, score: data.score };
      setReveal(data);
      setTotalScore(data.totalScore);
      setResults([...results, newResult]);
      setPhase("revealed");
    } catch (err) {
      setError(err.message);
    }
    setBusy(false);
  }

  function goToNextRound() {
    
    if (reveal.next === null) {
      setPhase("finished");
      return;
    }
    setCity(reveal.next);
    setGuess(null);
    setReveal(null);
    setPhase("guessing");
  }

  if (phase === "start") {
    return <StartScreen nick={nick} setNick={setNick} onStart={startGame} busy={busy} error={error} />;
  }

  if (phase === "finished") {
    return <EndScreen nick={nick} totalScore={totalScore} results={results} onRestart={() => setPhase("start")} />;
  }

  
  return (
    <div className="flex h-dvh flex-col">
      <header className="grid grid-cols-[1fr_auto_1fr] items-center gap-3 border-b bg-card px-4 py-2">
        <div className="text-sm">
          <span className="text-muted-foreground">Runda</span>{" "}
          <strong>
            {city.round}/{ROUNDS_PER_GAME}
          </strong>
        </div>
        <h1 className="text-center font-serif text-2xl font-bold sm:text-3xl">{city.name}</h1>
        <div className="text-right text-sm">
          <span className="text-muted-foreground">Punkty</span> <strong>{totalScore}</strong>
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <LeafletMap guess={guess} truth={reveal ? reveal.truth : null} locked={phase === "revealed"} onPick={setGuess} />
      </div>

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t bg-card px-4 py-3">
        {phase === "guessing" && (
          <>
            <span className="text-sm text-muted-foreground">
              {guess ? "Możesz przesunąć znacznik kolejnym kliknięciem." : "Kliknij na mapie, gdzie leży to miasto."}
            </span>
            <Button size="lg" className="w-full sm:w-auto" onClick={sendGuess} disabled={guess === null || busy}>
              {busy ? "Liczę…" : "Zatwierdź"}
            </Button>
          </>
        )}

        {phase === "revealed" && (
          <>
            <span>
              <strong className="text-truth">{reveal.distanceKm} km</strong> od celu, <strong>+{reveal.score} pkt</strong>
            </span>
            <Button size="lg" className="w-full sm:w-auto" onClick={goToNextRound}>
              {reveal.next === null ? "Zobacz podsumowanie" : "Następne miasto"}
            </Button>
          </>
        )}

        {error && (
          <Alert variant="destructive" className="w-full">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
      </footer>
    </div>
  );
}
