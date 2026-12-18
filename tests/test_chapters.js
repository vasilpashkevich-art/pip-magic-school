// Run with node --test tests/test_chapters.js from the game directory.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

function game(calendarDay) {
  const state = {};
  const context = {state, window: {}, firstDayDone: () => state.dayOneDone,
    challengeDay: () => calendarDay};
  const registry = vm.runInNewContext(fs.readFileSync('chapters.js','utf8') + '\nChapters', context);
  return {state, registry, context};
}

test('chapters open after the previous story and on the correct calendar day', () => {
  const {state, registry, context} = game(1);
  let today = 1;
  context.challengeDay = () => today;
  assert.equal(registry.active().day, 1);
  for (const chapter of registry.list.slice(0,-1)) {
    today++;
    assert.equal(registry.active().day, chapter.day);
    today--;
    chapter.finishForPreview(state);
    assert.equal(registry.active().day, chapter.day);
    today++;
    assert.equal(registry.active().day, today);
  }
  assert.equal(new Set(registry.list.map(c => c.day)).size, registry.list.length);
});

test('returning to a saved scene preserves its state', () => {
  const {registry, context} = game(20);
  for (const chapter of registry.list.filter(c => c.story)) {
    context.window.testChapter = chapter.day;
    assert.equal(registry.active(), chapter);
    const story = registry.story(chapter.day);
    assert.equal(story.scene, chapter.initial().scene);
    story.scene = chapter.deposits[0][0];
    assert.equal(registry.story(chapter.day).scene, story.scene);
    for (const path of chapter.files || []) assert.ok(fs.existsSync(path.split('?')[0]));
  }
});
