import { test } from "node:test";
import assert from "node:assert/strict";
import { teams, makeTournament, seededOrder } from "../src/tournament.ts";
test("70 teams with unique four-player rosters", () => {
  assert.equal(teams.length, 70);
  assert.equal(new Set(teams.map((t) => t.name)).size, 70);
  assert.equal(
    new Set(teams.flatMap((t) => t.players.map((p) => p.id))).size,
    280,
  );
});
test("six play-ins create exactly 64 unique entrants and 69 total games", () => {
  const g = makeTournament();
  assert.equal(g.length, 69);
  assert.equal(g.filter((x) => x.round === 0).length, 6);
  const entrants = g.filter((x) => x.round === 1).flatMap((x) => x.teams);
  assert.equal(entrants.length, 64);
  assert.equal(new Set(entrants).size, 64);
  assert.ok(entrants.every(Boolean));
  assert.deepEqual(gamesPerRound(g), [6, 32, 16, 8, 4, 2, 1]);
});
function gamesPerRound(g: ReturnType<typeof makeTournament>) {
  return Array.from(
    { length: 7 },
    (_, r) => g.filter((x) => x.round === r).length,
  );
}
test("completed games have correct winners, matching box scores and advancement", () => {
  const games = makeTournament();
  assert.equal(games.filter((g) => g.scores).length, 46);
  for (const g of games) {
    if (g.scores) {
      assert.notEqual(g.scores[0], g.scores[1]);
      assert.equal(g.winner, g.teams[g.scores[0] > g.scores[1] ? 0 : 1]);
      g.teams.forEach((id, s) =>
        assert.equal(
          g.stats
            .filter((x) => x.teamId === id)
            .reduce((sum, x) => sum + x.points, 0),
          g.scores![s],
        ),
      );
    }
    g.sources.forEach((id, s) => {
      if (id) assert.equal(g.teams[s], games.find((x) => x.id === id)!.winner);
    });
  }
});
test("standard seeding pairs 1 with 64 and preserves unique seeds", () => {
  const order = seededOrder(64);
  assert.deepEqual(order.slice(0, 2), [1, 64]);
  assert.equal(new Set(order).size, 64);
});
