// node --test scripts/checar-roteiro.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { allJourneys, checkJourneys, commandsOf, labelsOf, warningsOf } from './checar-roteiro.mjs';

const flow = (body) => `appId: x\n---\n${body}\n`;
const lines = (text, platform, labels) => warningsOf(flow(text), platform, labels).map((w) => w.line);

test('hideKeyboard counts only where the iPhone runs it', () => {
  const android = '- runFlow:\n    when:\n      platform: Android\n    commands:\n      - hideKeyboard\n- hideKeyboard';
  assert.deepEqual(lines(android, 'ios'), [8]);
  assert.deepEqual(lines(android, 'and'), []);
});

test('typing after a tap on the label is flagged on Android, and the second match is not', () => {
  const labels = labelsOf([flow('- tapOn:\n    text: "E-mail"\n    index: 1\n- inputText: a\n- tapOn:\n    text: "kg"\n    index: 1\n- inputText: 1')]);
  assert.deepEqual([...labels], ['E-mail']);
  assert.deepEqual(lines('- tapOn: "E-mail"\n- inputText: a', 'and', labels), [3]);
  assert.deepEqual(lines('- tapOn: "E-mail"\n- inputText: a', 'ios', labels), []);
  assert.deepEqual(lines('- tapOn: "E-mail"\n- assertVisible: a', 'and', labels), []);
  assert.deepEqual(lines('- tapOn:\n    text: "E-mail"\n    index: 1\n- eraseText: 9', 'and', labels), []);
});

test('a tab of the bar needs something besides its text', () => {
  assert.deepEqual(lines('- tapOn: "Saúde"', 'and'), [3]);
  assert.deepEqual(lines('- tapOn:\n    text: "Saúde"\n    optional: true', 'ios'), [3]);
  assert.deepEqual(lines('- tapOn:\n    text: "Saúde"\n    index: -1', 'and'), []);
  assert.deepEqual(lines('- tapOn:\n    text: "Saúde"\n    below: "Início"', 'and'), []);
});

test('nested commands carry the platform around them, and the next command does not', () => {
  const commands = commandsOf(flow('- runFlow:\n    when:\n      platform: iOS\n    commands:\n      - tapOn: a\n- tapOn: b'));
  assert.deepEqual(commands.map((c) => [c.name, c.value, c.platform]), [['runFlow', '', 'ios'], ['tapOn', 'a', 'ios'], ['tapOn', 'b', undefined]]);
});

test('reads every journey of the repository', () => {
  assert.ok(allJourneys().length > 50);
  assert.ok(Array.isArray(checkJourneys(allJourneys())));
});
