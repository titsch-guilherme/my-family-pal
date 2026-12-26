// Confere no aparelho Android o som do fim do descanso, logo depois da jornada 03/39. Só lê: não muda o aparelho.
//   node scripts/som-no-aparelho.mjs [serial] [arquivo para guardar o registro lido]
// Por quê: a tela não mostra o som. O Android registra cada tocador de cada app (`dumpsys audio`), com a hora em que
// começou e em que foi solto: o som inteiro dura 4 s, e o de um descanso pulado para antes.
// Prova que o app mandou tocar e parar, não que alguém ouviu: o volume de mídia também é conferido.
import { execFileSync } from 'node:child_process';
import { writeFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';

const APP = 'com.myfamilypal.app.dev';
const WHOLE_MS = 3500;

/**
 * Plays of the app (by uid) in the playback log of `dumpsys audio`, with how long each one lasted. A MediaPlayer is
 * registered with no attributes ("new player ..."): they come later, in "player piid:N new AudioAttributes:...".
 */
export function plays(dump, uid) {
  const open = new Map();
  const done = [];
  const isRestSound = (line) => /USAGE_MEDIA/.test(line) && /CONTENT_TYPE_SONIFICATION/.test(line);
  for (const line of dump.split(/\r?\n/)) {
    const at = line.match(/^\s*(\d\d)-(\d\d) (\d\d):(\d\d):(\d\d)[:.](\d{3})\s/);
    const piid = line.match(/\bpiid:(\d+)/)?.[1];
    if (!at || !piid) continue;
    const [month, day, h, m, s, ms] = at.slice(1).map(Number);
    const time = Date.UTC(2000, month - 1, day, h, m, s, ms);
    const player = open.get(piid);
    if (/new player/.test(line)) {
      open.delete(piid);
      if (new RegExp(`uid/pid:${uid}/`).test(line)) open.set(piid, { sound: isRestSound(line), start: null });
    } else if (player) {
      if (/new AudioAttributes:/.test(line)) player.sound = isRestSound(line);
      else if (/event:started/.test(line)) player.start ??= time;
      else if (/releasing player|event:(stopped|released|paused)/.test(line) && player.start !== null) {
        if (player.sound) done.push({ piid, ms: time - player.start });
        open.delete(piid);
      }
    }
  }
  return done;
}

function main([serial, file]) {
  const adb = process.env.MFP_ADB ?? 'adb';
  const shell = (...args) => execFileSync(adb, [...(serial ? ['-s', serial] : []), 'shell', ...args], { encoding: 'utf8', maxBuffer: 1 << 26 });
  const uid = shell('pm', 'list', 'packages', '-U', APP).split(/\r?\n/).find((l) => l.startsWith(`package:${APP} `))?.match(/uid:(\d+)/)?.[1];
  if (!uid) throw new Error(`${APP} não está instalado no aparelho.`);
  const volume = Number(shell('cmd', 'media_session', 'volume', '--stream', '3', '--get').match(/volume is (\d+)/)?.[1]);
  const dump = shell('dumpsys', 'audio');
  if (file) writeFileSync(file, dump);
  const last = plays(dump, uid).slice(-2);
  console.log(`Volume de mídia: ${Number.isNaN(volume) ? 'não lido' : volume}`);
  for (const p of last) console.log(`Tocador ${p.piid}: ${(p.ms / 1000).toFixed(1)} s`);
  const ok = volume > 0 && last.length === 2 && last[0].ms >= WHOLE_MS && last[1].ms < WHOLE_MS;
  console.log(ok
    ? 'Som conferido: inteiro no descanso que acabou e interrompido no que foi pulado.'
    : 'Som NÃO conferido: esperados volume acima de 0, um som inteiro (4 s) e depois um interrompido. Guarde o registro lido.');
  return ok ? 0 : 1;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exitCode = main(process.argv.slice(2));
