---
status: ativo
resumo: "Cópia aberta do Open Food Facts (RF-IDF-SOBRE-005, r35 do 01): arquivo público no servico-alimentacao e link nos três apps (DEC-1714), antes de ligar os produtos de marca em prod"
---
# 2026-12-25: Levar os produtos de marca a prod

- Pedido: [98-prompt/2026-12-25-013](../../98-prompt/2026-12-25-013-levar-os-produtos-de-marca-a-prod.md). Este PR substitui o 721, que trazia só os requisitos da r35.
- **Aprovações do Guilherme (cartões, 18:53 UTC):** os 6 itens da r35, com a `IDF-P-39` aceita como sugerida, e `prod` sem esperar o iPhone (mudança na `DEC-1712`).
- **DEC-1714 (a revisar):** o arquivo de itens da carga é a própria cópia aberta, entregue por uma rota pública do servico-alimentacao que redireciona para um endereço assinado. A organização na AWS proíbe bucket público.
- **Ordem até `prod`:** este PR; `publicar-carga` com uma versão nova (a atual não tem a cópia aberta); PR com o manifesto novo e `brandedFoods` em `envs/prod.ts`; deploy de `dev` e conferência do download; `deploy-prod` com o "sim" do Guilherme.
- **Não rodar `deploy-prod` entre este PR e o do manifesto:** o link do app apontaria para um arquivo que ainda não está no ar (`RN-IDF-SOBRE-009` e).
- **Jornadas web do 01:** as 5 passam no Chrome completo, com o web desta branch contra a API de `dev`. No headless-shell da nuvem, a aba cai ao abrir o Assistente (jornada 04, passo que este PR não muda). A jornada 05 falhou uma vez ao criar objetivo e passou na repetição.
- A captura web `familia-carregando` (`RF-IDF-SOBRE-001`) não sai mais: o roteiro clica em "Saúde" e depois em "Família", e o clique estoura o tempo. É anterior a este PR.
- Falta provar na AWS que a API aceita o limite de 0,1 chamada por segundo na rota: só o deploy de `dev` mostra.

## Segundo PR: ligar em `prod`

- O PR 777 entrou na `main` em a45dc5418. No `deploy-dev` 51845987783 a rota do download respondeu, e a API aceitou o limite de 0,1 chamada por segundo: em 12 chamadas seguidas, da quinta em diante veio 429.
- Carga `2026-12-25.2` publicada com o ok do Guilherme em `platform` (run 51846012944, 23:00 UTC): 722.090 produtos, com a cópia aberta. O manifesto e o relatório vêm do log dessa execução.
- **DEC-1715 (a revisar, decisão do coordenador):** alarme de mais de 100 GB baixados num dia, só com e-mail. Ele só existe depois do `deploy-platform` com `target: shared`, e o e-mail precisa ter a inscrição no tópico confirmada.
- Falta conferir em `dev`, depois do merge: o download (302 e a licença na primeira linha), a carga nova, e as jornadas web 01/04 e 02/19.

## Terceiro PR: os alarmes não podiam publicar no tópico

- Achado da revisão do PR 790: o `enforceSSL` do tópico escreve uma política que troca a padrão, e a nova só tinha `Deny`. O CloudWatch ficava sem permissão de publicar em `mfp-dev-alarms` e `mfp-prod-alarms`, sem erro na pilha.
- Na caixa do Guilherme não há nenhum e-mail com assunto de alarme do CloudWatch. Os avisos que chegam têm o assunto padrão do SNS, o do tópico de segurança, que recebe do EventBridge e tem permissão própria.
- Correção: `allowAlarmsToPublish` em `lib/observability/alarms.ts`, usado pelo tópico do ambiente e pelo da `mfp-shared`, com teste para `dev` e `prod`. O tópico de bounces do SES já recebia a permissão do CDK.
- Em `dev` o tópico não tem e-mail inscrito (`MFP_ALARM_EMAIL_DEV` vazio), então a chegada de um alarme só se prova em `prod`.
