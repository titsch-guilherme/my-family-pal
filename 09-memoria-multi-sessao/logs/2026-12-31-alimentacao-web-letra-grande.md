---
status: ativo
data: 2026-12-31
resumo: "Letra em 200% no web: resumo do Diário, linhas de lista e barras de navegação (DIV-2586); girar o celular não perde nada"
pedido: 98-prompt/2026-12-31-alimentacao-web-letra-grande.md
---

# 2026-12-31: Alimentação no web com letra em 200% e ao girar o celular

- Medido no navegador, com todo texto em dobro (390 e 360 px) e com 320 px em letra normal, que é o zoom de 200%.
- Girar o celular: 14 telas e folhas com valor digitado, em pé, deitado e de volta. Nada se perdeu.
- As larguras das regras estão em `em` do próprio componente (consulta de contêiner): quem decide é a letra, não o aparelho.
- O Chromium guarda a resposta de uma consulta em `em` até o contêiner mudar de tamanho. Só aparece em teste, quando a letra muda com a página aberta: mudar a largura em 1 px resolve.
- O README do ListItem pede título em até 2 linhas. No web ele quebra em quantas precisar, para não cortar o nome.
- Jornada web do 03 `15-treino-salvo-e-libras`, que não tinha resultado contra dev: passou em 2026-12-31, às 09:15 UTC, 1 de 1 em 57 s, da nuvem, com a entrega `850f62a65e` em dev. Ela registra 135 lb, mas não corrige a série no resumo: a DIV-520 segue coberta só pelo teste de tela.
- Revisão do PR 1077: o primeiro limite (17em) pegava linhas estreitas em letra normal, na receita a 360 px e na landing. A menor linha do app em letra normal tem 248 px (lista do Sobre, no tablet), e o limite passou a 15em. No zoom de 200% (página de 320 px), só o nome quebra, por largura da página. A landing fica fora da regra: as linhas dela são amostras em cartões estreitos.
- A checagem "Desistir de arrastar" (RF-APP-TELA-002 C02) falhava às vezes, já antes deste PR: media a folha antes do fim da animação de abertura (437 px contra 436, 1 vez em 25). A folha está certa; a checagem agora espera a animação acabar.
