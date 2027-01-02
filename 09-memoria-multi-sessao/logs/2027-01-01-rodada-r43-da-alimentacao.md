---
status: ativo
data: 2027-01-01
resumo: "Rodada r43 do módulo 02, aprovada pelo Guilherme: pergunta de restrição desenhada na busca do cardápio (DIV-2700), textos do limite da semana (ALI-P-84) e registro do planejado que termina sozinho (ALI-P-87)"
pedido: 98-prompt/2027-01-01-rodada-r43-da-alimentacao.md
---

# 2027-01-01: rodada r43 da Alimentação

- **Protótipos (DIV-2700):** `trocarNaoLida` e `trocarSemLista` saem do Cardápio; `cardapioNaoLida` e `cardapioSemLista` entram em AdicionarAlimento, com os textos já aprovados. O ovo passa de "un" para "unidade".
- **ALI-P-84 (PQ-2700):** dois textos para a semana que passa do limite (`RN-ALI-CARDAPIO-026`, `RF-ALI-CARDAPIO-021` C14 e C15). Entram no catálogo de textos só depois da aprovação.
- **ALI-P-87 (PQ-2701):** "Registrar tudo" de "Comi o planejado" segue a `RN-ALI-DIARIO-024` (`RF-ALI-DIARIO-021` C05). Sem texto novo.
- **Aprovada inteira pelo Guilherme** em 2027-01-01, 14:52 UTC (cartão "Aprovar tudo") e 14:55 UTC ("R43 aprovado").
- **Web:** os dois textos (`week-full`, `menu-too-large`) em `error-text.ts` do cardápio; "Registrar tudo" termina sozinho, e "Comi o planejado" da mesma refeição fica desativado enquanto o registro está a caminho, para não entrar em dobro. foods 433 e menu 251 testes, nenhum falhou.
- **DIV-2802 no cardápio** (a DIV está no PR da thread "Limpar os dados ao trocar de família"): "Hoje" carregava para sempre quando a primeira leitura da família falhava, e "Hoje" e "Ajustar refeição" mostravam o erro sem "Tentar de novo". Corrigido, com quatro casos em `rf-app-dados-001.test.tsx`. No domingo, se só o cardápio da semana seguinte falha, a parte de amanhã em "Hoje" mostra o aviso de erro que já existia, com "Tentar de novo", e hoje continua na tela. O Android (`MenuViewModels.kt`) e o iPhone (`MenuModels.swift`) têm esse caso do domingo: descartam a falha e mostram amanhã vazio. Semana, passo a passo e lista de compras já ofereciam a nova tentativa.
- **DIV-2703**, da revisão do PR 1210: o alimento registrado de novo não volta mais a "Escolhidos" quando o primeiro registro falha.
- O serviço não muda: já responde com os dois códigos.

## O que falta

- O PR entra depois do 1169 (Android) e do 1158 (iPhone), por pedido do coordenador: muda protótipos e regras citados pelos registros deles. Depois da junção: roteiro de captura, capturas do web, registros de validação e recarimbo do catálogo de textos (DEC-054).
- Android e iPhone: textos, C05 e capturas da busca.
- PR 1214 aberto depois do 1169, 1158 e 1177. Na revisão: "Hoje" fica na tela quando a releitura da família ou do cardápio falha (`TodayPage`), e a `DEC-2705` registra os dois comportamentos que a r43 não desenhou, a revisar pelo Guilherme.
- PR 1214 na main em 9387e291cd. Com o deploy de dev de `60c3fc84e6`, passaram as jornadas web 00/01 e 02/03, 06, 18, 22, 28 e 30 (20:05 a 20:10 UTC). Falta a parte do Android e do iPhone.
- `DEC-2705` confirmada pelo Guilherme em 2027-01-02 (03:43 UTC, chat do projeto). Não perguntar de novo.
