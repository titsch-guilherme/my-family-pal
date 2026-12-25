---
status: ativo
resumo: No web, o selo de alérgeno mais largo que o cartão quebra a linha em vez de sair dele (DIV-2040)
---
# 2026-12-25: Selo de alérgeno dentro do cartão no web

- Pedido: o texto dos alérgenos saía do cartão na lista de Receitas.
- **Causa:** o Badge do design system não quebra linha, e "Contém cereais com glúten (centeio, cevada, aveia contaminada)" é mais largo que o cartão.
- **Correção:** os selos dentro de `.mfp-nutri-chips` quebram a linha. Vale para Receitas (da família e do app), detalhe do alimento e Dieta e alergias. Selos curtos não mudam.
- **Android e iPhone, só leitura do código:** o Android já quebra (`FlowRow` e `Text` sem limite de linhas). No iPhone, a lista de Receitas põe os selos num `HStack` que não passa para a linha de baixo: com vários alérgenos eles se espremem lado a lado. O detalhe do alimento usa `MfpCluster`. Conferir no simulador, na thread do iPhone.
- **Fica para a próxima rodada do design system:** o README do Badge dizer o que fazer com o selo mais largo que o contêiner.
