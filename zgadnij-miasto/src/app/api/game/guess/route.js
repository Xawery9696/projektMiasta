import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isUuid, parseGuess } from "@/lib/validation";
import { calcScore, haversineKm, ROUNDS_PER_GAME } from "@/lib/geo";

export async function POST(req) {
  const body = await req.json().catch(() => null);
  if (!isUuid(body?.gameId)) {
    return NextResponse.json({ error: "Nieprawidłowe id gry." }, { status: 400 });
  }
  const guess = parseGuess(body?.lat, body?.lng);
  if (!guess) {
    return NextResponse.json({ error: "Współrzędne muszą leżeć w Polsce." }, { status: 400 });
  }

  const db = supabaseAdmin();
  const gameId = body.gameId;

  const { data: game } = await db.from("games").select("id, status").eq("id", gameId).maybeSingle();
  if (!game) return NextResponse.json({ error: "Nie ma takiej gry." }, { status: 404 });
  if (game.status === "finished") {
    return NextResponse.json({ error: "Ta gra jest już zakończona." }, { status: 409 });
  }

  // Aktualna runda to pierwsza bez strzału – klient nie wybiera, którą rundę strzela,
  // więc nie można ominąć rundy ani wrócić do poprzedniej.
  const { data: current } = await db
    .from("rounds")
    .select("id, round_number, city_id")
    .eq("game_id", gameId)
    .is("guessed_at", null)
    .order("round_number", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (!current) return NextResponse.json({ error: "Brak aktywnej rundy." }, { status: 409 });

  const { data: city } = await db
    .from("cities")
    .select("id, name, lat, lng")
    .eq("id", current.city_id)
    .single();
  if (!city) return NextResponse.json({ error: "Nie znaleziono miasta." }, { status: 500 });

  const distanceKm = haversineKm(guess.lat, guess.lng, city.lat, city.lng);
  const score = calcScore(distanceKm);

  // Warunek guessed_at IS NULL w UPDATE: drugi strzał w tę samą rundę
  // (np. podwójne kliknięcie) nie zaktualizuje żadnego wiersza.
  const { data: updated, error: updateError } = await db
    .from("rounds")
    .update({
      guess_lat: guess.lat,
      guess_lng: guess.lng,
      distance_km: distanceKm,
      score,
      guessed_at: new Date().toISOString(),
    })
    .eq("id", current.id)
    .is("guessed_at", null)
    .select("id");
  if (updateError) return NextResponse.json({ error: "Błąd zapisu strzału." }, { status: 500 });
  if (!updated || updated.length === 0) {
    return NextResponse.json({ error: "W tej rundzie strzał już oddano." }, { status: 409 });
  }

  const { data: scored } = await db.from("rounds").select("score").eq("game_id", gameId).not("guessed_at", "is", null);
  const totalScore = (scored ?? []).reduce((sum, r) => sum + (r.score ?? 0), 0);

  const finished = current.round_number >= ROUNDS_PER_GAME;
  let next = null;

  if (finished) {
    await db
      .from("games")
      .update({ status: "finished", total_score: totalScore, finished_at: new Date().toISOString() })
      .eq("id", gameId);
  } else {
    await db.from("games").update({ total_score: totalScore }).eq("id", gameId);
    const { data: nextRound } = await db
      .from("rounds")
      .select("round_number, city_id")
      .eq("game_id", gameId)
      .eq("round_number", current.round_number + 1)
      .single();
    if (nextRound) {
      const { data: nextCity } = await db.from("cities").select("id, name").eq("id", nextRound.city_id).single();
      if (nextCity) next = { id: nextCity.id, name: nextCity.name, round: nextRound.round_number };
    }
  }

  return NextResponse.json({
    round: current.round_number,
    distanceKm: Math.round(distanceKm * 10) / 10,
    score,
    totalScore,
    truth: { name: city.name, lat: city.lat, lng: city.lng },
    finished,
    next,
  });
}
