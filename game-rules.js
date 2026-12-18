// Shared by the game, chapter previews and the embedded savings map.
window.GameRules = (() => {
  const days = 20;
  const depositsPerDay = 2;
  const cells = days * depositsPerDay;
  const goalMinimum = Object.freeze({BYN: 100, RUB: 5000});
  // Each pair maps a contribution scene to the next story scene.
  const routes = {
    3: [['platform', 'board'], ['moving', 'done']],
    4: [['morning', 'door'], ['lunch', 'escape']],
    5: [['pier', 'ready'], ['shelter', 'gate']],
    6: [['queue', 'called'], ['map', 'done']]
  };
  function depositGate(day, scene) {
    const route = routes[day] || [];
    const index = route.findIndex(([from]) => from === scene);
    if (index < 0) return null;
    const required = index === route.length - 1 ? depositsPerDay : index + 1;
    return {required, next: route[index][1]};
  }
  const previousMapSizes = [40, 50]; // Previously published save formats.
  function supportsMapSize(n) { return n === cells || previousMapSizes.includes(n); }
  function dayLabel(day) { return 'День ' + day + ' из ' + days; }
  function plan() { return 'Взносов по плану на день: ' + depositsPerDay + '.'; }
  return Object.freeze({version: "1.0.3", days, depositsPerDay, cells, goalMinimum, goalMaximum: 100000000,
    supportsMapSize, depositGate, dayLabel, plan});
})();
