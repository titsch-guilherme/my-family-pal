// Roda um comando com o aparelho Android pronto para apagar a tela em 30 s, e devolve os ajustes dele no fim.
//   node scripts/tela-que-apaga.mjs <serial> -- <comando> [argumentos]
// Por quê: a jornada 04/10 confere que o modo treino mantém a tela acesa, e um emulador costuma vir com a tela que nunca
// apaga (ligado na tomada) ou que demora minutos. Nada no app muda; só dois ajustes do sistema, lidos antes e devolvidos.
// Só para essa jornada: nas outras, uma espera mais longa apagaria a tela no meio.
import { execFileSync, spawnSync } from 'node:child_process';

const SETTINGS = [
  ['system', 'screen_off_timeout', '30000'],
  ['global', 'stay_on_while_plugged_in', '0'],
];

const [serial, separator, command, ...args] = process.argv.slice(2);
if (!serial || separator !== '--' || !command) {
  console.error('Uso: node scripts/tela-que-apaga.mjs <serial> -- <comando> [argumentos]');
  process.exit(2);
}
const shell = (...words) => execFileSync(process.env.MFP_ADB ?? 'adb', ['-s', serial, 'shell', ...words], { encoding: 'utf8' }).trim();
// Ctrl+C reaches the command too: this process stays until it ends, to give the settings back.
for (const signal of ['SIGINT', 'SIGTERM']) process.on(signal, () => {});

const before = SETTINGS.map(([space, name]) => [space, name, shell('settings', 'get', space, name)]);
let status = 1;
try {
  for (const [space, name, value] of SETTINGS) shell('settings', 'put', space, name, value);
  const ran = spawnSync(command, args, { stdio: 'inherit' });
  if (ran.error) console.error(ran.error.message);
  status = ran.status ?? 1;
} finally {
  for (const [space, name, value] of before) {
    if (value === 'null' || value === '') shell('settings', 'delete', space, name);
    else shell('settings', 'put', space, name, value);
  }
  // The journey ends with the screen off: the next one needs it on.
  shell('input', 'keyevent', 'KEYCODE_WAKEUP');
  shell('wm', 'dismiss-keyguard');
}
console.log(`Ajustes da tela devolvidos: ${before.map(([, name, value]) => `${name}=${value}`).join(', ')}`);
process.exitCode = status;
