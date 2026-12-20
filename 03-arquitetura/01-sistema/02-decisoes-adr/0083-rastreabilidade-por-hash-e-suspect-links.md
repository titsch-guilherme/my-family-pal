---
id: ADR-0083
status: proposto
deriva_de: [ADR-0036, ADR-0044, ADR-0081, 06-qualidade/validacoes, 06-qualidade/rastreabilidade, 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py]
relaciona: [ADR-0030 (código em codigo/), ADR-0077 (portões), DEC-602 (imagens fora do repositório)]
afeta: [01-requisitos-funcionais, 03-arquitetura, 05-design, 06-qualidade, codigo, .github, 08-governanca]
atualizado: 2026-12-20
---

# ADR-0083 — Rastreabilidade por hash: links com a versão validada, suspect links e cabeçalho no código

Pedido do responsável em 2026-12-20: antes de retomar as tarefas, ter uma garantia confiável de que, quando um artefato muda, o que depende dele precisa ser revalidado, sem o custo de uma blockchain. Protótipo em [`06-qualidade/rastreabilidade/_ferramentas/rastro.py`](../../../06-qualidade/rastreabilidade/_ferramentas/rastro.py), aplicado à capacidade `06-landing-page/pagina-nao-encontrada`.

## Contexto

O projeto já tem quase todas as peças, mas espalhadas e cada uma com o seu formato:

| Peça que existe | Onde | O que faz | O que falta |
|---|---|---|---|
| Hash normalizado (`hash_de`, normalização 5) | `revisao_requisitos.py` | Hash de 16 hex de cada item da revisão; ignora espaço, profundidade de link e marcas do processo | Só compara com a **aprovação** do item, não com quem depende dele |
| Base validada | `06-qualidade/validacoes/**/RF-*.md`, seção 0 | Guarda o hash de RF, cenário, RN, contrato, tela, componente e fluxo que a validação cobriu; marca "a revalidar" | Vive dentro de um Markdown editável; cobre só validação → requisito |
| Carimbo do pacote | `auditoria_dev.py pronto --carimbar` → `pacote.json` | Hash dos inputs com que o código começa (telas, textos, dados, roteiro) | Por módulo, sem dizer qual arquivo de código usa qual input |
| Citações nos testes | `it('[RF-X] cenário')` em `codigo/` | Liga o teste ao RF pelo ID | Sem hash: o teste não sabe se o RF mudou depois |
| `deriva_de` no front matter | Todo documento | Liga por ID ou caminho | Sem hash, e não existe no código |
| Git | Repositório | Cada commit é um hash encadeado ao anterior | Commits não são assinados (`%G?` = `N`); nada diz quem revalidou o quê |

O que se quer de uma blockchain é só a parte barata: **endereçamento por conteúdo** e **log encadeado por hash**. O caro (consenso entre partes que não confiam umas nas outras) não se aplica: há um responsável e o GitHub como fonte. O modelo é o de *suspect links* do DOORS, do Polarion e do Doorstop (open source, baseado em Git).

## Decisão

### 1. O link guarda o hash da versão validada

Todo link "A depende de B" passa a guardar o hash de B no momento em que A foi validado contra B:

```json
"RN-LND-INEXISTENTE-001 -> RF-LND-INEXISTENTE-001": {
  "hash": "19d104f1911a1f3d", "validado_por": "Guilherme", "em": "2026-12-20", "commit": "56c70ac60abe"
}
```

- **Os IDs continuam como estão** (`RF-*`, `RN-*`, `ADR-*`, telas, componentes, caminhos de código). Ninguém reescreve texto para migrar.
- **Granularidade por seção, nunca por arquivo:** RF = seção `### RF-…` da história; RN = linha da tabela (Regra + Origem; a coluna Requisitos é link, não conteúdo); cenário = bloco Gherkin; tela = README + `.dc.html` da pasta; contrato = schema; código = arquivo. Corrigir uma vírgula num RF não suspeita os outros RFs do mesmo arquivo.
- **Normalização única:** a mesma `normalizar_para_hash` da revisão (hoje versão 5). Uma só função para revisão, validação, carimbo e links, com a versão gravada no lock (`normalizacao`). Mudar a normalização é mudança do lock inteiro, feita por `gerar` num PR próprio.

### 2. `rastreabilidade.lock`: manifesto gerado, nunca editado à mão

- Os hashes ficam no **lock**, não nos artefatos. Pôr o hash dentro do arquivo que ele descreve muda o próprio arquivo (o hash vira parte do conteúdo) e gera conflito de merge a cada revalidação.
- Um lock por módulo, ao lado do registro de validação (`06-qualidade/validacoes/<modulo>/rastreabilidade.lock`), para os PRs de módulos diferentes não disputarem o mesmo arquivo. O protótipo usa `06-qualidade/rastreabilidade/prototipo/`.
- O lock guarda a **raiz de Merkle** dos links e do último elo do log. Edição à mão quebra a raiz e o `verificar` bloqueia.
- No merge, o lock é **regerado** pela ferramenta, não resolvido como texto (mesma regra do `merge-seguro` para os arquivos gerados).

### 3. `rastreabilidade.log`: o que mudou, quem e por quê, encadeado

Cada inclusão, remoção ou revalidação de link vira uma linha JSON no log, com `elo = sha256(elo anterior + entrada)`. Apagar ou alterar uma linha antiga quebra a cadeia dali em diante. É a parte "blockchain" de verdade, a custo zero.

### 4. Suspect links e propagação

- Quando o hash atual de B difere do guardado no link A → B, o link fica **suspeito** e A fica **pendente** até alguém revalidar.
- **Propagação direta bloqueia; a transitiva só informa.** Mudou o RF: a RN, a tela, o código e o teste que citam o RF ficam suspeitos e bloqueiam. O código que depende só da RN aparece como "impacto (não bloqueia)". Começar pela transitiva (estilo Merkle, o hash do RF inclui o das dependências) geraria uma cascata de revalidações a cada ajuste de texto.
- **Bidirecional pelo sentido do link:** como todo link aponta de quem depende para quem é dependido, mudar o requisito suspeita o design, o código e os testes de uma vez, sem link de volta.
- **Revalidar** grava o hash novo e uma linha no log:
  - `revalidar --de <A>`: A foi conferido contra o que mudou (o caso normal).
  - `revalidar --para <B> --nao-substantiva "<motivo>"`: a mudança em B não é de conteúdo (sinônimo, ortografia, reordenação). O autor marca e o motivo fica no log, o que é mais honesto do que esconder a mudança numa normalização mais larga.
- O registro de validação (`06-qualidade/validacoes`) **passa a ler a base validada do lock** em vez de guardar a tabela da seção 0: a tabela vira visão gerada do lock. Isso é a fase 3 e só muda o `validacao.py` depois deste ADR aprovado.

### 5. Cabeçalho no código: copyright e `Derives-From`, sem hash

Todo arquivo de código que implementa um requisito começa com:

```ts
// SPDX-FileCopyrightText: 2026 Guilherme Titschkoski
// SPDX-License-Identifier: LicenseRef-MFP-Proprietary
// Derives-From: RF-LND-INEXISTENTE-001, RN-LND-INEXISTENTE-001, RN-LND-INEXISTENTE-002
```

- **SPDX** (padrão REUSE) em vez de texto livre: uma linha, legível por ferramenta, e o `LICENSE` atual ("todos os direitos reservados") vira `LicenseRef-MFP-Proprietary`, com o texto em `LICENSES/LicenseRef-MFP-Proprietary.txt`.
- **`Derives-From` em inglês**, porque comentário de código é em inglês (decisão HARD de 2026-12-08); é o `deriva_de` dos documentos com outro nome. Mesmo prefixo de comentário da linguagem (`//`, `#`, `--`).
- **Sem hash no arquivo**, pelo motivo da seção 2: o hash do que o arquivo cita fica no lock.
- **Testes não precisam de cabeçalho**: a citação `[RF-X]` no nome do caso já é o link (prática atual, ADR-0081). Arquivo de produção que cita requisito sem cabeçalho gera aviso.
- Arquivos gerados (XcodeGen, contratos gerados, `dist/`) ficam fora; o link é do gerador.

### 6. Trailers nos commits e commits assinados

- Commit que revalida links leva trailers do Git, legíveis por `git interpret-trailers`:
  ```
  Revalidates: RN-LND-INEXISTENTE-001 -> RF-LND-INEXISTENTE-001
  Trace-Change: non-substantive
  ```
  A CI confere que todo link que mudou de hash no lock do PR aparece num trailer de algum commit do PR. Assim o `git log` responde "quem revalidou isto e quando" sem abrir o lock.
- **Commits assinados com chave SSH** (`gpg.format ssh`, sem instalar GPG), primeiro nos dois Macs e depois exigidos pelo ruleset da `main`. Assinatura dá não repúdio a quem revalidou; hoje nenhum commit é assinado.
- Commits feitos pelo Claude carregam a assinatura da máquina onde rodam e o trailer `Co-Authored-By` que já usam; a revalidação de um requisito aprovado continua precisando do ok do responsável (o `--por` não substitui a aprovação, só registra).

### 7. CI como guardião

Um job leve, sem Mac nem emulador, no workflow de documentos:

1. `rastro.py verificar` em todos os locks: link suspeito, link novo sem validação, link órfão, ID citado que não existe, log com cadeia quebrada ou lock editado à mão → **falha**.
2. Conferência dos trailers da seção 6 contra a diferença do lock no PR.
3. Impacto transitivo e avisos (cabeçalho faltando) vão para o resumo do job, sem falhar.

Mudou o artefato, o PR não passa sem revalidar o que depende dele.

### 8. Âncora externa (opcional)

De tempos em tempos (no fechamento de cada módulo ou a cada release de `prod`) o `rastro.py raiz` gera a raiz de Merkle de todos os locks e ela é carimbada fora do repositório: carimbo de tempo RFC 3161 (ex.: FreeTSA, gratuito) guardado como `.tsr`, ou entrada no log de transparência do Sigstore (Rekor). É a única parte "blockchain" de fato e prova que o histórico existia naquela data mesmo que alguém reescreva o Git. Opcional e sem bloqueio; custo próximo de zero.

## Fases

| Fase | O que entra | Muda ferramenta em uso? |
|---|---|---|
| 0 (este PR) | ADR proposto, `rastro.py` e testes, lock do protótipo em `pagina-nao-encontrada`, cabeçalho em 2 arquivos da landing | Não |
| 1 | Lock por módulo para os 8 módulos (`gerar` como linha de base), cabeçalho nos arquivos de produção por script, `verificar` na CI como **aviso** | Não (só acrescenta) |
| 2 | `verificar` passa a **bloquear**; trailers conferidos; commits SSH assinados nos Macs | CI de documentos |
| 3 | `validacao.py` lê a base do lock; `auditoria_dev.py` usa o lock no lugar do `pacote.json`; `revisao_requisitos.py` passa a importar a normalização de um módulo comum | Sim: validação, auditoria e revisão |
| 4 | Ruleset exige commit assinado; âncora externa no fechamento de módulo | Ruleset da `main` |

## Consequências

- **A favor:** mudança de requisito não passa mais em silêncio por código e testes; a prova de "quem validou contra qual versão" fica num lugar só, gerado e conferível; o mesmo hash serve para revisão, validação, portão e código; nada de infraestrutura nova.
- **Contra:** mais um arquivo gerado por módulo (e mais um a regerar no merge); o cabeçalho acrescenta três linhas em cada arquivo de produção; a primeira semana da fase 2 deve suspeitar muita coisa que só mudou de texto, e o `--nao-substantiva` vai ser usado bastante.
- **Risco:** normalização larga demais esconde mudança real. Mitigação: a normalização é uma só e versionada, e o caminho para mudança sem conteúdo é o `--nao-substantiva` registrado, não uma regra nova de normalização.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Blockchain pública ou privada | O caro (consenso) resolve um problema que o projeto não tem |
| Hash dentro do próprio artefato (front matter ou cabeçalho do código) | Muda o arquivo que descreve, gera conflito a cada revalidação e mistura conteúdo com registro |
| Propagação transitiva bloqueando | Cascata de revalidações a cada ajuste de texto; fica como informação |
| Hash por arquivo | Uma vírgula invalidaria todos os RFs do arquivo |
| Doorstop como ferramenta | Exige um YAML por item e trocar o formato dos requisitos; serve de referência para o modelo |

## Decisões para o responsável

1. Nome da chave no código: `Derives-From` (inglês, proposta) ou `deriva_de` igual aos documentos.
2. Lock por módulo em `06-qualidade/validacoes/<modulo>/` (proposta) ou um único na raiz.
3. Identificador de licença `LicenseRef-MFP-Proprietary` e titular "Guilherme Titschkoski" no SPDX.
4. Commits assinados por SSH nos dois Macs já na fase 2, e exigidos pelo ruleset na fase 4.
5. Âncora externa: FreeTSA (RFC 3161) no fechamento de módulo, Sigstore Rekor, ou nenhuma por enquanto.
6. Seguir com a fase 1 nos 8 módulos depois da aprovação.
