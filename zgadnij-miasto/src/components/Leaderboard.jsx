"use client";

import { useEffect, useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function Leaderboard() {
  const [games, setGames] = useState(null); 
  const [error, setError] = useState(false);

  useEffect(() => {
    async function loadRanking() {
      try {
        const res = await fetch("/api/ranking", { cache: "no-store" });
        const data = await res.json();
        if (!res.ok) {
          setError(true);
          return;
        }
        setGames(data.games);
      } catch (err) {
        setError(true);
      }
    }
    loadRanking();
  }, []);

  return (
    <Card>
      <CardHeader>
        <CardTitle className="font-serif text-xl">Ranking, 20 najlepszych gier</CardTitle>
      </CardHeader>
      <CardContent>
        {error && <p className="text-destructive">Nie udało się wczytać rankingu.</p>}
        {!error && games === null && <p className="text-muted-foreground">Wczytuję ranking…</p>}
        {games !== null && games.length === 0 && <p>Nikt jeszcze nie skończył gry. Możesz być pierwszy.</p>}
        {games !== null && games.length > 0 && (
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>#</TableHead>
                <TableHead>Nick</TableHead>
                <TableHead className="text-right">Punkty</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {games.map((game, index) => (
                <TableRow key={game.id}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{game.nick}</TableCell>
                  <TableCell className="text-right font-semibold">{game.total_score}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </CardContent>
    </Card>
  );
}
