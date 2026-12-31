#!/usr/bin/env node
// Warns about the mistakes that most often fail a journey on the device (DEC-2384). It never blocks: the exit code is 0.
// Usage: node scripts/checar-roteiro.mjs [flow.yaml ...]   (default: every journey). check-black-box.mjs also prints it.
//   1. Android: types after tapping the label of a field. Label and field have the same text; the field is the second (index: 1).
//   2. iPhone: `hideKeyboard`. Maestro taps the screen to close the keyboard and may hit a button; use `pressKey: Enter`.
//   3. iPhone: a tap after typing, before anything shows where the keyboard is. In the simulator it hides while Maestro types and
//      comes back over the screen: the tap hits a key (2026-12-28, 02/18: "1 xícarayv").
//   4. A tab of the bar tapped only by its text. The screen may repeat it; the bar comes last (index: -1).
//   5. A tap, or a drag by the side of the screen (where the handles are), at a place of the screen. Another screen size has something
//      else there (2026-12-28, 03/52 on the 440 × 956 iPhone). Scrolling and turning pages by place are fine.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TABS = ['Início', 'Alimentação', 'Saúde', 'Família', 'Assistente'];
const indentOf = (line) => /^ */.exec(line)[0].length;
/** `{ a: "1%, 2%", b: 3 }`, a command written in one line, as its arguments. */
const inlineArgs = (text) => Object.fromEntries([...text.matchAll(/(\w+):\s*("[^"]*"|'[^']*'|[^,}]*)/g)].map((m) => [m[1], unquote(m[2])]));
const unquote = (text) => text.trim().replace(/^(['"])(.*)\1$/, '$2');

/** The commands of a flow, nested ones too: `{ line, name, value, args, platform }`; `platform` when only one runs it. */
export const commandsOf = (text) => {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => l.startsWith('---')) + 1;
  const commands = [];
  const open = []; // the commands around the current line
  for (let i = start; i < lines.length; i += 1) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const indent = indentOf(line);
    while (open.length && open.at(-1).indent >= indent) open.pop();
    const parent = open.at(-1);
    const item = /^ *- (\w+)(?::\s*(.*))?$/.exec(line);
    if (item) {
      const inline = /^\{.*\}\s*$/.test(item[2] ?? '');
      const command = {
        line: i + 1, indent, name: item[1], value: inline ? '' : unquote(item[2] ?? ''), args: inline ? inlineArgs(item[2]) : {}, platform: parent?.platform,
      };
      commands.push(command);
      open.push(command);
      continue;
    }
    const arg = /^ *(\w+):\s*(.*)$/.exec(line);
    if (!arg || !parent) continue;
    // `visible`, `below` and the others may hold a selector of their own: only the direct arguments are of the command.
    parent.argIndent ??= indent;
    if (indent === parent.argIndent) parent.args[arg[1]] = unquote(arg[2]);
    if (arg[1] === 'platform') parent.platform = /android/i.test(arg[2]) ? 'and' : 'ios';
  }
  return commands;
};

const textOf = (command) => command.value || command.args.text;
// The unit beside a number field is not its label.
const UNITS = ['kg', 'lb', 'g', 'mL', 'cm', 'min', 's'];
const TYPING = ['inputText', 'eraseText'];
const typesNext = (commands, i) => TYPING.includes(commands[i + 1]?.name);

/** The texts some script taps as the second match before typing: the labels that repeat the text of their field. */
export const labelsOf = (texts) =>
  new Set(
    texts.flatMap((text) => {
      const commands = commandsOf(text);
      return commands.filter((c, i) => c.name === 'tapOn' && c.args.index === '1' && typesNext(commands, i)).map(textOf)
        .filter((text) => !UNITS.includes(text));
    }),
  );

const TAPS = ['tapOn', 'doubleTapOn', 'longPressOn'];
const BY_PLACE = 'depende do tamanho da tela; parta do nome do elemento (`text` com `point`, ou `swipe` com `from`)';
/** What depends on the size of the screen, if anything: a tap at a place, or an up or down drag by the side, as on a handle. */
const byPlace = ({ name, args }) => {
  if (TAPS.includes(name) && args.point && !Object.keys(args).some((key) => ['text', 'id', 'index', 'below', 'above', 'leftOf', 'rightOf'].includes(key))) {
    return `toque em "${args.point}" da tela ${BY_PLACE}`;
  }
  if (name !== 'swipe' || !args.start || !args.end) return null;
  const [from, to] = [args.start, args.end].map((place) => Number.parseFloat(place));
  const bySide = from === to && from > 0 && (from <= 12 || from >= 88) && args.start.includes('%');
  return bySide ? `arrasto a partir de "${args.start}" da tela ${BY_PLACE}` : null;
};

/** Warnings of one file for one platform (`and` or `ios`): `{ line, rule }`. */
export const warningsOf = (text, platform, labels = new Set()) => {
  const commands = commandsOf(text).filter((c) => !c.platform || c.platform === platform);
  return commands.flatMap((c, i) => {
    if (c.name === 'hideKeyboard' && platform === 'ios') return [{ line: c.line, rule: 'hideKeyboard no iPhone toca na tela; use `pressKey: Enter`' }];
    const place = byPlace(c);
    if (place) return [{ line: c.line, rule: place }];
    if (c.name !== 'tapOn') return [];
    const onlyText = Object.keys(c.args).every((key) => ['text', 'optional', 'enabled', 'retryTapIfNoChange'].includes(key));
    if (!onlyText) return [];
    if (platform === 'and' && labels.has(textOf(c)) && typesNext(commands, i)) {
      return [{ line: c.line, rule: `"${textOf(c)}" é o rótulo; no Android o campo é o segundo (\`index: 1\`)` }];
    }
    return TABS.includes(textOf(c)) ? [{ line: c.line, rule: `aba "${textOf(c)}" sem \`index: -1\`: a tela pode repetir o texto` }] : [];
  });
};

/** The files a journey goes through on a platform, itself included. */
export const pathOf = (file, platform, seen = new Set()) => {
  if (seen.has(file) || !existsSync(file)) return seen;
  seen.add(file);
  for (const c of commandsOf(readFileSync(file, 'utf8'))) {
    if (c.name !== 'runFlow' || (c.platform && c.platform !== platform)) continue;
    const called = c.value || c.args.file;
    if (called) pathOf(resolve(dirname(file), called), platform, seen);
  }
  return seen;
};

const KEYBOARD = /space|espaço|delete|\bOK\b/i; // its keys, as the journeys look for them
/** Whether the command leaves the keyboard in a known place: field released, app or page changed, or its keys looked for. */
const settlesKeyboard = ({ name, value, args }) =>
  (name === 'pressKey' && value === 'Enter') ||
  ['launchApp', 'stopApp', 'openLink'].includes(name) ||
  (['extendedWaitUntil', 'assertVisible', 'assertNotVisible'].includes(name) && KEYBOARD.test([value, args.visible, args.notVisible].join(' ')));

/** Where a journey types on the iPhone and then taps with the keyboard loose, through every file it calls: `{ file, line, rule }`. */
export const tapsUnderKeyboard = (journey) => {
  const steps = [];
  const walk = (file, open) => {
    if (open.includes(file) || !existsSync(file)) return;
    for (const c of commandsOf(readFileSync(file, 'utf8'))) {
      if (c.platform === 'and') continue;
      const called = c.name === 'runFlow' && (c.value || c.args.file);
      if (called) walk(resolve(dirname(file), called), [...open, file]);
      else steps.push({ ...c, file });
    }
  };
  walk(journey, []);
  const found = [];
  let typed = null;
  steps.forEach((c, i) => {
    if (c.name === 'inputText') typed = { file: c.file, line: c.line, scrolled: false };
    else if (settlesKeyboard(c)) typed = null;
    else if (typed && ['swipe', 'scroll', 'scrollUntilVisible'].includes(c.name)) typed.scrolled = true;
    // A tap that only brings the keyboard back is followed by the look at its keys.
    else if (typed && TAPS.includes(c.name) && !(steps[i + 1] && settlesKeyboard(steps[i + 1]))) {
      const how = typed.scrolled ? 'rola a tela e toca sem conferir que o teclado saiu' : 'toca sem fechar o teclado';
      found.push({ file: typed.file, line: typed.line, rule: `no iPhone, digita e ${how}; no simulador ele volta por cima da tela` });
      typed = null;
    }
  });
  return found;
};

const yamls = (dir) =>
  readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    return statSync(path).isDirectory() ? yamls(path) : name.endsWith('.yaml') ? [path] : [];
  });
const runsOn = (text, platform) => new RegExp(`^\\s*-\\s*${platform}\\s*$`, 'm').test(text.split(/^---/m)[0]);

/** Every warning of the journeys, once per file, line and rule, as printable lines. */
export const checkJourneys = (flows) => {
  const read = (file) => readFileSync(file, 'utf8');
  const labels = labelsOf([...yamls(join(HERE, 'flows')), ...yamls(join(HERE, 'subflows'))].map(read));
  const found = new Set();
  for (const platform of ['and', 'ios']) {
    if (platform === 'ios') {
      for (const flow of flows.filter((f) => runsOn(read(f), 'ios'))) {
        for (const w of tapsUnderKeyboard(flow)) found.add(`${relative(HERE, w.file)}:${w.line}: ${w.rule}`);
      }
    }
    const files = new Set(flows.filter((f) => runsOn(read(f), platform)).flatMap((f) => [...pathOf(f, platform)]));
    for (const file of files) {
      for (const w of warningsOf(read(file), platform, labels)) found.add(`${relative(HERE, file)}:${w.line}: ${w.rule}`);
    }
  }
  return [...found].sort();
};
/** The numbered modules only: the old mock flows are on their way out. */
export const allJourneys = () => readdirSync(join(HERE, 'flows')).filter((d) => /^\d\d-/.test(d)).flatMap((d) => yamls(join(HERE, 'flows', d)));

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const asked = process.argv.slice(2).map((p) => resolve(p));
  const warnings = checkJourneys(asked.length ? asked : allJourneys());
  for (const warning of warnings) console.log(`AVISO ${warning}`);
  console.log(`${warnings.length} aviso(s) de roteiro; nenhum bloqueia (DEC-2384).`);
}
