// Roda um comando com o aparelho Android pronto para apagar a tela em 60 s e com 2,5 pixels por ponto, e devolve os ajustes
// dele no fim.
//   node scripts/tela-que-apaga.mjs <serial> -- <comando> [argumentos]
// Por quê: a jornada 04/10 confere que o modo treino mantém a tela acesa, e um emulador costuma vir com a tela que nunca
// apaga (ligado na tomada) ou que demora minutos. Ela também mede os botões do painel, e o Maestro mede em pixels: a
// densidade fixa faz a mesma medida valer em qualquer aparelho. Nada no app muda; só ajustes do sistema, lidos antes e devolvidos.
// Só para essa jornada: nas outras, uma espera mais longa apagaria a tela no meio.
import { execFileSync, spawnSync } from 'node:child_process';

const SETTINGS = [
  ['system', 'screen_off_timeout', '60000'],
  ['global', 'stay_on_while_plugged_in', '0'],
];
/** Dots per inch: 160 are one pixel per point. */
const DENSITY = '400';

const [serial, separator, command, ...args] = process.argv.slice(2);
if (!serial || separator !== '--' || !command) {
  console.error('Uso: node scripts/tela-que-apaga.mjs <serial> -- <comando> [argumentos]');
  process.exit(2);
}
const shell = (...words) => execFileSync(process.env.MFP_ADB ?? 'adb', ['-s', serial, 'shell', ...words], { encoding: 'utf8' }).trim();
// Ctrl+C, or the terminal that closes, reaches the command too: this process stays until it ends, to give the settings back.
for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => {});

const before = SETTINGS.map(([space, name]) => [space, name, shell('settings', 'get', space, name)]);
// Nothing gives them back after a kill -9 or a cable pulled out: whoever ran it has to know what they were.
const density = /Override density: (\d+)/.exec(shell('wm', 'density'))?.[1];
console.log(`Ajustes da tela antes da jornada: ${before.map(([, name, value]) => `${name}=${value}`).join(', ')}, densidade=${density ?? 'a do aparelho'}`);
/** Each one on its own: one that fails does not keep the others from coming back. */
const isBack = (...words) => {
  try {
    shell(...words);
    return true;
  } catch {
    return false;
  }
};
const lost = [];
let status = 1;
try {
  for (const [space, name, value] of SETTINGS) shell('settings', 'put', space, name, value);
  shell('wm', 'density', DENSITY);
  // The time counts from the last touch: a device idle for longer turns its screen off right here. Waking it up starts the
  // count again, but only from off, and it may still be on its way there: so it goes off first.
  shell('input', 'keyevent', 'KEYCODE_SLEEP');
  shell('input', 'keyevent', 'KEYCODE_WAKEUP');
  shell('wm', 'dismiss-keyguard');
  // The same device for the command: with two plugged in, Maestro would choose.
  const ran = spawnSync(command, args, { stdio: 'inherit', env: { ...process.env, MFP_ANDROID_DEVICE: serial } });
  if (ran.error) console.error(ran.error.message);
  status = ran.status ?? 1;
} finally {
  for (const [space, name, value] of before) {
    const words = value === 'null' || value === '' ? ['settings', 'delete', space, name] : ['settings', 'put', space, name, value];
    if (!isBack(...words)) lost.push(words.join(' '));
  }
  const back = ['wm', 'density', density ?? 'reset'];
  if (!isBack(...back)) lost.push(back.join(' '));
  // The journey ends with the screen off: the next one needs it on.
  isBack('input', 'keyevent', 'KEYCODE_WAKEUP');
  isBack('wm', 'dismiss-keyguard');
}
if (lost.length > 0) {
  console.error(`Ajustes da tela NÃO devolvidos. Rode à mão: ${lost.map((words) => `adb -s ${serial} shell ${words}`).join(' ; ')}`);
  status ||= 1;
} else console.log('Ajustes da tela devolvidos.');
process.exitCode = status;
