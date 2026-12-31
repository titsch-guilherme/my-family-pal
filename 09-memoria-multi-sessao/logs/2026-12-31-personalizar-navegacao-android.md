---
status: ativo
data: 2026-12-31
resumo: "Android: arrasto, TalkBack e rascunho de Personalizar navegação, iniciais e abas em 200%, versões da Alimentação separadas das da Saúde (PR 1091)"
pedido: 98-prompt/2026-12-31-personalizar-navegacao-android.md
---

# 2026-12-31: achados da conferência do PR 1083 e a DIV-2112 no Android

- **Origem:** a conferência em aparelho do PR 1083 aprovou cinco de sete itens. Os outros viraram DIV-2670 a 2674, corrigidas no PR 1091.
- **Personalizar navegação (DIV-2670 a 2672):** a lista era desenhada em dois grupos, e o item recriado ao trocar de lugar perdia o dedo e o foco. Agora cada linha tem chave própria e o grupo é só um título no meio. O rascunho sobrevive a girar o aparelho, e "Restaurar padrão" o desfaz.
- **Letra em 200% (DIV-2673 e 2674):** a inicial cresce só até caber no círculo; a aba vizinha fica à vista por 40 dp.
- **DIV-2112:** as versões das escritas da Alimentação levam o prefixo `nutrition:`, para a Saúde não esperar por uma versão que nunca recebe.
- **Aberto, com esta thread:** o círculo próprio dos filtros de Treinos e de Objetivos (DIV-2673), no próximo PR da Saúde no Android. Mexer nele agora venceria as jornadas do 03.
- **Validação do RF-APP-NAV-010:** Android e web repetidos na nuvem em `b8e0004d3e`. O protótipo mudou em 2026-12-28 (DIV-2510), e o iPhone também precisa ser repetido, num Mac.
- **Não provado:** a fala do TalkBack e o arrasto em aparelho depois do conserto; a espera da DIV-2112 contra dev.
