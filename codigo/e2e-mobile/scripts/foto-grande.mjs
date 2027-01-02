// Roda um comando com a imagem acima de 10 MB da jornada 04/12 pronta, e a apaga no fim.
//   node scripts/foto-grande.mjs <serial> -- <comando> [argumentos]
// Ela sai de media/prato.jpg: depois do fim do JPEG, os bytes a mais não mudam o desenho, só o tamanho. Fica fora do
// repositório (media/gerado). A jornada pede este preparo na tag `preparo-foto-grande`.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const LIMITE = 10 * 1024 * 1024;
const DESTINO = fileURLToPath(new URL('../media/gerado/foto-grande.jpg', import.meta.url));

export const fotoGrande = (jpeg) => Buffer.concat([jpeg, Buffer.alloc(LIMITE + 1)]);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [serial, separator, command, ...args] = process.argv.slice(2);
  if (!serial || separator !== '--' || !command) {
    console.error('Uso: node scripts/foto-grande.mjs <serial> -- <comando> [argumentos]');
    process.exit(2);
  }
  // Ctrl+C reaches the command too: this process stays until it ends, to delete the picture.
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => {});
  try {
    mkdirSync(dirname(DESTINO), { recursive: true });
    writeFileSync(DESTINO, fotoGrande(readFileSync(new URL('../media/prato.jpg', import.meta.url))));
    // The same device for the command: with two plugged in, Maestro would choose.
    const ran = spawnSync(command, args, { stdio: 'inherit', env: { ...process.env, MFP_ANDROID_DEVICE: serial } });
    if (ran.error) console.error(ran.error.message);
    process.exitCode = ran.status ?? 1;
  } finally {
    rmSync(DESTINO, { force: true });
  }
}
