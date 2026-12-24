---
id: MEM-LOG-2026-12-23-LEITURA-PROPRIA-ESCRITA
iteracao: leitura-da-propria-escrita-nos-apps
status: ativo
data: 2026-12-23
executado_por: Claude (MacBook Air)
pedido: 98-prompt/2026-12-23-001-leitura-da-propria-escrita-nos-apps.md
atualizado: 2026-12-23
---

# Leitura da própria escrita no Android e no iPhone

## Pedido

Levar aos apps nativos as correções da leitura depois de um comando (ADR-0078) que a web já tinha, e fechar as divergências vizinhas. Prompt em [`98-prompt`](../../98-prompt/2026-12-23-001-leitura-da-propria-escrita-nos-apps.md).

## O que foi feito

| Item | Mudança |
|---|---|
| DIV-552 | `ReadYourWrites` das duas plataformas pede sempre a versão mais nova e relê a resposta que ficou velha no caminho |
| DIV-373 | Início, Objetivos e Medidas, Treinos, Alimentos e Diário, Cardápio e Receitas mandam `minVersion` ao ler os membros da família |
| DIV-540 | Link de convite com token fora de 22 a 128 caracteres mostra o convite indisponível, sem chamar a API |
| DIV-1180 | iPhone: sai na hora depois de excluir a conta, sem reler a família |
| DIV-1181 | Registrada e aberta: no Android mock, Objetivos e Medidas usam ids de membro diferentes dos de Treinos |

## Decisões

Nenhuma nova. A faixa DEC-1180 a 1184 ficou sem uso; usadas DIV-1180 a 1182, livres DIV-1183 e 1184.

## Observações para a próxima sessão

- Os testes do ADR-0078 citam `RNF-CQRS-CONS-001`, não `RF-APP-DADOS-006`: a citação do RF traria as capturas do módulo 00 para o portão sem mudança de tela.
- No Android as versões são do `ReadYourWrites` do Hilt; no iPhone, do `APIClient` (`written`). Um módulo novo deve usar os mesmos.
- As consultas de saúde e de alimentação de cada módulo seguem com o recuo próprio. Aqui só a leitura dos membros da família passou a esperar a versão.

## Próximos passos

- DIV-1181 com o próximo PR do módulo 03 no Android; a troca pronta está no commit `9a063c8bc`.
- Nova tentativa das leituras recusadas com 429 no Android e no iPhone, como a web ganhou no PR 463: PR próprio, logo depois do PR 485.
