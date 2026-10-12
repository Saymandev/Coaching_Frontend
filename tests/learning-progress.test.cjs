const fs = require('node:fs'), ts = require('typescript');
require.extensions['.ts'] = (module, filename) => module._compile(ts.transpileModule(fs.readFileSync(filename, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText, filename);
const test = require('node:test'), assert = require('node:assert/strict');
const { playbackPosition } = require('../lib/learning-progress.ts');
test('resume uses each lesson position rather than another lesson timestamp', () => {
  const enrollment = { lastWatchedLesson: 'b', lastWatchedTime: 80, lessonWatchPositions: { a: 42, b: 80 } };
  assert.equal(playbackPosition(enrollment, 'a'), 42);
  assert.equal(playbackPosition(enrollment, 'b'), 80);
  assert.equal(playbackPosition(enrollment, 'unwatched'), 0);
});
test('legacy progress resumes its last lesson and invalid positions safely start at zero', () => {
  assert.equal(playbackPosition({ lastWatchedLesson: { _id: 'a' }, lastWatchedTime: 42 }, 'a'), 42);
  for (const time of [-1, NaN, Infinity, '42']) {
    assert.equal(playbackPosition({ lessonWatchPositions: { a: time } }, 'a'), 0);
  }
});
test('player saves on pause and pagehide and restores only after metadata loads', () => {
  const source = fs.readFileSync(require('node:path').join(__dirname, '../modules/course/components/course-player.tsx'), 'utf8');
  assert.match(source, /onPause=\{\(\) => \{ setIsPlaying\(false\); savePlaybackRef.current\(\); \}\}/);
  assert.match(source, /window.addEventListener\('pagehide', save\)/);
  assert.match(source, /onLoadedMetadata=\{handleLoadedMetadata\}/);
  assert.doesNotMatch(source, /}, 800\)/);
});
