---
id: QUAL-README
status: rascunho
deriva_de: [00-visao, 01-requisitos-funcionais, 02-requisitos-nao-funcionais, 03-arquitetura, 04-componentes, 03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md, 03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md]
afeta: [07-devops, codigo, .github]
atualizado: 2026-12-08
---

# 06-qualidade

Como o projeto **prova** que o que foi especificado foi construído: estratégia de testes, a observação do assistente de IA em uso, a matriz que liga requisito a teste e os **registros de validação** que guardam, por requisito, o teste, a execução e a evidência. Esta pasta é nível 4 (apoio transversal): não define comportamento, apenas o verifica. Testes de **um** componente ficam no `tests/` dele (em `codigo/`); aqui ficam a estratégia comum, os conjuntos de avaliação compartilhados e a rastreabilidade.

## Subpastas

| Pasta | Conteúdo | Liga-se a |
|---|---|---|
| [`validacoes/`](validacoes/README.md) | **Um registro por RF/RNF implementado**: cada critério de aceite (cenário Gherkin) → teste em `codigo/` → execuções (SHA, CI/local/`dev`/`prod`, resultado) → evidência (run da CI ou PR). Pastas por módulo e capacidade, índice gerado por módulo, script `validacao.py` e skill `/validar-requisito` | `01` (histórias), `codigo/` (testes), PRs e runs da CI, matriz |
| [`auditorias-de-desenvolvimento/`](auditorias-de-desenvolvimento/README.md) | **Um relatório HTML por módulo** que junta, por RF e por história, as provas de que o desenvolvimento está completo: requisito pronto, specs implementadas, registro de validação, testes executados (JUnit) e capturas e vídeos por tela e plataforma. Script `auditoria_dev.py`, skill `/auditar-desenvolvimento` (ADR-0043). Mídias e XML fora do git | `validacoes/`, `11-especificacoes`, `10-revisoes-de-requisitos`, PRs |
| [`rastreabilidade/`](rastreabilidade/README.md) | Matriz RF → capacidade → componentes → contratos → RNF → ADR → tela → status de teste (gerado a partir de `validacoes/`); tabela RNF → forma de verificação → pipeline | `01` (RF), `02` (RNF), `03` (ADR, contratos), `05-design` (telas) |
| [`sem-mock/`](sem-mock/README.md) | Relatórios da garantia de que nenhum código simulado vai para dev e prod: levantamento por artefato publicado e resultado de `verificar-sem-mock` (ADR-0067) | `codigo/infra`, `.github/workflows`, builds dos apps |
| [`estrategia-de-testes/`](estrategia-de-testes/README.md) | Pirâmide por tipo de componente, **o que roda na CI × localmente** (emulador/simulador, Mac, ambiente local), evidências no PR, Definition of Done pelos templates de PR, portões de qualidade | `04-componentes`, `codigo/`, [`07-devops/ci-cd`](../07-devops/ci-cd/README.md), ADR-0009, ADR-0035, ADR-0036 |
| [`avaliacao-do-assistente/`](avaliacao-do-assistente/README.md) | **Qualidade do modelo de linguagem em uso** (ADR-0053): sinais de telemetria em `dev` e `prod`, roteiro com modelo real em `dev` (ADR-0085), rotina de melhoria; a avaliação automatizada fica guardada no backlog | `01-requisitos-funcionais/04-assistente-ia`, contratos (`x-assistant`), dados de exemplo |

## Como se liga ao resto do repositório

- **`01` (RF):** cada critério de aceite (Dado/Quando/Então) vira pelo menos um caso de teste, ligado a ele no [registro de validação](validacoes/README.md) do RF; a linha da matriz cita o RF e aponta o registro.
- **`10-revisoes-de-requisitos`:** a revisão prova que o RF está pronto para desenvolvimento; `validacoes/` prova que o código o atende. As duas leem as mesmas histórias.
- **`02` (RNF):** cada RNF tem "forma de verificação" na própria ficha; a segunda tabela da rastreabilidade a transforma em ferramenta e estágio de pipeline.
- **`03` (arquitetura):** contratos CQRS (JSON Schema em `codigo/contratos/`) são a base dos testes de contrato; ADRs determinam o que verificar (ex.: IaC com `cdk-nag`, ADR-0008).
- **`04` (componentes):** os testes executáveis vivem em `codigo/apps/<app>/`, `codigo/servicos/<servico>/` e `codigo/infra/` (ADR-0030).
- **`07-devops`:** o pipeline executa os portões definidos na estratégia (workflows `ci-<componente>.yml`, `deploy-dev.yml`, `deploy-prod.yml` — [ADR-0036](../03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md)).
- **`.github/`:** os [templates de PR](../.github/PULL_REQUEST_TEMPLATE/) são a Definition of Done de cada aplicação; a seção "Evidências" pede o resultado do `gate` e o link do relatório da [auditoria de desenvolvimento](auditorias-de-desenvolvimento/README.md) (ADR-0044).
- **`codigo/ambiente-local`:** o [ambiente local completo](../codigo/ambiente-local/README.md) ([ADR-0035](../03-arquitetura/01-sistema/02-decisoes-adr/0035-ambiente-local-completo.md)) é o back-end dos testes locais e das mudanças transversais.

## Regras

1. **Todo requisito implementado tem registro de validação** em [`validacoes/`](validacoes/README.md), criado com `validacao.py novo <RF>` antes de codar e atualizado a cada execução. Ele entra no mesmo PR do código, junto com o índice do módulo e a coluna "Teste" da matriz (`validacao.py indice <modulo> --matriz`), e o `validacao.py verificar` deve sair sem erro. Não basta atualizar a matriz à mão (`AGENTS.md` §7, regra 7).
1a. **Mudou o que foi validado, revisita.** O registro guarda o hash de cada artefato provado (história, cenários, regras, contratos, telas, componentes, fluxos). Qualquer mudança de conteúdo deixa o RF **⚠ revalidar**. O PR da mudança cola a saída de `validacao.py impacto`, e o PR de código reexecuta ou justifica cada critério afetado e fecha a rodada com `validacao.py revalidar`. Execuções e critérios antigos nunca são apagados ([regras](validacoes/README.md#revisitar-a-validação-quando-algo-muda)).
2. Status de teste: `não iniciado` (`NI` na matriz) → `em andamento` (`EA`) → `automatizado` (`AUT`) → `verificado em dev` (`DEV`) → `verificado em prod` (`PROD`); `regrediu` (`REG`) quando uma execução posterior falha. Critério de cada um em [`validacoes/`](validacoes/README.md#status-de-teste). Hoje **tudo está não iniciado** (não há código). A matriz cobre os cinco módulos de `01` (`RF-IDF`, `RF-ALI`, `RF-SAU`, `RF-IA`, `RF-BKO`).
3. **Testes com emulador/simulador, tudo que exige Mac/Xcode e builds de loja rodam localmente**; a CI roda só o que não depende de Mac nem de emulador/simulador. A evidência dos testes locais é o **relatório consolidado da auditoria de desenvolvimento**, gerado pelo portão G0 antes de abrir o PR e linkado nele (decisão do responsável, 2026-12-10; ADR-0044, que substitui os anexos avulsos da ADR-0036); o registro de validação guarda o resumo em texto e o link para o relatório ou o PR, nunca os binários.
4. Todo PR usa o template da aplicação ([`.github/PULL_REQUEST_TEMPLATE/`](../.github/PULL_REQUEST_TEMPLATE/)) como Definition of Done.
5. Os documentos desta pasta são `rascunho`; limiares numéricos refletem os RNF `proposto` e mudam com eles.
