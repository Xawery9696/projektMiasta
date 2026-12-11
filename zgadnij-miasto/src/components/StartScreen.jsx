import Leaderboard from "@/components/Leaderboard";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function StartScreen({ nick, setNick, onStart, busy, error }) {
  return (
    <main className="mx-auto max-w-xl space-y-6 px-4 py-8">
      <Card>
        <CardHeader>
          <CardTitle className="font-serif text-3xl">Zgadnij, gdzie jest miasto</CardTitle>
          <CardDescription>
            Dostajesz nazwę polskiego miasta i klikasz na pustej mapie tam, gdzie według Ciebie leży. Pięć rund, im bliżej, tym więcej punktów.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onStart} className="grid gap-3">
            <Label htmlFor="nick">Twój nick</Label>
            <Input
              id="nick"
              className="bg-white"
              value={nick}
              onChange={(e) => setNick(e.target.value)}
              minLength={2}
              maxLength={20}
              required
            />
            <Button type="submit" size="lg" disabled={busy || nick.trim().length < 2}>
              {busy ? "Start…" : "Zacznij grę"}
            </Button>
          </form>

          {error && (
            <Alert variant="destructive" className="mt-4">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      <Leaderboard />
    </main>
  );
}
