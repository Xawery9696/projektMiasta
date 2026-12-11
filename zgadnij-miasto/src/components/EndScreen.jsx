import Leaderboard from "@/components/Leaderboard";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function EndScreen({ nick, totalScore, results, onRestart }) {
  return (
    <main className="mx-auto max-w-xl space-y-6 px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-3xl">Koniec gry, {nick.trim()}</CardTitle>
          <p className="text-5xl font-bold">{totalScore} pkt</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Runda</TableHead>
                <TableHead>Miasto</TableHead>
                <TableHead>Odległość</TableHead>
                <TableHead className="text-right">Punkty</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {results.map((result, index) => (
                <TableRow key={index}>
                  <TableCell>{index + 1}</TableCell>
                  <TableCell>{result.city}</TableCell>
                  <TableCell>{result.distanceKm} km</TableCell>
                  <TableCell className="text-right">{result.score}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Button size="lg" onClick={onRestart}>
            Zagraj jeszcze raz
          </Button>
        </CardContent>
      </Card>

      <Leaderboard />
    </main>
  );
}
