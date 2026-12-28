#!/usr/bin/env node
// Warns about the mistakes that most often fail a journey on the device (DEC-2384). It never blocks: the exit code is 0.
// Usage: node scripts/checar-roteiro.mjs [flow.yaml ...]   (default: every journey). check-black-box.mjs also prints it.
//   1. Android: types after tapping the label of a field. Label and field have the same text; the field is the second (index: 1).
//   2. iPhone: `hideKeyboard`. Maestro taps the screen to close the keyboard and may hit a button; use `pressKey: Enter`.
//   3. A tab of the bar tapped only by its text. The screen may repeat it; the bar comes last (index: -1).
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const TABS = ['Início', 'Alimentação', 'Saúde', 'Família', 'Assistente'];
const indentOf = (line) => /^ */.exec(line)[0].length;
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
      const command = { line: i + 1, indent, name: item[1], value: unquote(item[2] ?? ''), args: {}, platform: parent?.platform };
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

/** Warnings of one file for one platform (`and` or `ios`): `{ line, rule }`. */
export const warningsOf = (text, platform, labels = new Set()) => {
  const commands = commandsOf(text).filter((c) => !c.platform || c.platform === platform);
  return commands.flatMap((c, i) => {
    if (c.name === 'hideKeyboard' && platform === 'ios') return [{ line: c.line, rule: 'hideKeyboard no iPhone toca na tela; use `pressKey: Enter`' }];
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
