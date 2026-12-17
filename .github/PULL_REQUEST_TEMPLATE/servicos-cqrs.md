<!-- id: GH-PR-TEMPLATE-SERVICOS-CQRS · status: proposto · deriva_de: ADR-0036, ADR-0033, ADR-0018, ADR-0019, ADR-0020 · atualizado: 2026-12-07 -->

# servicos-cqrs (e `@mfp/service-kit`, contratos)

## Resumo

<!-- O que muda e por quê. Serviço(s) e lado(s) tocados (`command-side`, `query-side`, projetores), kit, contratos. -->

## Origem

- RF:
- RNF (sistema e `02-por-componente/servicos-cqrs`):
- ADR:
- Contratos (`CMD-`, `QRY-`, `EVT-`) e catálogo em `03-arquitetura/01-sistema/03-cqrs-e-eventos`:

## Definition of Done

**Código e arquitetura**
- [ ] `pnpm typecheck`, `pnpm test`, `pnpm build` verdes em cada lado alterado; `ci-servicos` (e `ci-contratos`, se tocou contratos) verde
- [ ] `domain`/`application` sem `fastify`, `@aws-sdk/*`, `pino`; serviço não depende de outro serviço (ADR-0033)
- [ ] Cobertura do domínio >= limiar (RNF-MANUT-005)
- [ ] Integração dos adaptadores DynamoDB (estado + outbox na mesma transação, idempotência, projeção) contra o DynamoDB Local

**Contratos e eventos**
- [ ] Schema publicado em `codigo/contratos/` e catálogo atualizado; mudança retrocompatível ou nova versão (RNF-COMPAT-005, RNF-CQRS-MANUT-001)
- [ ] Erros como códigos estáveis RFC 9457, texto traduzido no cliente (RNF-I18N-006)
- [ ] Evento novo: envelope CloudEvents versionado, sem dado sensível; assinatura (evento → fila, DLQ) declarada para o IaC e para o ambiente local
- [ ] Rota administrativa segue `Admin<Nome>` — ou N/A

**Autorização e dados**
- [ ] Matriz papel × contrato testada (`admin`, `member`, `dependent`, `guardian`, outra família, sem token) (RNF-CQRS-SEG-001, RNF-SEG-008)
- [ ] Idempotência (`Idempotency-Key`) e comando repetido testados (RNF-CQRS-DISP-001)
- [ ] Dados pessoais/saúde: retenção, exclusão e exportação consideradas (RNF-PRIV-005/006/007); logs sem PII (RNF-OBS-003)
- [ ] Datas em UTC ISO 8601; medidas armazenadas em SI (RNF-I18N-007/008) — ou N/A

**Rastreabilidade, documentação e segurança**
- [ ] Registro de validação de cada RF/RNF coberto em `06-qualidade/validacoes/` (critério → teste → execução com SHA → este PR/run), índice e matriz regerados com `validacao.py indice <modulo> --matriz`, `validacao.py verificar` sem erro — ou N/A
- [ ] Mudou história, cenário, regra, contrato, tela, componente ou fluxo de RF já validado? Saída de `validacao.py impacto` colada abaixo e critérios afetados revalidados (`validacao.py revalidar`) — ou N/A
- [ ] Capacidade nova ou alterada: ferramenta do assistente e "uso via assistente" atualizados — ou N/A
- [ ] Documentação atualizada (`04-componentes/servicos-cqrs/<servico>`, `03-arquitetura/02-por-componente/servicos-cqrs`), com front matter e `atualizado`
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
| Perfil do ambiente local | `memoria` / `completo` |

- [ ] Mudança transversal: fluxo ponta a ponta (command → evento → projeção → query) e recusas de autorização, com logs

## Como testar

<!-- Ex.: `pnpm local:up --only servico-identidade-familia,servico-alimentacao`, `pnpm local:seed`, chamadas `curl` com token da persona `admin-a1` em http://localhost:4000/api/... -->
