// Monta a imagem acima de 10 MB da jornada 04/12, a partir de media/prato.jpg: depois do fim do JPEG, os bytes a mais não
// mudam o desenho, só o tamanho. Fica fora do repositório (media/gerado). O rodar.sh chama antes das jornadas que a usam.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const LIMITE = 10 * 1024 * 1024;

export const fotoGrande = (jpeg) => Buffer.concat([jpeg, Buffer.alloc(LIMITE + 1)]);

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const destino = new URL('../media/gerado/foto-grande.jpg', import.meta.url);
  mkdirSync(dirname(fileURLToPath(destino)), { recursive: true });
  writeFileSync(destino, fotoGrande(readFileSync(new URL('../media/prato.jpg', import.meta.url))));
}
