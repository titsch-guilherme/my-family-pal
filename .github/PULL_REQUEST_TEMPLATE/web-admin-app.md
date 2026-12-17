<!-- id: GH-PR-TEMPLATE-WEB-ADMIN-APP · status: proposto · deriva_de: ADR-0036, ADR-0032, 01-requisitos-funcionais/05-backoffice · atualizado: 2026-12-07 -->

# web-admin-app (backoffice)

## Resumo

<!-- O que muda e por quê. Módulos tocados (`users-families`, `catalog`, `assistant-monitoring`...). -->

## Origem

- RF (`RF-BKO-*`):
- RNF (sistema e `02-por-componente/web-admin-app`):
- ADR:
- Rota administrativa (`Admin<Nome>`):

## Definition of Done

**Código e arquitetura**
- [ ] `pnpm --filter @mfp/web-admin-app run "/^(typecheck|test|lint|build)$/"` verde localmente; `ci-web-admin-app` verde
- [ ] Camadas respeitadas (`domain`/`application` sem React nem `fetch`); módulo não depende de outro módulo de domínio
- [ ] Chamadas só por rotas administrativas `Admin<Nome>` com contrato publicado (`03-cqrs-e-eventos` §2.2)

**Segurança e privacidade (backoffice é área restrita)**
- [ ] Autorização por papel de operador testada (`catalog-curator`, `support`, `assistant-auditor`, `platform-admin`); MFA exigido (RNF-ADMIN-SEG-001/002, RNF-SEG-015)
- [ ] Acesso a dado pessoal mínimo e auditado (RNF-PRIV-013, RNF-ADMIN-PRIV-001); nenhum dado de saúde exibido sem necessidade
- [ ] Cabeçalhos de segurança/CSP não afrouxados (RNF-ADMIN-SEG-004)

**UI**
- [ ] Acessibilidade: axe sem violações, teclado e foco visível (RNF-USAB-001/009)
- [ ] Dark mode e contraste (RNF-USAB-002/003); layout de tablet a desktop
- [ ] Textos em en-US e pt-BR (RNF-I18N-001)
- [ ] Analytics (GA4) só com consentimento e sem PII (RNF-OBS-009, RNF-PRIV-014) — ou N/A

**Rastreabilidade, documentação e segurança**
- [ ] Registro de validação de cada RF/RNF coberto em `06-qualidade/validacoes/` (critério → teste → execução com SHA → este PR/run), índice e matriz regerados com `validacao.py indice <modulo> --matriz`, `validacao.py verificar` sem erro — ou N/A
- [ ] Mudou história, cenário, regra, contrato, tela, componente ou fluxo de RF já validado? Saída de `validacao.py impacto` colada abaixo e critérios afetados revalidados (`validacao.py revalidar`) — ou N/A
- [ ] Documentação atualizada (`04-componentes/web-admin-app`, `03-arquitetura/02-por-componente/web-admin-app`), com front matter e `atualizado`
- [ ] Nenhum segredo nem dado real

## Evidências (obrigatória): relatório da auditoria de desenvolvimento

<!-- Portão de código (G0, ADR-0044 e ADR-0081): rode o gate uma vez, antes de abrir o PR. O relatório consolidado substitui capturas, vídeos e
     relatórios de teste avulsos. Só dados sintéticos; nada de token ou e-mail real. -->

```bash
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes <modulo> --executar
node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/comparar-design.cjs <modulo>
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py gate --base origin/main --capacidades <capacidades> --publicar <pasta>
```

| Campo | Valor |
|---|---|
| Módulo(s) | ex.: `01-identidade-e-familia` |
| Capacidades | ex.: `03/execucao-de-treino`; `compartilhado` para design system e base comum |
| SHA testado | |
| Resultado do `gate` | PASSOU / BLOQUEADO (cole os bloqueios e avisos) |
| Relatório | link do relatório publicado, ou a pasta `--publicar` compactada |
| Papel(is) de operador testados | |

- [ ] Recusa verificada para papel sem permissão (aparece no relatório ou no log)

## Como testar

<!-- Ex.: `pnpm local:up --only web-admin-app,servico-identidade-familia`, persona `operador-support`, abrir http://admin.localhost:4000/ -->
