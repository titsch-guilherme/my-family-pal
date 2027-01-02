---
status: ativo
data: 2027-01-02
resumo: "O que diz que foi feito é conferido antes de a pessoa ler, e a resposta só de raciocínio é escrita de novo (DIV-2834, 2837, 2838, 2872, 2875 a 2878)"
pedido: 98-prompt/2027-01-02-resposta-conferida-antes-de-aparecer.md
---

# 2027-01-02: resposta conferida antes de aparecer

- **Medida (`b1bef53c52`, modelo real):** nada gravado em dobro e nenhum identificador na resposta. Sobraram o "registrei" falso quando o celular falhou (3 de 6), a confirmação de apagar por texto (2 de 20), o raciocínio em inglês (3) e o aviso de erro depois de resposta boa (3).
- **Causa comum:** o texto aparecia primeiro, e o serviço conferia depois. Agora a conferência vem antes, e só para quem afirma uma mudança. As outras respostas não esperam nada a mais.
- **Tempo até o primeiro texto (p95 de 3,5 para 7,6 s):** desde o PR 1271, o texto de antes de uma ferramenta não aparece. Um pedido que consulta e depois responde só tem texto no fim, com o indicador de atividade na tela. A frase de uma proposta voltou a aparecer antes de o plano ficar pronto (DIV-2878). O resto é o tempo das consultas e do modelo.
- **Não testado:** o modelo de verdade, que só responde em `dev`, depois do deploy. Repetir os itens 03, 19, 21, 23, 24, 27, 28 e 30 do roteiro.
- **Ferramenta que falhou ao apagar (03c e 03e):** foi `ask_to_choose`, com argumentos fora do contrato, visto depois no registro de `dev`. O PR 1288 já cobre o caso. Um PR seguinte não deixa esses botões gastarem a correção do pedido e registra qual regra foi quebrada.
