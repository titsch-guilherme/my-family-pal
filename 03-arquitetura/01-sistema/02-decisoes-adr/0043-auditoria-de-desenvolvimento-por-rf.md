---
id: ADR-0043
status: aprovado
deriva_de: [06-qualidade/README.md, 06-qualidade/auditorias-de-desenvolvimento/01-identidade-e-familia (primeiro módulo auditado; 01-requisitos-funcionais/01-identidade-e-familia), 06-qualidade/validacoes/README.md, 10-revisoes-de-requisitos/README.md, 11-especificacoes/README.md, ADR-0035, ADR-0036]
afeta: [06-qualidade, .claude/skills, codigo/ambiente-local]
atualizado: 2026-12-10
aprovado_em: 2026-12-10   # revisão holística (01-identidade-e-familia)
---

# ADR-0043 — Auditoria de desenvolvimento por RF: um relatório holístico por módulo, com mídias fora do git

## Contexto

- A auditoria e a revisão de requisitos (`10-revisoes-de-requisitos`) provam que um RF está **pronto para desenvolvimento**. Na outra ponta, as provas de que ele foi **implementado** estão espalhadas: specs por componente (`11-especificacoes`), registros de validação por RF (`06-qualidade/validacoes`), saída dos testes de cada pacote (Vitest, Gradle, `swift test`) e as evidências visuais anexadas aos PRs.
- O responsável pediu (2026-12-10, depois da implementação local do módulo 01) uma forma de validar de uma vez o que foi feito e testado: **um único relatório por módulo**, voltado aos requisitos e às histórias de usuário, que mapeie para cada RF as evidências de que o desenvolvimento está completo, usando os outputs das validações de `06-qualidade` e uma coleção de capturas e vídeos.
- ADR-0036 §7: relatórios, capturas, vídeos e `.xcresult` de testes locais não entram no repositório (incham o histórico e podem carregar dado pessoal); vão como anexo do PR.

## Opções consideradas

| Opção | Prós | Contras |
|---|---|---|
| **A. Só a matriz de rastreabilidade e os registros** (como hoje) | Nada novo | Não junta specs, resultados reais dos testes e telas; não tem visão por história; sem evidência visual |
| **B. Relatório gerado por módulo; mídias e XML fora do git, manifesto e relatório no git** | Uma página por módulo com todas as provas; o roteiro e o manifesto das capturas são versionados e revisáveis; binários seguem a ADR-0036 | Precisa de uma etapa de captura (web automatizada; Android e iOS no Mac) |
| **C. Mesmo relatório, com mídias versionadas** | Relatório abre completo a partir do repositório | Contraria a ADR-0036 §7; o repositório cresce a cada rodada |

## Decisão

**Opção B.**

1. **Ferramenta** `06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py` (só biblioteca padrão), que reaproveita os coletores de `revisao_requisitos.py`, `validacao.py` e `especificacao.py`:
   - `testes <modulo> --executar`: roda as suítes da `config.json` do módulo que existem na máquina e grava JUnit em `_local/testes/<componente>__<suite>.xml` (com commit, data e máquina). XML de outra máquina (Android e iOS no Mac) entra copiando para a mesma pasta.
   - `registrar-captura` e os capturadores `capturar-web.cjs` (Playwright, pelo `roteiro-de-captura.json`, nos tamanhos de tela de referência) e `capturar-dispositivo.sh` (`adb` e `simctl`): guardam a mídia em `_local/midia/` e a registram no manifesto `capturas.json` com tela, estado, RFs, critérios, plataforma, tamanho, commit e a origem dos dados.
   - `auditar <modulo> [--publicar <pasta>]`: gera `AAAA-MM-DD-auditoria-dev.html` e `.json`, o histórico no `README.md` do módulo e, com `--publicar`, uma pasta `index.html` + `midia/` pronta para publicar ou anexar ao PR.
2. **Critério de "desenvolvimento completo"** de um RF, todas as verificações ok: requisito pronto (auditoria de requisitos), specs `implementada` em todos os componentes, registro de validação sem erro no `verificar`, todos os critérios × componentes com teste passando, `status_teste` ≥ `automatizado`, base validada fechada e sem ⚠ revalidar, testes que citam o RF executados e passando em cada componente nesta auditoria, e captura de cada tela do RF em cada plataforma de interface dele. Veredito: `completo`, `parcial` ou `não iniciado`.
3. **O relatório é por RF e por história**: a história ("Como… quero… para…"), cada cenário Gherkin com as linhas do registro, os testes executados que citam o RF e as capturas ligadas ao cenário; mais uma galeria por tela e plataforma e a lista do que o roteiro prevê e ainda não foi capturado.
4. **No git**: ferramenta, `config.json`, `roteiro-de-captura.json`, `capturas.json`, relatório HTML/JSON e histórico. **Fora do git** (`<modulo>/_local/`, ignorado): imagens, vídeos e XML. Eles seguem no PR (seção "Evidências") e na publicação do relatório. Dados sempre sintéticos (adaptadores simulados ou seed do ambiente local).
5. A auditoria **não altera** registros de validação, specs nem requisitos: aponta a fonte a corrigir. Uma auditoria por dia por módulo (rodar de novo no mesmo dia substitui).

> **Evolução (2026-12-16, `DEC-602`):** imagens e vídeos saíram de `_local/` e ficam em `~/projects/my-family-pal-screenshots/<worktree>/<modulo>/`; `_local/midia` e `_local/design` são links para lá. Detalhes em [`06-qualidade/auditorias-de-desenvolvimento`](../../../06-qualidade/auditorias-de-desenvolvimento/README.md).

## Consequências

- O responsável valida um módulo abrindo uma página, sem percorrer pastas.
- Registros de validação incoerentes aparecem na auditoria (na primeira rodada do módulo 01, o cabeçalho "Onde roda" dos 44 registros estava como "—" e foi corrigido).
- Testes que não citam o ID do RF no nome não contam como prova (mesma regra de `06-qualidade/validacoes`). O XML do `swift test` traz só o nome da função; a ferramenta busca o texto do `@Test("[RF-…] …")` no código do app iOS para ligar o teste ao RF.
- O relatório versionado mostra as mídias só onde `_local/` existe (máquina que capturou) ou na publicação; no repositório, cada mídia aparece como "arquivo fora do repositório".
- Capturas web rodam em qualquer máquina com o web-app de pé; Android e iOS dependem do Mac (ADR-0036), como os testes instrumentados.

## Perguntas em aberto

1. Ligar a auditoria de desenvolvimento a um portão (ex.: G3 exige `completo` em todos os RFs do release)?
2. Passar a gerar as capturas móveis por testes instrumentados (Compose `captureToImage`, `XCTAttachment`) em vez de navegação assistida?
