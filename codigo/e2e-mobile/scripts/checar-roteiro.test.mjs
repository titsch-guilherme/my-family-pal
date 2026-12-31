// node --test scripts/checar-roteiro.test.mjs
import assert from 'node:assert/strict';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { allJourneys, checkJourneys, commandsOf, labelsOf, tapsUnderKeyboard, warningsOf } from './checar-roteiro.mjs';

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

test('a tap or a handle drag at a place of the screen is flagged, and scrolling is not', () => {
  assert.deepEqual(lines('- swipe: { start: "6%, 52%", end: "6%, 42%", duration: 1200 }', 'ios'), [3]);
  assert.deepEqual(lines('- swipe:\n    start: "94%,52%"\n    end: "94%,42%"', 'and'), [3]);
  assert.deepEqual(lines('- tapOn:\n    point: "50%, 84%"', 'ios'), [3]);
  assert.deepEqual(lines('- tapOn: { point: "50%, 84%" }', 'ios'), [3]);
  assert.deepEqual(lines('- tapOn:\n    text: "Quantidade"\n    point: "95%,50%"', 'ios'), []);
  assert.deepEqual(lines('- swipe:\n    from:\n      text: "Folga"\n      point: "4%,50%"\n    direction: UP', 'ios'), []);
  assert.deepEqual(lines('- swipe: { start: "50%, 45%", end: "50%, 80%" }\n- swipe: { start: "85%,60%", end: "15%,60%" }', 'ios'), []);
});

test('nested commands carry the platform around them, and the next command does not', () => {
  const commands = commandsOf(flow('- runFlow:\n    when:\n      platform: iOS\n    commands:\n      - tapOn: a\n- tapOn: b'));
  assert.deepEqual(commands.map((c) => [c.name, c.value, c.platform]), [['runFlow', '', 'ios'], ['tapOn', 'a', 'ios'], ['tapOn', 'b', undefined]]);
});

test('on the iPhone, a tap after typing needs a look at the keyboard first, also through the called files', () => {
  const dir = mkdtempSync(join(tmpdir(), 'roteiro-'));
  const taps = (body) => {
    writeFileSync(join(dir, 'a.yaml'), flow(body));
    return tapsUnderKeyboard(join(dir, 'a.yaml')).map((w) => [w.line, /rola a tela/.test(w.rule)]);
  };
  writeFileSync(join(dir, 'digita.yaml'), flow('- inputText: x'));
  assert.deepEqual(taps('- inputText: x\n- tapOn: b\n- tapOn: c'), [[3, false]]);
  assert.deepEqual(taps('- inputText: x\n- swipe:\n    start: "50%,46%"\n    end: "50%,30%"\n- tapOn: b'), [[3, true]]);
  assert.equal(taps('- runFlow: digita.yaml\n- tapOn: b').length, 1);
  assert.deepEqual(taps('- inputText: x\n- pressKey: Enter\n- tapOn: b'), []);
  assert.deepEqual(taps('- inputText: x\n- extendedWaitUntil:\n    notVisible: "space|espaço"\n- tapOn: b'), []);
  // The tap only brings the keyboard back, and the next step sees it.
  assert.deepEqual(taps('- inputText: x\n- tapOn: campo\n- extendedWaitUntil:\n    visible: "space"\n- tapOn: b'), []);
  assert.deepEqual(taps('- inputText: x\n- runFlow:\n    when:\n      platform: Android\n    commands:\n      - tapOn: b'), []);
});

test('reads every journey of the repository', () => {
  assert.ok(allJourneys().length > 50);
  assert.ok(Array.isArray(checkJourneys(allJourneys())));
});
