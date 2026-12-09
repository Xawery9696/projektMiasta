import { Suspense } from "react";
import Game from "@/components/Game";
import Leaderboard from "@/components/Leaderboard";

export default function Home() {
  return (
    <Game
      leaderboard={
        <Suspense fallback={<p>Wczytuję ranking…</p>}>
          <Leaderboard />
        </Suspense>
      }
    />
  );
}
