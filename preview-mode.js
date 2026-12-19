// Pick a separate local profile before the common game and its map start.
(() => {
  const params = new URLSearchParams(location.search);
  const day = Number(params.get('test'));
  if (!Chapters.get(day)) return;

  window.testChapter = day;
  let prefix = day === 5 ? 'qa-lake-' : 'qa-chapter-' + day + '-';
  if (day === 1 && params.get('profile') === 'farewell') prefix = 'qa-farewell-';
  if ([7,8,9,10].includes(day)) {
    const house = params.get('house');
    if (/^[0-3]$/.test(house ?? '')) {
      window.testHouse = Number(house);
      // Keep the existing Gryffindor rehearsal and its contribution journal.
      if (window.testHouse !== 0) prefix += 'house-' + house + '-';
    } else {
      prefix += 'picker-';
      location.replace(new URL('day-seven-test.html?day=' + day, location.href));
    }
  }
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
