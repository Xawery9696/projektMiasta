import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isGuessValid } from "@/lib/validation";
import { calcScore, haversineKm, ROUNDS_PER_GAME } from "@/lib/geo";

export async function POST(req) {
  const body = await req.json();
  const gameId = body.gameId;

  if (!isGuessValid(body.lat, body.lng)) {
    return Response.json({ error: "Współrzędne muszą leżeć w Polsce." }, { status: 400 });
  }

  const { data: game } = await supabaseAdmin
    .from("games")
    .select("status, total_score")
    .eq("id", gameId)
    .maybeSingle();
  if (game === null) {
    return Response.json({ error: "Nie ma takiej gry." }, { status: 404 });
  }
  if (game.status === "finished") {
    return Response.json({ error: "Ta gra jest już zakończona." }, { status: 409 });
  }

 
  const { data: round } = await supabaseAdmin
    .from("rounds")
    .select("id, round_number, city_id")
    .eq("game_id", gameId)
    .is("guessed_at", null)
    .order("round_number", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (round === null) {
    return Response.json({ error: "Brak aktywnej rundy." }, { status: 409 });
  }


  const { data: city } = await supabaseAdmin
    .from("cities")
    .select("name, lat, lng")
    .eq("id", round.city_id)
    .single();
  if (city === null) {
    return Response.json({ error: "Nie znaleziono miasta." }, { status: 500 });
  }


  const distanceKm = haversineKm(body.lat, body.lng, city.lat, city.lng);
  const score = calcScore(distanceKm);

  const { data: saved, error } = await supabaseAdmin
    .from("rounds")
    .update({
      guess_lat: body.lat,
      guess_lng: body.lng,
      distance_km: distanceKm,
      score: score,
      guessed_at: new Date().toISOString(),
    })
    .eq("id", round.id)
    .is("guessed_at", null)
    .select("id");
  if (error) {
    return Response.json({ error: "Błąd zapisu strzału." }, { status: 500 });
  }
  if (saved.length === 0) {
    return Response.json({ error: "W tej rundzie strzał już oddano." }, { status: 409 });
  }

  const totalScore = game.total_score + score;
  const result = {
    distanceKm: Math.round(distanceKm * 10) / 10,
    score: score,
    totalScore: totalScore,
    truth: { name: city.name, lat: city.lat, lng: city.lng },
    next: null,
  };

  if (round.round_number === ROUNDS_PER_GAME) {

    await supabaseAdmin
      .from("games")
      .update({ total_score: totalScore, status: "finished", finished_at: new Date().toISOString() })
      .eq("id", gameId);
  } else {
    
    await supabaseAdmin.from("games").update({ total_score: totalScore }).eq("id", gameId);

    const { data: nextRound } = await supabaseAdmin
      .from("rounds")
      .select("round_number, city_id")
      .eq("game_id", gameId)
      .eq("round_number", round.round_number + 1)
      .single();
    const { data: nextCity } = await supabaseAdmin
      .from("cities")
      .select("id, name")
      .eq("id", nextRound.city_id)
      .single();

    result.next = { id: nextCity.id, name: nextCity.name, round: nextRound.round_number };
  }

  return Response.json(result);
}
