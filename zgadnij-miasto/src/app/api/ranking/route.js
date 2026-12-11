import { supabaseAdmin } from "@/lib/supabaseAdmin";

export async function GET() {
  const { data, error } = await supabaseAdmin
    .from("games")
    .select("id, nick, total_score")
    .eq("status", "finished")
    .order("total_score", { ascending: false })
    .order("finished_at", { ascending: true })
    .limit(20);

  if (error) {
    return Response.json({ error: "Nie udało się wczytać rankingu." }, { status: 500 });
  }
  return Response.json({ games: data });
}
