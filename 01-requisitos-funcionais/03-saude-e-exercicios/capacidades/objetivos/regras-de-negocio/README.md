---
id: RN-SAU-OBJETIVO
status: rascunho
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/capacidades/objetivos]
afeta: [app-android, app-ios, web-app, api-agente, servico-saude]
atualizado: 2026-12-27
---

# regras-de-negocio — objetivos

Dado de saúde (e de dependente): `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`.

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-SAU-OBJETIVO-001 | Um **objetivo** pertence a **um membro** e tem: tipo, título (1 a 80 caracteres; padrão gerado, ex.: "Chegar a 78 kg", editável), valor inicial, valor-alvo, unidade, prazo (opcional, data futura na criação) e estado. Pode haver vários objetivos ativos ao mesmo tempo. | pedido (iteração 1); protótipo | RF-SAU-OBJETIVO-001, -002 |
| RN-SAU-OBJETIVO-002 | **Tipos** (decidido em 2026-12-09, SAU-P-06): **peso corporal** (unidade kg); **medida corporal** (uma medida do catálogo [`ART-MEDIDAS`](../../../../_artefatos/catalogo-de-medidas/README.md): gordura corporal em %, circunferências em cm ou dobras cutâneas em mm; revisto em 2026-12-10, revisão r02); **outro/desempenho** (nome e unidade livres, ex.: "Corrida 5 km" em min; "Nadar 1.500 m contínuos" em min, alvo 30; "Nadar contínuo" em m, alvo 2.000). Valores armazenados em unidades internacionais (kg, cm); a exibição e a entrada seguem a unidade configurada no app (PQ-147). Tipo, nome da medida e unidade não mudam depois de criado. Valores positivos, até duas casas decimais. | protótipo; (decidido em 2026-12-09, SAU-P-06); (decidido em 2026-12-07, PQ-147) | RF-SAU-OBJETIVO-002, -004 |
| RN-SAU-OBJETIVO-003 | O **valor inicial** é obrigatório e vira o primeiro registro de progresso (data de criação); quando já há outro objetivo ativo da mesma medida, vale a `RN-SAU-PROGRESSO-008`. O **valor atual** é o registro mais recente (`RN-SAU-PROGRESSO-003`). O alvo deve ser diferente do valor inicial; a **direção** (reduzir ou aumentar) é deduzida da comparação entre alvo e valor inicial. | protótipo | RF-SAU-OBJETIVO-002, -003 |
| RN-SAU-OBJETIVO-004 | **% concluído** = (inicial − atual) ÷ (inicial − alvo), limitado a 0% e 100%, arredondado para inteiro. "Faltam" = |atual − alvo|, ou 0 se o alvo foi atingido ou ultrapassado. O alvo é atingido quando o valor atual alcança ou passa o alvo na direção do objetivo. Exemplo: 86 → 78, atual 82,4 = 45%, faltam 4,4. | protótipo (o exemplo "Corrida 5 km" do protótipo mostra 50%, a fórmula dá 56%: valor ilustrativo) | RF-SAU-OBJETIVO-003 |
| RN-SAU-OBJETIVO-005 | **Estados:** Ativo, Concluído, Arquivado (tabela abaixo). Ao atingir o alvo, o app **avisa e oferece** concluir; não muda sozinho. | (decidido em 2026-12-09, SAU-P-10) | RF-SAU-OBJETIVO-005 |
| RN-SAU-OBJETIVO-006 | Editar o alvo, o prazo ou o título recalcula o andamento e não altera o histórico. Editar o valor inicial não é permitido (corrija editando o primeiro registro: `RF-SAU-PROGRESSO-003`). | derivado | RF-SAU-OBJETIVO-004 |
| RN-SAU-OBJETIVO-007 | **Excluir** apaga o objetivo e todos os seus registros de progresso, de forma irreversível. A tela informa quantos registros serão apagados e oferece "Arquivar" e "Cancelar", que fecha sem mudar nada (decidido em 2027-01-01, SAU-P-52). Confirmação **simples** se só houver o registro inicial; **reforçada** se houver outros registros. | (decidido em 2026-12-09, SAU-P-12); `RN-IA-LIMITES-005` | RF-SAU-OBJETIVO-006 |
| RN-SAU-OBJETIVO-008 | **Quem vê e altera:** o próprio membro adulto; o responsável, no caso de dependente (autonomia total). Dependente com conta vinculada vê, cria e edita os próprios objetivos e registra progresso (revisto em 2026-12-08, revisão r01). Todo adulto vê e altera objetivos, progresso e medidas de outro adulto, sem delegação (`RN-SAU-TREINO-008`). A escolha de pessoa ("De quem são os dados") só aparece em Objetivos e em Medidas quando há mais de uma pessoa a escolher, como em Treinos (SAU-P-41). | pedido (iteração 3); (decidido em 2026-12-07, PQ-028 e PQ-144) | todos |
| RN-SAU-OBJETIVO-009 | Em objetivos de dependentes, a primeira criação e a edição exibem o aviso de que o app não substitui orientação de profissional de saúde. Sem outras restrições técnicas. | (decidido em 2026-12-09, SAU-P-11) | RF-SAU-OBJETIVO-007 |
| RN-SAU-OBJETIVO-010 | **Passos de "Novo objetivo":** "Voltar", na tela ou no gesto do aparelho, recua um passo e guarda o que já foi preenchido; só no primeiro passo sai do formulário. Dos valores de um objetivo de peso, volta direto ao tipo, porque não há medida a escolher (decidido em 2026-12-31, SAU-P-45). Partida e alvo digitados ficam enquanto a medida é a mesma; ao trocar a medida, são apagados. No desempenho, a medida é o nome com a unidade, sem contar maiúsculas nem espaços nas pontas: corrigir "Correr" para "Correr na rua" apaga os dois valores (decidido em 2026-12-31, SAU-P-46). | derivado (DIV-2418, DIV-2415) | RF-SAU-OBJETIVO-002 |
| RN-SAU-OBJETIVO-011 | **Avisos das ações:** depois de concluir, arquivar, reativar ou excluir, o app mostra "Objetivo concluído.", "Objetivo arquivado.", "Objetivo reativado." ou "Objetivo excluído." (en-US: "Goal completed.", "Goal archived.", "Goal reactivated.", "Goal deleted."), como já faz ao editar (SAU-P-42) (decidido em 2026-12-31, SAU-P-51). | derivado (DIV-2187) | RF-SAU-OBJETIVO-005, -006 |
| RN-SAU-OBJETIVO-012 | **Sair de "Editar objetivo":** com o nome, o alvo ou o prazo mudado e não salvo, "Voltar", na tela ou no gesto do aparelho, pergunta "Descartar o que você mudou?", com "Continuar editando" e "Descartar" (os textos da `RN-APP-TELA-006`). Sem nada mudado, sai direto (decidido em 2027-01-01, SAU-P-58). | derivado | RF-SAU-OBJETIVO-004 |

## Estados

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| Ativo | Em acompanhamento | Concluído | Dono conclui (após aviso de alvo atingido ou quando quiser) |
| Ativo | | Arquivado | Dono arquiva |
| Concluído | Alvo atingido e encerrado | Ativo | Dono reativa |
| Arquivado | Fora da lista principal; histórico preservado | Ativo | Dono reativa |
| qualquer | | (excluído) | Exclusão (`RN-SAU-OBJETIVO-007`) |

```mermaid
stateDiagram-v2
  [*] --> Ativo: criar
  Ativo --> Concluido: concluir
  Ativo --> Arquivado: arquivar
  Concluido --> Ativo: reativar
  Arquivado --> Ativo: reativar
```

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Alvo igual ao inicial | "O alvo precisa ser diferente do valor atual." |
| Alvo atingido | "Você chegou a {alvo}!" e "Quer concluir o objetivo?" |
| Excluir com histórico | "Os {n} registros deste objetivo também serão apagados e não dá para desfazer. Quer arquivar?" |
| Objetivo de dependente | "O My Family Pal não substitui orientação de médico ou nutricionista." |
