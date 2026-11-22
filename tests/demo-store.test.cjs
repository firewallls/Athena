const assert = require('node:assert/strict');
const { mkdtempSync, readFileSync, rmSync } = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { test } = require('node:test');
const { DemoStore } = require('../dist/main/main/demo-store.js');

function createStore(t) {
  const directory = mkdtempSync(path.join(os.tmpdir(), 'athena-demo-'));
  t.after(() => rmSync(directory, { recursive: true, force: true }));
  const filePath = path.join(directory, 'demo-data.json');
  const store = new DemoStore(filePath);
  store.initialize();
  return { store, filePath };
}

test('attempt answers, score, and history persist across store instances', (t) => {
  const { store, filePath } = createStore(t);
  const exam = store.getDashboard().exams[0];
  const attempt = store.startAttempt(exam.id);

  assert.equal('correctAnswer' in exam.questions[0], false);
  store.saveAnswer(attempt.id, exam.questions[0].id, 1);
  store.saveAnswer(attempt.id, exam.questions[1].id, 0);
  const submitted = store.submitAttempt(attempt.id);

  assert.equal(submitted.score, 2);
  assert.equal(submitted.totalQuestions, 3);
  assert.ok(submitted.submittedAt);

  const reopened = new DemoStore(filePath);
  reopened.initialize();
  assert.equal(reopened.getDashboard().attempts[0].score, 2);
});

test('rejects invalid answer choices without changing the saved attempt', (t) => {
  const { store } = createStore(t);
  const exam = store.getDashboard().exams[0];
  const attempt = store.startAttempt(exam.id);

  assert.throws(() => store.saveAnswer(attempt.id, exam.questions[0].id, 99), /valid option index/);
  assert.deepEqual(store.getAttempt(attempt.id).answers, {});
});

test('stores camera stills in a dedicated local folder only for an active attempt', (t) => {
  const { store, filePath } = createStore(t);
  const exam = store.getDashboard().exams[0];
  const attempt = store.startAttempt(exam.id);
  const image = Buffer.from([0xff, 0xd8, 0xff, 0xd9]);
  assert.throws(() => store.saveCameraSnapshot(attempt.id, 'data:image/jpeg;base64,SGVsbG8='), /valid JPEG/);
  const fileName = store.saveCameraSnapshot(
    attempt.id,
    `data:image/jpeg;base64,${image.toString('base64')}`,
  );
  const capturePath = path.join(path.dirname(filePath), 'camera-captures', fileName);

  assert.match(fileName, /^camera-\d+-[a-f0-9-]+\.jpg$/);
  assert.deepEqual(readFileSync(capturePath), image);
  assert.throws(
    () => store.saveCameraSnapshot(attempt.id, `data:image/jpeg;base64,${image.toString('base64')}`),
    /every 7 seconds/,
  );

  store.submitAttempt(attempt.id);
  assert.throws(
    () => store.saveCameraSnapshot(attempt.id, `data:image/jpeg;base64,${image.toString('base64')}`),
    /active exam/,
  );
});
