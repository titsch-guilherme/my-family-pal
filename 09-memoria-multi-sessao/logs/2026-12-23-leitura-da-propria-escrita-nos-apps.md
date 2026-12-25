---
id: MEM-LOG-2026-12-23-LEITURA-PROPRIA-ESCRITA
iteracao: leitura-da-propria-escrita-nos-apps
status: ativo
data: 2026-12-23
executado_por: Claude (MacBook Air)
pedido: 98-prompt/2026-12-23-001-leitura-da-propria-escrita-nos-apps.md
atualizado: 2026-12-24
resumo: "Leitura da própria escrita no Android e no iPhone (DIV-373, 540, 552 e 1180)"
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
| DIV-1183 | Android: o aviso "Convite pronto" saía no formulário, sem o nome, e segurava a volta por 4 s. iPhone: sumia sem ser visto quando a tela saía da frente. Corrigido nos dois |
| DIV-1184 | Registrada e aberta: no iPhone 18 Pro com a tela deitada, o campo em foco fica 10 pt atrás do botão; no Pro Max, não |

## Decisões

Nenhuma nova. A faixa DEC-1180 a 1184 ficou sem uso; usadas DIV-1180 a 1184.

## Observações para a próxima sessão

- A revisão do PR 485 pediu o portão com `--rfs RF-APP-DADOS-006`: entraram os testes do C05 e a captura `dados-voltou-da-criacao` nas duas plataformas, e foi ela que mostrou a DIV-1183.
- Mexer no aviso de Família (`ToastOverlay`, `FamilyUi.kt`) traz também o `RF-APP-DADOS-004` para o portão.
- Rode o portão antes de devolver o simulador: mudança em `codigo/apps/app-ios` envelhece as suítes dos outros módulos que o PR toca.
- Testes de teclado do iPhone: `scripts/teclado-ios.sh`, `AutomaticMinimizationEnabled=false` em `com.apple.keyboard.preferences` e reinício do simulador. Sem isso o teclado de software não aparece.
- Os testes do ADR-0078 citam `RNF-CQRS-CONS-001`, não `RF-APP-DADOS-006`: a citação do RF traria as capturas do módulo 00 para o portão sem mudança de tela.
- No Android as versões são do `ReadYourWrites` do Hilt; no iPhone, do `APIClient` (`written`). Um módulo novo deve usar os mesmos.
- As consultas de saúde e de alimentação de cada módulo seguem com o recuo próprio. Aqui só a leitura dos membros da família passou a esperar a versão.

## Próximos passos

- DIV-1181 com o próximo PR do módulo 03 no Android; a troca pronta está no commit `9a063c8bc`.
- Nova tentativa das leituras recusadas com 429 no Android e no iPhone, como a web ganhou no PR 463: PR próprio, logo depois do PR 485.
