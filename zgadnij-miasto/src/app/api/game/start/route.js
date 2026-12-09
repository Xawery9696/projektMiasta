import { NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { parseNick } from "@/lib/validation";
import { ROUNDS_PER_GAME } from "@/lib/geo";

export async function POST(req) {
  const body = await req.json().catch(() => null);
  const nick = parseNick(body?.nick);
  if (!nick) {
    return NextResponse.json({ error: "Nick musi mieć od 2 do 20 znaków." }, { status: 400 });
  }

  const db = supabaseAdmin();

  const { data: cities, error: pickError } = await db.rpc("pick_random_cities", { n: ROUNDS_PER_GAME });
  if (pickError || !cities || cities.length < ROUNDS_PER_GAME) {
    return NextResponse.json({ error: "Za mało miast w bazie." }, { status: 500 });
  }

  const { data: game, error: gameError } = await db.from("games").insert({ nick }).select("id").single();
  if (gameError || !game) {
    return NextResponse.json({ error: "Nie udało się utworzyć gry." }, { status: 500 });
  }

  const rows = cities.map((c, i) => ({
    game_id: game.id,
    round_number: i + 1,
    city_id: c.id,
  }));
  const { error: roundsError } = await db.from("rounds").insert(rows);
  if (roundsError) {
    await db.from("games").delete().eq("id", game.id);
    return NextResponse.json({ error: "Nie udało się utworzyć rund." }, { status: 500 });
  }

  // Do przeglądarki idzie tylko id i nazwa miasta – bez współrzędnych.
  const first = cities[0];
  return NextResponse.json({
    gameId: game.id,
    round: 1,
    totalRounds: ROUNDS_PER_GAME,
    city: { id: first.id, name: first.name },
  });
}
