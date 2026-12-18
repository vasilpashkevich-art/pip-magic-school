// The journal contains the complete result before either legacy save key is changed.
window.contributionStore = (() => {
  let profile = '';
  let cloud = false;
  function names() {
    const preview = window.testPrefix;
    return {
      journal: (preview || profile) + 'pip-contribution-pending-v1',
      game: preview ? preview + 'game-v1' : profile + 'winter-school-savings-v2',
      map: preview ? preview + 'map-v1' : profile + 'savings-map-v1'
    };
  }
  function apply(keys, pair) {
    localStorage.setItem(keys.map, pair.map);
    localStorage.setItem(keys.game, pair.game);
    if (cloud) localStorage.setItem(profile + 'dirty', '1');
    localStorage.removeItem(keys.journal);
  }
  function recover() {
    const keys = names();
    const raw = localStorage.getItem(keys.journal);
    if (raw) apply(keys, JSON.parse(raw));
  }
  function setCloudProfile(prefix) { profile = prefix; cloud = true; recover(); }
  function commit(map, game) {
    const keys = names();
    const pair = {map: JSON.stringify(map), game: JSON.stringify(game)};
    localStorage.setItem(keys.journal, JSON.stringify(pair));
    try { apply(keys, pair); }
    catch (error) {
      // Recovery on startup must finish before the player can issue another command.
      location.reload();
      throw error;
    }
    window.pipCloud?.markContribution();
  }
  return {recover, setCloudProfile, commit, lockName: () => names().journal};
})();
