---
id: QUAL-AUDITORIAS-DEV
status: proposto
deriva_de: [06-qualidade/README.md, 06-qualidade/validacoes/README.md, 03-arquitetura/01-sistema/02-decisoes-adr/0042-auditoria-de-desenvolvimento-por-rf.md, 03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md]
afeta: [06-qualidade/validacoes, 11-especificacoes, .claude/skills/auditar-desenvolvimento]
atualizado: 2026-12-10
---

# Auditorias de desenvolvimento

A contraparte da [auditoria de requisitos](../../10-revisoes-de-requisitos/README.md). Aquela mostra se um RF está pronto para desenvolvimento; esta mostra, **num único relatório por módulo**, se o desenvolvimento de cada RF está **completo** e com que prova: requisito, specs, registro de validação, testes executados e capturas de cada tela em cada plataforma. Decisão: [ADR-0042](../../03-arquitetura/01-sistema/02-decisoes-adr/0042-auditoria-de-desenvolvimento-por-rf.md). Skill: `/auditar-desenvolvimento`.

## Estrutura

```
06-qualidade/auditorias-de-desenvolvimento/
├── README.md                       este arquivo
├── .gitignore                      ignora */_local/
├── _ferramentas/
│   ├── auditoria_dev.py            testes | capturas | registrar-captura | auditar (só biblioteca padrão)
│   ├── capturar-web.cjs            capturas do web-app com Playwright, pelo roteiro
│   └── capturar-dispositivo.sh     capturas do emulador Android (adb) e do simulador iOS (simctl)
└── 01-identidade-e-familia/        mesmo nome do módulo em 01-requisitos-funcionais
    ├── README.md                   histórico GERADO das auditorias
    ├── config.json                 suítes de teste do módulo (comando, pasta, o que a máquina precisa ter)
    ├── roteiro-de-captura.json     o que capturar: tela, estado, RFs, critérios, rota e passos no web, como chegar nos apps
    ├── capturas.json               manifesto GERADO do que foi capturado (arquivo, plataforma, tamanho, commit, dados)
    ├── historico.json              GERADO
    ├── AAAA-MM-DD-auditoria-dev.html   relatório (GERADO; não edite)
    ├── AAAA-MM-DD-auditoria-dev.json   os mesmos dados, para outras ferramentas
    └── _local/                     FORA DO GIT: midia/ (png, webm, mp4) e testes/ (JUnit XML)
```

## Processo

Na raiz do repositório (Python 3.9+; no macOS, `python3.14 -I ...` também serve):

1. **Testes.** Rode as suítes do módulo que a máquina suporta. No Linux/CI: serviço e web; no Mac: também Android (Gradle JVM) e iOS (`swift test`).
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes 01 --executar
   ```
   XML gerado em outra máquina entra copiando para `<modulo>/_local/testes/` com o nome `<componente>__<suite>.xml`.
2. **Capturas web.** Com o web-app de pé (`pnpm local:up --profile memory --only web-app`, dados simulados; ou o perfil `full` com o seed):
   ```sh
   node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/capturar-web.cjs 01 [--so id1,id2] [--tema escuro]
   ```
3. **Capturas Android e iOS** (Mac). Com o app de dev aberto no emulador ou simulador, navegue até a tela do item do roteiro e rode:
   ```sh
   06-qualidade/auditorias-de-desenvolvimento/_ferramentas/capturar-dispositivo.sh 01 and|ios <id-do-roteiro> [--video 12]
   ```
4. **Relatório.**
   ```sh
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py capturas 01      # o que falta capturar
   python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py auditar 01 --publicar /tmp/auditoria-dev-01
   ```
   A pasta de `--publicar` (`index.html` + `midia/`) é o que se publica ou anexa ao PR, na seção "Evidências".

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

Veredito: `completo` (tudo ok), `não iniciado` (sem registro e sem teste executado) ou `parcial`.

## Regras

1. A auditoria **não altera** registros, specs, requisitos nem designs. Ela aponta a fonte a corrigir (ex.: registro a revalidar → `/validar-requisito`).
2. Imagens, vídeos e XML **nunca** entram no git (ADR-0036 §7). O manifesto e o roteiro sim: eles dizem o que foi capturado, de qual commit e com quais dados.
3. **Dados sempre sintéticos**: adaptadores simulados ou o seed do ambiente local. Nunca capture conta real, e-mail real ou dados de `dev`/`prod` com pessoas reais.
4. Um teste só conta para o RF se cita o ID no nome (`[RF-IDF-CONVITE-001] C01 ...`), a mesma regra de [`validacoes`](../validacoes/README.md).
5. Uma auditoria por dia por módulo: rodar de novo no mesmo dia substitui o relatório do dia.
6. Item novo no roteiro: use o nome da tela de `05-design/telas` e o estado do protótipo, e ligue aos RFs e critérios que ele prova.
