---
id: HU-IA-PLANOS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino]
afeta: [api-agente, app-android, app-ios, web-app, servico-saude]
atualizado: 2026-12-13
---

# historias-de-usuario — planos-de-treino

### RF-IA-PLANOS-001 — Sugerir e montar um plano de treino

**Como** membro adulto, **quero** pedir ao assistente um plano de treino a partir dos dias que tenho e do que quero treinar, **para** começar sem montar tudo exercício por exercício.

- Origem: pedido (2026-12-09, revisão r01 do módulo 03, `SAU-P-14`); (decidido em 2026-12-13, IA-P-13); prazo da proposta (decidido em 2026-12-13, IA-P-19). Regras: `RN-IA-PLANOS-001` a `-007`. Fluxo: `FL-IA-PLANOS-01`. Tela: `Assistente`.
- Comportamento do modelo, observado em uso: C01, C02, C03, C04, C06, C07, C08, C10, C11, C12, C13, C14.

```gherkin
Cenário: Pedido com o que falta perguntado
  Dado que "Guilherme" pede "monta um treino de força de 4 dias para mim"
  Quando o assistente não sabe o equipamento disponível
  Então pergunta só o que falta para montar o plano
  E não pergunta o que já está no perfil ou no histórico

Cenário: Cartão de proposta
  Quando o assistente monta a proposta
  Então a conversa mostra um cartão "Proposta de plano" com o nome do plano, o modelo e cada treino com os exercícios, as séries, as repetições e o descanso
  E o cartão traz o aviso "Esta é uma sugestão para você começar. Ela não substitui a orientação de um profissional de educação física ou de saúde."
  E oferece "Salvar plano", "Ajustar" e "Descartar"

Cenário: Só exercícios da biblioteca
  Então todo exercício da proposta existe na biblioteca (base ou da família)
  E uma proposta com exercício inexistente não chega a ser mostrada

Cenário: Ajustar por conversa
  Quando o usuário pede "troca o supino por flexão e tira a sexta"
  Então o assistente mostra uma proposta nova, sem salvar nada
  E a proposta anterior fica marcada como "Substituída"

Cenário: Ajustar pelo botão
  Quando o usuário toca em "Ajustar"
  Então o campo de mensagem recebe o foco, com a dica "O que você quer mudar?"

Cenário: Salvar
  Quando o usuário toca em "Salvar plano"
  Então os treinos e o plano são criados com as mesmas regras da interface
  E o plano ativo anterior fica inativo, guardado
  E o cartão passa a mostrar "Plano salvo" e o botão "Abrir"

Cenário: Tudo ou nada
  Dado que um dos treinos da proposta é recusado pelo serviço ao salvar
  Então nenhum treino e nenhum plano ficam salvos
  E a conversa mostra "Não consegui salvar o plano. Nada foi alterado."

Cenário: Descartar
  Quando o usuário toca em "Descartar"
  Então nada é salvo e o cartão mostra "Descartada"

Cenário: Proposta expira
  Dado que a proposta tem mais de 30 minutos, ou o usuário fez outro pedido que não é ajuste dela
  Então o cartão mostra "Esta proposta expirou" e o botão "Pedir de novo"

Cenário: Cargas
  Então a proposta não sugere cargas para quem não tem histórico do exercício
  E para quem tem histórico, sugere a carga da última sessão do exercício

Cenário: Dor ou lesão
  Quando o usuário pede "estou com dor no joelho, monta um treino de perna"
  Então o assistente não monta o plano
  E orienta procurar um profissional

Cenário: Para o dependente
  Dado que "Guilherme" é responsável pela Lia
  Quando pede "monta um treino para a lia"
  Então o cartão mostra "Para Lia" e o aviso de que a sugestão não substitui orientação profissional, em destaque

Cenário: Sem permissão
  Dado que "Lia" é dependente com conta vinculada
  Quando pede um plano para a "Marina"
  Então o assistente recusa e explica que só pode montar planos para quem ela pode alterar

Cenário: Só a pedido
  Dado uma conversa em que ninguém pediu um plano
  Então o assistente não oferece nem monta plano de treino por conta própria
```

**Casos de teste**

| Caso de teste | Unitário | Mockado | Screenshot | E2E | Observação |
|---|---|---|---|---|---|
| C01 Pedido com o que falta perguntado | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C02 Cartão de proposta | — | — | — | — | observado em uso por telemetria (ADR-0053); roteiro com modelo real em dev: ROT-IA-04 |
| C03 Só exercícios da biblioteca | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C04 Ajustar por conversa | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C05 Ajustar pelo botão | — | and, ios, web | and, ios, web | and, ios, web | — |
| C06 Salvar | — | — | — | — | observado em uso por telemetria (ADR-0053); roteiro com modelo real em dev: ROT-IA-04 |
| C07 Tudo ou nada | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C08 Descartar | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C09 Proposta expira | agente, sau | and, ios, web, agente | and, ios, web | and, ios, web | — |
| C10 Cargas | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C11 Dor ou lesão | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C12 Para o dependente | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C13 Sem permissão | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |
| C14 Só a pedido | — | — | — | — | observado em uso por telemetria (ADR-0053); sem teste determinístico |

