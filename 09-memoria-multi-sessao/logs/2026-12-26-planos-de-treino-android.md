---
status: ativo
data: 2026-12-26
resumo: "Android ganha Planos de treino, Novo treino pelo nome, Tirar do plano e a tela sem plano ativo"
pedido: 98-prompt/2026-12-26-002-fechar-a-saude-no-android.md
atualizado: 2026-12-26
---
# 2026-12-26: Planos de treino no Android

- Tela "Planos de treino" (RF-SAU-TREINO-018): plano ativo, planos guardados da família e treinos livres; arquivar, escolher, copiar o de outra pessoa e excluir.
- "Novo treino" pede o nome antes dos exercícios e entra no plano, num dia da semana ou como treino livre (RF-SAU-TREINO-003 C05 a C09); "Criar plano de treino" aproveita os treinos que já existem (RF-SAU-TREINO-010 C09).
- "Tirar do plano" mantém o treino como livre (RF-SAU-TREINO-017).
- Sem plano ativo, Treinos mostra só a visão geral: o seletor "Visão geral / Detalhe do dia" volta quando a pessoa abre um treino livre.
- O protótipo diz "Seu ·" e "Da Marina ·" na folha de um plano guardado; o app diz "Você ·" e "Marina ·", como o web, porque o catálogo não tem os outros textos.
- O cabeçalho da tela de planos abre a busca de exercícios, como no protótipo; o web ainda não tem esse botão.
- Jornada E2E escrita: `33-planos-de-treino`. As jornadas `03`, `04`, `06` e `07` seguem a folha nova de "Novo treino" e precisam rodar de novo.
- Os textos já estavam aprovados; entrou só o destino do Android (DIV-2091).
