<!-- id: GH-PR-TEMPLATE-WEB-APP · status: proposto · deriva_de: ADR-0036, ADR-0032, ADR-0028, RNF-COMPAT-008 · atualizado: 2026-12-07 -->

# web-app

## Resumo

<!-- O que muda e por quê. Pacotes tocados: shell, remotes (`modules/<id>`), pacotes `@mfp/web-*`/`@mfp/ui`. -->

## Origem

- RF:
- RNF (sistema e `02-por-componente/web-app`):
- ADR:
- Tela/fluxo aprovado (`05-design/telas/3-aprovado/...` ou `05-design/fluxos/3-aprovado/...`):

## Definition of Done

**Código e arquitetura**
- [ ] `pnpm --filter "./apps/web-app/**" run "/^(typecheck|test|lint|build)$/"` verde localmente; `ci-web-app` verde
- [ ] Regras R1–R7 (remote não importa outro remote; `domain`/`application` sem React nem `fetch`; shell não importa remotes estaticamente)
- [ ] Contrato do remote (`assertFeatureModule`) preservado; mudança só aditiva ou novo exposto em paralelo (ADR-0032); shell novo funciona com os remotes atuais e vice-versa (RNF-COMPAT-008)
- [ ] Remote novo: registrado no catálogo de `09-modulos-e-camadas`, com porta de dev em `tooling/web-app.mjs` e entrada no `config.json`
- [ ] Dependência nova com versão exata no lockfile único; compartilhados singleton coerentes
- [ ] Orçamento de bundle respeitado (rota inicial <= 200 KB gzip, RNF-WEB-DESEMP-002)

**UI**
- [ ] Acessibilidade: axe sem violações, teclado e foco visível, leitor de tela nas telas alteradas (RNF-USAB-001/009, RNF-WEB-USAB-001)
- [ ] Dark mode e contraste (RNF-USAB-002/003)
- [ ] Responsivo de celular a desktop, layout por classe de janela (RNF-USAB-007, ADR-0028)
- [ ] Textos em en-US e pt-BR, sem texto fixo; datas, números e unidades pelo locale e pela preferência de unidade (RNF-I18N-001/003/008)
- [ ] Analytics (GA4) só com consentimento e sem dados de saúde/PII nos eventos (RNF-OBS-009, RNF-PRIV-014) — ou N/A

**Rastreabilidade, documentação e segurança**
- [ ] Registro de validação de cada RF/RNF coberto em `06-qualidade/validacoes/` (critério → teste → execução com SHA → este PR/run), índice e matriz regerados com `validacao.py indice <modulo> --matriz`, `validacao.py verificar` sem erro — ou N/A
- [ ] Mudou história, cenário, regra, contrato, tela, componente ou fluxo de RF já validado? Saída de `validacao.py impacto` colada abaixo e critérios afetados revalidados (`validacao.py revalidar`) — ou N/A
- [ ] Capacidade nova ou alterada tem "uso via assistente" preenchido — ou N/A
- [ ] Documentação atualizada (`04-componentes/web-app`, `03-arquitetura/02-por-componente/web-app`), com front matter e `atualizado`
- [ ] Nenhum segredo nem dado real; `config.json` de outro ambiente não versionado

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
| Navegadores | ex.: Chromium, Firefox, WebKit |

- [ ] Mudança transversal: serviços e remotes que subiram no ambiente local e o fluxo verificado

## Como testar

<!-- Ex.: `pnpm local:up --only web-app,servico-identidade-familia`, persona `admin-a1`, abrir http://localhost:4000/app/... -->
