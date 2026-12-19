// Ordered by story day. Only published chapters belong here.
const Chapters = (() => {
  const list = [
    {
      day: 1, title: 'Первый снег', available: () => true,
      finishForPreview(s) { s.dayOneDone = true; }
    },
    {
      day: 2, title: 'Сборы в школу',
      available: () => firstDayDone() && (state.chapterTwoPreview ||
        (!state.dayOneFarewellPending && challengeDay() >= 2)),
      finishForPreview(s) {
        s.dayTwoDone = true;
        s.trainTicket = {name: 'друг', carriage: 3, seat: 12};
      }
    },
    {
      day: 3, title: 'Хогвартс-экспресс', story: 'stationStory', rehearsal: 'stationTest',
      available: () => state.stationTest || (!state.chapterTwoPreview && state.dayTwoDone &&
        state.trainTicket && challengeDay() >= 3),
      initial: () => ({scene: 'welcome'}), render: map => stationChapter(map),
      deposits: [['platform', 'board'], ['moving', 'done']],
      finishForPreview(s) { s.stationDone = true; }
    },
    {
      day: 4, title: 'Шоколадная лягушка', story: 'trolleyStory', rehearsal: 'trolleyTest',
      available: () => state.trolleyTest || (!state.stationTest && !state.chapterTwoPreview &&
        state.stationDone && challengeDay() >= 4),
      initial: () => ({scene: 'morning', coins: 0}), render: map => trolleyChapter(map),
      deposits: [['morning', 'door'], ['lunch', 'escape']],
      finishForPreview(s) { s.trolleyStory = {scene: 'done'}; }
    },
    {
      day: 5, title: 'Огни на озере', story: 'lakeStory', rehearsal: 'lakeTest',
      available: () => state.lakeTest || (!state.trolleyTest && !state.stationTest &&
        !state.chapterTwoPreview && state.trolleyStory?.scene === 'done' && challengeDay() >= 5),
      initial: () => ({scene: 'station'}), render: map => lakeChapter(map),
      files: ['day-five.js?v=1.0.5', 'day-five.css'],
      deposits: [['pier', 'ready'], ['shelter', 'gate']],
      finishForPreview(s) { s.lakeStory = {scene: 'done', drawing: true}; }
    },
    {
      day: 6, title: 'Твой факультет', story: 'sortingStory',
      available: () => !state.chapterTwoPreview && !state.stationTest && !state.trolleyTest &&
        !state.lakeTest && state.lakeStory?.scene === 'done' && challengeDay() >= 6,
      initial: () => ({scene: 'welcome', turns: [1,3,2,1]}), render: map => sortingChapter(map),
      files: ['day-six.js?v=1.4.2', 'sorting.css?v=1.1.4'],
      deposits: [['queue', 'called'], ['map', 'done']],
      finishForPreview(s) {
        s.sortingStory = {scene:'done', house:0, scarf:true, turns:[0,0,0,0]};
        s.schoolItems = {...s.schoolItems, wand:s.schoolItems?.wand ?? 0};
      }
    },
    {
      day: 7, title: 'Лестница к даме с соколом', story: 'castleMorning',
      available: () => !state.chapterTwoPreview && !state.stationTest && !state.trolleyTest &&
        !state.lakeTest && state.sortingStory?.scene === 'done' && challengeDay() >= 7,
      initial: () => ({scene:'morning', turns:[0,0,0]}), render: map => castleChapter(map),
      deposits: [['first','stairs'],['second','done']],
      files: ['day-seven.js?v=1.4.1','day-seven.css?v=1.3.0'],
      finishForPreview(s) { s.castleMorning = {scene:'done', turns:[1,2,3]}; }
    },
    {
      day: 8, title: 'Перо над партой', story: 'charmsLesson',
      available: () => !state.chapterTwoPreview && !state.stationTest && !state.trolleyTest &&
        !state.lakeTest && state.castleMorning?.scene === 'done' && challengeDay() >= 8,
      initial: () => ({scene:'door', rings:0}), render: map => charmsChapter(map),
      deposits: [['first','practice'],['second','bookmark']],
      files: ['day-eight.js?v=1.5.0','day-eight.css?v=1.5.0'],
      finishForPreview(s) { s.charmsLesson = {scene:'done', rings:3}; }
    },
    {
      day: 9, title: 'Переполох в совятне', story: 'owlPost',
      available: () => !state.chapterTwoPreview && !state.stationTest && !state.trolleyTest &&
        !state.lakeTest && state.charmsLesson?.scene === 'done' && challengeDay() >= 9,
      initial: () => ({scene:'note', selected:0, tags:[null,null,null]}),
      render: map => owleryChapter(map), deposits: [['first','tower'],['second','done']],
      files: ['day-nine.js?v=1.6.0','day-nine.css?v=1.6.0'],
      finishForPreview(s) { s.owlPost={scene:'done',paid:true,care:'water'}; }
    },
    {
      day: 10, title: 'Теплица, которая проспала рассвет', story: 'herbology',
      available: () => !state.chapterTwoPreview && !state.stationTest && !state.trolleyTest &&
        !state.lakeTest && state.owlPost?.scene === 'done' && challengeDay() >= 10,
      initial: () => ({scene:'path',pot:null,room:'empty'}),
      render: map => herbologyChapter(map), deposits: [['first','inside'],['second','done']],
      files: ['day-ten.js?v=1.7.4','day-ten.css?v=1.7.0']
    }
  ];
  const byDay = new Map(list.map(chapter => [chapter.day, chapter]));
  const newestFirst = [...list].reverse();
  function active() {
    return byDay.get(window.testChapter) || newestFirst.find(chapter => chapter.available());
  }
  function story(day) {
    const chapter = byDay.get(day);
    return state[chapter.rehearsal] || (state[chapter.story] ??= chapter.initial());
  }
  return {list, get: day => byDay.get(day), active, story};
})();
