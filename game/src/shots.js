// Screenshot staging: ?shot=title, ?shot=fight, ?shot=special or ?shot=winner
// sets up a real scene of the game for the maker's screenshots. Normal play
// uses no query string and is unaffected.

export function readShotMode() {
  const q = new URLSearchParams(window.location.search);
  return q.get('shot') || '';
}

export function stageShotScene(game, mode) {
  if (mode === 'title') { game.phase = 'title'; return; }
  game.startMatch();
  if (mode === 'fight' || mode === 'special') {
    game.phase = 'fight';
    game.fighters[0].x = 360; game.fighters[1].x = 560;
    game.fighters[0].health = 78; game.fighters[1].health = 64;
    game.secondsLeft = 43;
    if (mode === 'special') {
      game.fighters[0].startAttack('special');
      game.spawnSpecial(game.fighters[0]);
      game.fighters[1].health = 38;
    } else {
      game.fighters[0].startAttack('heavy');
    }
    return;
  }
  if (mode === 'winner') {
    game.fighters[0].roundsWon = 2; game.fighters[1].roundsWon = 1;
    game.fighters[1].health = 0; game.fighters[1].state = 'ko';
    game.matchWinner = game.fighters[0];
    game.phase = 'matchEnd';
  }
}
