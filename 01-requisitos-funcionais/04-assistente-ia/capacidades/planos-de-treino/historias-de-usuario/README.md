---
id: HU-IA-PLANOS
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia/capacidades/planos-de-treino]
afeta: [api-agente, app-android, app-ios, web-app, servico-saude]
atualizado: 2026-12-09
---

# historias-de-usuario — planos-de-treino

### RF-IA-PLANOS-001 — Sugerir e montar um plano de treino

**Como** membro adulto, **quero** pedir ao assistente um plano de treino a partir dos dias que tenho e do que quero treinar, **para** começar sem montar tudo exercício por exercício.

- Origem: pedido (2026-12-09, revisão r01 do módulo 03, `SAU-P-14`); [sugestão IA-P-13]. Regras: `RN-IA-PLANOS-001` a `-005`. Fluxo: `FL-IA-PLANOS-01`.

```gherkin
Cenário: Pedido com o que falta perguntado
  Dado que "Guilherme" pede "monta um treino de força de 4 dias para mim"
  Quando o assistente não sabe o equipamento disponível
  Então pergunta só o que falta para montar o plano (equipamento e tempo por treino)
  E não pergunta o que já está no perfil ou no histórico

Cenário: Proposta revisável
  Quando o assistente monta a proposta
  Então mostra um cartão com o modelo do plano (por estrutura, "A B C D folga"), cada treino com exercícios, séries, repetições e descanso
  E os exercícios vêm da biblioteca (base ou da família)
  E o cartão diz que é uma sugestão e não substitui orientação de profissional de educação física ou de saúde
  E oferece "Salvar plano", "Ajustar" e "Descartar"

Cenário: Ajustar por conversa
  Quando o usuário pede "troca o supino por flexão e tira a sexta"
  Então o assistente atualiza a proposta e mostra o cartão de novo, sem salvar nada

Cenário: Salvar com confirmação
  Quando o usuário toca em "Salvar plano"
  Então os treinos e o plano são criados com as mesmas regras da interface (RN-SAU-TREINO-001 a -016)
  E o plano ativo anterior fica inativo, guardado

Cenário: Cargas
  Então a proposta não sugere cargas para quem não tem histórico do exercício
  E para quem tem histórico, sugere a carga da última sessão do exercício

Cenário: Dependente
  Dado que "Marina" é responsável por "Theo"
  Quando pede "monta um treino para o Theo"
  Então o assistente monta a proposta para o Theo com as permissões da Marina
  E exibe o aviso de que a sugestão não substitui orientação profissional, como nos objetivos de dependentes (RN-SAU-OBJETIVO-009)

Cenário: Sem permissão
  Dado que "Theo" é dependente com conta vinculada
  Quando pede um plano para a "Marina"
  Então o assistente recusa e explica que só pode montar planos para quem ele pode alterar
```
