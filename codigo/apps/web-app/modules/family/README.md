---
id: CODIGO-WEB-APP-MODULE-FAMILY
status: rascunho
deriva_de: [03-arquitetura/02-por-componente/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas, 01-requisitos-funcionais/01-identidade-e-familia]
afeta: [web-app]
atualizado: 2026-12-09
---

# `@mfp/web-app-family` — Família

Remote Module Federation do web-app: família, membros, dependentes e convites (`01-requisitos-funcionais/01-identidade-e-familia/capacidades/{gestao-de-familia,cadastro-de-membros,convites}`), contra o `servico-identidade-familia`.

## Rotas

| Rota | Tela (protótipo em `05-design/telas/3-aprovado/identidade-e-familia`) |
|---|---|
| `/family` | Família (lista; a partir de 840 px, lista-detalhe com o perfil à direita) |
| `/family/members/:memberId` | PerfilAdulto, Dependente ou MembroPendente |
| `/family/add` | Adicionar membro; adulto abre "Copiar link" (Compartilhar no web-app) |
| `/family/create` | Criar sua família (sem navegação do app) |
| `/invite/:token` | Aceitar convite (pública; `?accept=1` aceita na volta do login) |

## Camadas

| Camada | Arquivo |
|---|---|
| domain | `src/domain/family.ts` (tipos dos contratos, regras de tela), porta `src/domain/family-gateway.ts` |
| application | `src/application/family-use-cases.ts` (um caso de uso por intenção; nome validado antes de enviar) |
| adapters/outbound | `http-family-gateway.ts` (queries e commands de `codigo/contratos/family`), `fake-family-gateway.ts` (standalone local e testes; ligado só por `src/di/local-adapters.local.ts`, fora do build de produção, ADR-0067) |
| adapters/inbound | `src/adapters/inbound/ui/` (estado de tela sobre TanStack Query em `state.ts`, textos pt-BR em `texts.ts`, telas) |
| di | `src/di/family-dependencies.tsx` |

Depois de cada command, o cache do módulo é invalidado na hora e de novo após ~1 s (projeções com consistência eventual).

## Pendências

- **RF-IDF-CONVITE-006 (compartilhar de novo):** o serviço guarda só o hash do token. O web-app reaproveita o link criado na mesma página; em outra sessão mostra que o link só pode ser copiado onde foi criado. Aguarda decisão do responsável.
- Textos só em pt-BR (`texts.ts`); o catálogo en-US entra com a infraestrutura de i18n do web-app.

Comandos: `pnpm --filter @mfp/web-app-family dev` (standalone em http://localhost:3102/app/), `build`, `test`, `typecheck`. Testes: `tests/rf-idf-*.test.tsx`, um nome `[RF-…] Cn …` por cenário.
