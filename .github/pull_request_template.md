<!-- id: GH-PR-TEMPLATE-PADRAO · status: proposto · deriva_de: ADR-0036 · atualizado: 2026-12-07 · sem front matter YAML de propósito (apareceria no corpo do PR) -->

> **Use o template da sua aplicação.** Este é o template padrão. Cada aplicação tem uma Definition of Done própria em `.github/PULL_REQUEST_TEMPLATE/` (ADR-0036, `03-arquitetura/01-sistema/02-decisoes-adr/0036-workflows-github-templates-de-pr-e-testes-locais.md`). Para abrir o PR já com o template certo, acrescente `template=<arquivo>` à URL de criação do PR:
>
> `https://github.com/<dono>/myfamilypal/compare/main...<sua-branch>?quick_pull=1&template=<arquivo>`
>
> ou, pelo terminal: `gh pr create --body-file .github/PULL_REQUEST_TEMPLATE/<arquivo>`
>
> | Aplicação / área | `<arquivo>` | Caminho principal |
> |---|---|---|
> | App Android | `app-android.md` | `codigo/apps/app-android/**` |
> | App iOS | `app-ios.md` | `codigo/apps/app-ios/**` |
> | Web app (shell + remotes) | `web-app.md` | `codigo/apps/web-app/**` |
> | Backoffice | `web-admin-app.md` | `codigo/apps/web-admin-app/**` |
> | Landing page | `landing-page.md` | `codigo/apps/landing-page/**` |
> | Assistente | `api-agente.md` | `codigo/servicos/api-agente/**` |
> | Microsserviços CQRS (e `service-kit`, contratos) | `servicos-cqrs.md` | `codigo/servicos/servicos-cqrs/**`, `codigo/pacotes/service-kit/**`, `codigo/contratos/**` |
> | Infraestrutura (CDK) e CI | `infra.md` | `codigo/infra/**`, `.github/workflows/**` |
> | Só documentação | `docs.md` | `00-visao` a `08-governanca`, `README`s |
>
> PR que toca mais de uma aplicação: use o template da principal e cole o checklist de Definition of Done das demais. Se preferir continuar com este template, preencha as seções abaixo; o revisor vai cobrar a Definition of Done da aplicação afetada.

## Resumo

<!-- O que muda e por quê, em 2 a 5 linhas. Uma mudança lógica por PR (AGENTS.md, regra 8). -->

## Origem

- RF:
- RNF:
- ADR:
- Pergunta (PQ) / ata:

## Aplicações afetadas

- [ ] app-android  - [ ] app-ios  - [ ] web-app  - [ ] web-admin-app  - [ ] landing-page
- [ ] api-agente  - [ ] servicos-cqrs  - [ ] contratos  - [ ] infra  - [ ] docs

## Definition of Done (mínimo comum)

- [ ] Testes novos ou ajustados para o que mudou; CI verde
- [ ] Rastreabilidade: registro de validação em `06-qualidade/validacoes/` (RF → critério → teste → execução → PR de evidência), matriz regerada e `validacao.py verificar` sem erro
- [ ] Mudou história, cenário, regra, contrato, tela, componente ou fluxo de RF já validado? Saída de `validacao.py impacto` colada abaixo e critérios afetados revalidados (`validacao.py revalidar`) — ou N/A
- [ ] Documentação atualizada no nível certo, com front matter (`id`, `status`, `deriva_de`, `afeta`, `atualizado`)
- [ ] Nenhum segredo, token ou dado real de usuário (código, logs, capturas)
- [ ] Portão de código (G0): `auditoria_dev.py gate --base origin/main` sem bloqueio no último commit e **relatório da auditoria de desenvolvimento** linkado abaixo (ADR-0044, ADR-0081)

## Evidências

<!-- PR que implementa RFs: o relatório da auditoria de desenvolvimento (06-qualidade/auditorias-de-desenvolvimento,
ADR-0044) é a evidência; ele junta testes, capturas, vídeos e a aderência ao protótipo. Anexos avulsos só para o que não
pertence a um módulo (build de loja, avaliação do assistente, infraestrutura). Só dados sintéticos. -->

- Capacidades: <!-- ex.: 03/execucao-de-treino; `compartilhado` para design system e base comum; N/A para só documentos -->
- SHA testado:
- Resultado do `gate`:
- Relatório da auditoria (link ou pasta `--publicar` compactada):
- Outros anexos (só fora de módulo):

## Como testar

<!-- Passos para o revisor reproduzir (comandos, persona do seed, URL local ou de dev). -->
