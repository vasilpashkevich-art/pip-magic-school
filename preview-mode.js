// Pick a separate local profile before the common game and its map start.
(() => {
  const params = new URLSearchParams(location.search);
  const day = Number(params.get('test'));
  if (!Number.isInteger(day) || day < 1 || day > 6) return;

  window.testChapter = day;
  let prefix = day === 5 ? 'qa-lake-' : 'qa-chapter-' + day + '-';
  if (day === 1 && params.get('profile') === 'farewell') prefix = 'qa-farewell-';
  window.testPrefix = prefix;
  const keys = new Map([
    ['winter-school-savings-v2', prefix + 'game-v1'],
    ['savings-map-v1', prefix + 'map-v1'],
    ['pip-position', prefix + 'pip-position']
  ]);
  window.pipStore = {
    getItem(key) { return keys.has(key) ? localStorage.getItem(keys.get(key)) : null; },
    setItem(key, value) { if (keys.has(key)) localStorage.setItem(keys.get(key), value); },
    removeItem(key) { if (keys.has(key)) localStorage.removeItem(keys.get(key)); }
  };
})();
