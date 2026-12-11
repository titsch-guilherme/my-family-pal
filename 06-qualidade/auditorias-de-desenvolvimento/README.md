---
id: QUAL-AUDITORIAS-DEV
status: proposto
deriva_de: [06-qualidade/README.md, 06-qualidade/validacoes/README.md, 03-arquitetura/01-sistema/02-decisoes-adr/0043-auditoria-de-desenvolvimento-por-rf.md, 03-arquitetura/01-sistema/02-decisoes-adr/0044-gate-de-auditoria-e-evidencias-moveis-automatizadas.md, 03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md]
afeta: [06-qualidade/validacoes, 11-especificacoes, .claude/skills/auditar-desenvolvimento, .github/PULL_REQUEST_TEMPLATE, codigo/e2e-mobile]
atualizado: 2026-12-10
---

# Auditorias de desenvolvimento

A contraparte da [auditoria de requisitos](../../10-revisoes-de-requisitos/README.md). Aquela mostra se um RF está pronto para desenvolvimento; esta mostra, **num único relatório por módulo**, se o desenvolvimento de cada RF está **completo** e com que prova: requisito, specs, registro de validação, testes executados e capturas de cada tela em cada plataforma. Decisão: [ADR-0043](../../03-arquitetura/01-sistema/02-decisoes-adr/0043-auditoria-de-desenvolvimento-por-rf.md). Skill: `/auditar-desenvolvimento`.

**Portão G0 (ADR-0044):** antes de abrir um PR que implementa RFs, rode o `gate` do módulo. Ele bloqueia quando o que o diff toca não está provado, e o relatório que ele gera é **a** evidência do PR (substitui capturas, vídeos e relatórios de teste avulsos).

## Estrutura

```
06-qualidade/auditorias-de-desenvolvimento/
├── README.md                       este arquivo
├── .gitignore                      ignora */_local/
├── _ferramentas/
│   ├── auditoria_dev.py            testes | capturas | registrar-captura | importar-capturas | auditar | gate (só biblioteca padrão)
│   ├── comparar-design.cjs         aderência de cada captura ao protótipo aprovado (Playwright)
│   ├── capturar-web.cjs            capturas do web-app com Playwright, pelo roteiro
│   └── capturar-dispositivo.sh     captura assistida (adb, simctl): só para o que ainda não tem teste
└── 01-identidade-e-familia/        mesmo nome do módulo em 01-requisitos-funcionais
    ├── README.md                   histórico GERADO das auditorias
    ├── config.json                 suítes do módulo (comando, pasta, requisitos da máquina, pasta de capturas) e aderencia_minima
    ├── roteiro-de-captura.json     o que capturar: tela, estado, RFs, critérios, rota e passos no web, como chegar nos apps
    ├── aderencia-design.json       GERADO: nota de aderência de cada captura ao protótipo
    ├── capturas.json               manifesto GERADO do que foi capturado (arquivo, plataforma, tamanho, commit, dados)
    ├── historico.json              GERADO
    ├── AAAA-MM-DD-auditoria-dev.html   relatório (GERADO; não edite)
    ├── AAAA-MM-DD-auditoria-dev.json   os mesmos dados, para outras ferramentas
    └── _local/                     FORA DO GIT: midia/ (png, webm, mp4), design/ (protótipos e diferenças), testes/ (JUnit XML), gate.json
```

## Processo

Na raiz do repositório (Python 3.9+; no macOS, `python3.14 -I ...` também serve):

1. **Testes e capturas automatizadas.** Rode as suítes do módulo que a máquina suporta. No Linux/CI: serviço, web e Android na JVM (com as capturas Roborazzi); no Mac, também iOS (`swift test` e capturas swift-snapshot-testing) e os fluxos **Maestro** em emulador e simulador ([`codigo/e2e-mobile`](../../codigo/e2e-mobile/README.md)).
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes 01 --executar [--componentes app-android,app-ios]
   ```
   Suítes com `capturas` na `config.json` têm as imagens e vídeos importados pelo nome `<plataforma>-<id do roteiro>-<tamanho>[-escuro]` (testes nativos ganham o sufixo `-nativo`). XML e capturas de outra máquina entram copiando para `_local/testes/` e com `importar-capturas 01 --pasta <dir> --plataforma and|ios --origem maestro`.
2. **Capturas web.** Com o web-app de pé (`pnpm local:up --profile memory --only web-app`, dados simulados; ou o perfil `full` com o seed):
   ```sh
   node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/capturar-web.cjs 01 [--so id1,id2] [--tema escuro]
   ```
3. **Aderência ao design.** Compara cada captura com o protótipo aprovado da mesma tela, estado, tamanho e tema:
   ```sh
   node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/comparar-design.cjs 01 [--plataforma and] [--so id1,id2]
   ```
   A nota considera **só as regiões com conteúdo** (o fundo liso igual nas duas imagens é ignorado, senão telas largas pareceriam aderentes), depois de um desfoque leve que tolera poucos pixels de deslocamento: 50% estrutura (SSIM da luminância) + 30% layout (onde há conteúdo em cada imagem) + 20% cor. A captura passa com nota ≥ `aderencia_minima` (na `config.json`; 95% no módulo 01, decisão do responsável) **e** sem **divergência localizada**: bloco de pelo menos 2% da tela com componente a mais, faltando ou fundo de outro tom (a média diluiria um componente inteiro, como uma barra de abas que não deveria estar lá).
4. **Portão e relatório.**
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py gate 01 [--base origin/main] --publicar /tmp/auditoria-dev-01
   ```
   O `gate` descobre os componentes e os RFs que o diff toca e bloqueia quando: um teste falha; falta resultado de um componente afetado; o resultado ou a captura é de antes da última mudança na pasta; o registro tem erro ou ⚠ revalidar; falta captura do roteiro numa plataforma de UI afetada; ou a aderência de uma captura ao protótipo está abaixo do limiar. Gera o relatório (como `auditar`) e `_local/gate.json`. A pasta de `--publicar` (`index.html`, `midia/`, `design/`) é publicada e linkada no PR, na seção "Evidências".

   Para levar o relatório a outra máquina num só arquivo (capturas e protótipos embutidos, abre sem servidor e sem internet): `python3 -I 10-revisoes-de-requisitos/_ferramentas/empacotar_standalone.py 06-qualidade/auditorias-de-desenvolvimento/<modulo>/<data>-auditoria-dev.html <saida.html>`.

Captura assistida (`capturar-dispositivo.sh 01 and|ios <id> [--video 12]`) fica só para o que ainda não tem teste; o `gate` aceita, com aviso.

## Quando um RF tem o desenvolvimento completo

Todas as verificações abaixo ok (verde). Amarelo é parcial, vermelho é falta, cinza não se aplica.

| Verificação | Fonte | Ok quando |
|---|---|---|
| Requisito | `revisao_requisitos.py` (auditoria) | Sem falha na prontidão do RF |
| Specs | `11-especificacoes/<modulo>/<cap>/<RF>/<componente>.md` | Todas `implementada` |
| Registro | `06-qualidade/validacoes/<modulo>/<cap>/<RF>.md` | `validacao.py verificar` sem erro nem aviso |
| Critérios | Tabela 1 do registro | Cada cenário × componente com teste e resultado `passou` (ou `N/A — motivo`) |
| Status | `status_teste` do registro | `automatizado` ou acima |
| Base | Seção 0 do registro | Fechada (`revalidar`) e sem mudança depois (sem ⚠ revalidar) |
| Testes | `_local/testes/*.xml` desta auditoria | Testes que citam o ID do RF no nome rodaram em cada componente do RF e passaram |
| Capturas | `capturas.json` | Cada tela do RF (linha "Requisitos" da tela) capturada em cada plataforma de interface do RF |
| Design | `aderencia-design.json` | Cada captura do RF comparada ao protótipo, com aderência ≥ `aderencia_minima` e sem divergência localizada |

Veredito: `completo` (tudo ok), `não iniciado` (sem registro e sem teste executado) ou `parcial`.

## Regras

1. A auditoria **não altera** registros, specs, requisitos nem designs. Ela aponta a fonte a corrigir (ex.: registro a revalidar → `/validar-requisito`).
2. Imagens, vídeos e XML **nunca** entram no git (ADR-0036 §7). O manifesto e o roteiro sim: eles dizem o que foi capturado, de qual commit e com quais dados.
3. **Dados sempre sintéticos**: adaptadores simulados ou o seed do ambiente local. Nunca capture conta real, e-mail real ou dados de `dev`/`prod` com pessoas reais.
4. Um teste só conta para o RF se cita o ID no nome (`[RF-IDF-CONVITE-001] C01 ...`), a mesma regra de [`validacoes`](../validacoes/README.md).
5. Uma auditoria por dia por módulo: rodar de novo no mesmo dia substitui o relatório do dia.
6. Item novo no roteiro: use o nome da tela de `05-design/telas` e o estado do protótipo (`estado_movel` quando o app usa outro estado, ex.: compartilhamento nativo), e ligue aos RFs e critérios que ele prova.
   Quando uma plataforma precisa de outro estado do protótipo, use `design_por_plataforma` (`{"ios": {"estado": "…-ios"}}`; chaves `web`, `and` ou `android`, `ios`) e só para o que o sistema impõe (folha de compartilhar nativa, teclado, voltar) ou o que o produto decidiu diferente por plataforma; o resto segue o protótipo único. Precedência: `design_por_tamanho` > `design_por_plataforma` > `estado_movel`/`estado`. A entrada pode ter `origem` (ex.: `"maestro"`) para valer só para esse tipo de captura.
   `so_evidencia` (lista de plataformas) no item: ali a captura só prova o fluxo, sem nota de aderência e sem bloquear o gate (ex.: a folha de compartilhar do sistema nos apps, decisão de 2026-12-11).
   Capturas do aparelho (Maestro): o comparador lê o aparelho pela resolução da captura (tabela `APARELHOS` do `comparar-design.cjs`: largura lógica e barras do sistema em pt/dp) e compara só a área do app: a captura perde as barras do sistema e o protótipo abre na área do app (largura lógica × altura sem as barras). A moldura do protótipo é a área do app, e as margens das telas de entrada (36/32) contam da área segura, abaixo da barra de status e acima do indicador de início ou dos gestos (decisão do responsável em 2026-12-11). O modo fica em `barras` (`cortadas`) no `aderencia-design.json`. Aparelho fora da tabela: corte em frações, como antes. Crie o fluxo Maestro com o mesmo `id` em `codigo/e2e-mobile/flows/<modulo>/` e, se for estado de tela, o teste de captura nativo com o mesmo nome.
7. O limiar de aderência só baixa com decisão do responsável registrada na `config.json` (e no histórico do PR); diferença aceita no design se resolve atualizando o protótipo, não o limiar.
