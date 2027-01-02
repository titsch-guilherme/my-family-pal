---
status: ativo
data: 2027-01-02
resumo: "Página pública com os textos da rodada r07: atalho Como funciona, exemplos do assistente, selo Em breve, perguntas novas e o ano do rodapé"
pedido: 98-prompt/2027-01-02-textos-da-pagina-publica.md
---

# 2027-01-02: textos da página pública (rodada r07)

- **Rodada r07:** 13 itens aprovados pelo Guilherme (cinco requisitos, a capacidade da página inicial, seis telas e o `SiteHeader`). Fecha as `DIV-177` a `DIV-182`, `DIV-2882` e `DIV-2883`.
- **Página, em português e inglês:** atalho "Como funciona", entrada com Google em "Família e convites", quatro pedidos ao assistente com o resultado, cuidado com os dados de saúde, link para os dados de dependentes e oito perguntas. "Onde funciona?" muda com o modo da página.
- **Selo "Em breve" no assistente:** em produção ele ainda responde que está indisponível. O selo é texto fixo e sai no PR que ligar o assistente lá.
- **Ano do rodapé (`DIV-2884`):** estava escrito à mão e ficou em 2026. Agora vem do relógio.
- **Fora daqui, de propósito:** os textos do login por senha (`DIV-2196`) e a frase dos Termos sobre a confirmação (`DIV-2881`). A página é a mesma nos dois ambientes, então esses textos não têm como entrar na main e ficar fora de produção: vão num PR próprio, junto com a chave do login por senha de produção e a versão nova dos Termos e da Política.
- **Jornadas:** ficam para o PR seguinte, porque rodam contra dev e a página nova só chega lá depois do merge. Já escritas: a `06/01` cobre mais oito casos, e a `06/03` prova a versão dos termos no aceite. A `06/01` passou contra dev com a página desta branch no lugar da publicada.
- **Provas:** 200 testes da página e 36 capturas, todas acima de 95% do protótipo.
