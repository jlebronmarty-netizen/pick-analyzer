import test from "node:test";
import assert from "node:assert/strict";
import { matchesNhlGame } from "../src/app/nhl-cheat-sheets/identity.mjs";

const start = "2026-12-01T00:00:00Z";
const game = { id: "nhl:2026020431", time: start, away: "Carolina Hurricanes",
  home: "New York Rangers", awayId: 12, homeId: 3 };
const calendar = { eventId: game.id, scheduledAt: start, away: "CAR", home: "NYR",
  awayId: 12, homeId: 3 };

test("Circa labels and NHL abbreviations agree by event, start and sided IDs", () => {
  assert.ok(matchesNhlGame(game, calendar));
  const fixture = { teams: { away: { teamId: 12 }, home: { teamId: 3 } } };
  assert.ok(matchesNhlGame({ id: game.id, time: start, fixture }, calendar));
});
test("reject mismatched event, time, missing, swapped and duplicate IDs", () => {
  for (const change of [{ eventId: "nhl:2026020432" }, { scheduledAt: "2026-12-01T00:30:00Z" },
    { awayId: null }, { awayId: 3, homeId: 12 }, { awayId: 3 }]) {
    assert.equal(matchesNhlGame(game, { ...calendar, ...change }), false);
  }
});
