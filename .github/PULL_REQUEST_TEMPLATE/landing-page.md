<!-- id: GH-PR-TEMPLATE-LANDING-PAGE · status: proposto · deriva_de: ADR-0036, ADR-0032, ADR-0023, 02-requisitos-nao-funcionais/02-por-componente/landing-page · atualizado: 2026-12-07 -->

# landing-page

## Resumo

<!-- O que muda e por quê (páginas, `/invite/{token}`, `/.well-known/*`). -->

## Origem

- RF:
- RNF (sistema e `02-por-componente/landing-page`):
- ADR:

## Definition of Done

**Código e build**
- [ ] `pnpm --filter @mfp/landing-page run "/^(typecheck|test|lint|build)$/"` verde localmente (inclui pré-renderização); `ci-landing-page` verde
- [ ] HTML pré-renderizado por rota, metadados e sitemap corretos; `noindex` fora de `prod` (RNF-LANDING-SEO-001)
- [ ] Desempenho e orçamento de JS inicial mantidos (RNF-LANDING-DESEMP-002)

**Convites e links universais (marque N/A se não tocou)**
- [ ] Página `/invite/{token}`: lojas, "Continuar no navegador" e estados de convite indisponível (ADR-0023, RNF-LANDING-COMPAT-001)
- [ ] `/.well-known/assetlinks.json` e `apple-app-site-association` válidos para as variantes do ambiente
- [ ] Nenhum dado do convite além do permitido pela prévia (RNF-SEG-014)

**UI**
- [ ] Acessibilidade: axe sem violações, teclado e foco visível (RNF-USAB-001/009)
- [ ] Dark mode e contraste (RNF-USAB-002/003); responsivo de celular a desktop
- [ ] Textos em en-US e pt-BR (RNF-I18N-001)
- [ ] Banner de consentimento e GA4 só após consentimento (RNF-OBS-009, RNF-PRIV-014) — ou N/A

**Rastreabilidade, documentação e segurança**
- [ ] Registro de validação de cada RF/RNF coberto em `06-qualidade/validacoes/` (critério → teste → execução com SHA → este PR/run), índice e matriz regerados com `validacao.py indice <modulo> --matriz`, `validacao.py verificar` sem erro — ou N/A
- [ ] Mudou história, cenário, regra, contrato, tela, componente ou fluxo de RF já validado? Saída de `validacao.py impacto` colada abaixo e critérios afetados revalidados (`validacao.py revalidar`) — ou N/A
- [ ] Documentação atualizada (`04-componentes/landing-page`, `03-arquitetura/02-por-componente/landing-page`), com front matter e `atualizado`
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
| Navegadores | |

## Como testar

<!-- Ex.: `pnpm --filter @mfp/landing-page dev` ou `pnpm local:up --only landing-page,servico-identidade-familia`, abrir http://localhost:4000/invite/<token-do-seed> -->
