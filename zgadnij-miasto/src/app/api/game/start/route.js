import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { isNickValid } from "@/lib/validation";
import { ROUNDS_PER_GAME } from "@/lib/geo";

export async function POST(req) {
  const body = await req.json();

  if (!isNickValid(body.nick)) {
    return Response.json({ error: "Nick musi mieć od 2 do 20 znaków." }, { status: 400 });
  }
  const nick = body.nick.trim();


  const { data: cities } = await supabaseAdmin.rpc("pick_random_cities", { n: ROUNDS_PER_GAME });
  if (cities === null || cities.length < ROUNDS_PER_GAME) {
    return Response.json({ error: "Za mało miast w bazie." }, { status: 500 });
  }


  const { data: game } = await supabaseAdmin.from("games").insert({ nick }).select("id").single();
  if (game === null) {
    return Response.json({ error: "Nie udało się utworzyć gry." }, { status: 500 });
  }


  const rounds = [];
  for (let i = 0; i < cities.length; i++) {
    rounds.push({ game_id: game.id, round_number: i + 1, city_id: cities[i].id });
  }
  const { error } = await supabaseAdmin.from("rounds").insert(rounds);
  if (error) {
    await supabaseAdmin.from("games").delete().eq("id", game.id);
    return Response.json({ error: "Nie udało się utworzyć rund." }, { status: 500 });
  }

  
  return Response.json({
    gameId: game.id,
    city: { id: cities[0].id, name: cities[0].name, round: 1 },
  });
}
