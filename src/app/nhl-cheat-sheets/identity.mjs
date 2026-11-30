// Team names on Circa receipts and NHL abbreviations are display labels.
export function matchesNhlGame(game, observed) {
  if (game.id !== observed.eventId ||
      Date.parse(game.time) !== Date.parse(observed.scheduledAt)) return false;
  const home = game.homeId ?? game.fixture?.teams.home.teamId;
  const away = game.awayId ?? game.fixture?.teams.away.teamId;
  const ids = [home, away, observed.homeId, observed.awayId];
  return ids.every(id => Number.isSafeInteger(id) && id > 0) &&
    home !== away && home === observed.homeId && away === observed.awayId;
}
