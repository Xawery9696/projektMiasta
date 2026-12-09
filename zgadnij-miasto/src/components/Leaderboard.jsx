import { connection } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";

export default async function Leaderboard() {
  await connection(); // ranking zawsze pobierany przy otwarciu strony
  const { data, error } = await supabaseAdmin()
    .from("games")
    .select("id, nick, total_score, finished_at")
    .eq("status", "finished")
    .order("total_score", { ascending: false })
    .order("finished_at", { ascending: true })
    .limit(20);

  return (
    <section className="board">
      <h2>Ranking, 20 najlepszych gier</h2>
      {error && <p className="error">Nie udało się wczytać rankingu.</p>}
      {!error && (!data || data.length === 0) && <p>Nikt jeszcze nie skończył gry. Możesz być pierwszy.</p>}
      {data && data.length > 0 && (
        <ol className="rank">
          {data.map((g) => (
            <li key={g.id}>
              <span className="rank-nick">{g.nick}</span>
              <span className="rank-score">{g.total_score} pkt</span>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
