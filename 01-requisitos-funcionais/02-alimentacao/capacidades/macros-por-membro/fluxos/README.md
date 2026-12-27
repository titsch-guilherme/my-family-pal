---
id: FL-ALI-MACRO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
---

# fluxos — macros-por-membro

Dado sensível: `02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`. A tela de metas ainda não foi desenhada.

### FL-ALI-MACRO-01 — Definir ou alterar a própria meta

- Ator principal: membro adulto.
- Requisitos: RF-ALI-MACRO-001, -003, -004.
- Pré-condições: usuário no próprio perfil, ou na área de metas da Alimentação.

**Caminho feliz**
1. Abre "Metas diárias de macros".
2. O app mostra a meta atual (ou "Sem meta definida").
3. Informa proteína, carboidrato e gordura (ao menos um).
4. O app mostra as calorias derivadas se os três foram informados, e o aviso de que não substitui profissional de saúde.
5. Toca em "Salvar"; a meta vale a partir de agora.

**Caminhos alternativos**
- A1 — no passo 2, abre "Histórico": vê as versões anteriores (RF-ALI-MACRO-008).
- A2 — no passo 3, escolhe "Remover meta": confirmação simples; o membro sai dos cálculos (RF-ALI-MACRO-005).

**Erros**
- E1 — no passo 5, valor inválido (`RN-ALI-MACRO-002`): campo destacado; nada é salvo.
- E2 — no passo 5, falha de rede: valores preservados.

**Pós-condições**
- Nova versão da meta registrada; cardápio em rascunho avisa que a cobertura foi recalculada.

### FL-ALI-MACRO-02 — Responsável define a meta de um dependente

- Ator principal: responsável.
- Requisitos: RF-ALI-MACRO-002.
- Pré-condições: o usuário é adulto da família (qualquer adulto é responsável, decidido em 2026-12-12, revisão r01 do 02); existe o perfil do dependente.

**Caminho feliz**
1. No perfil do dependente (`05-design/telas/3-aprovado/identidade-e-familia/Dependente/Dependente.dc.html`), toca em "Metas diárias de macros".
2. O app abre a tela de metas **do dependente** (identificado no topo).
3. O responsável informa os valores e salva, como em `FL-ALI-MACRO-01`.

**Erros**
- E1 — o usuário é dependente: a ação não é oferecida; se a chamada chegar ao serviço, é recusada (`RN-IDF-MEMBRO-013`).

### FL-ALI-MACRO-03 — Adulto edita a meta de outro adulto (sem delegação)

- Ator principal: membro adulto.
- Requisitos: RF-ALI-MACRO-006. (decidido em 2026-12-07, PQ-028 e PQ-144)

**Caminho feliz**
1. O adulto abre o perfil (ou a tela de metas) de outro adulto da família.
2. Informa os valores e salva, como em `FL-ALI-MACRO-01`.
3. A meta é atualizada e a versão registra o autor.

Não há etapa de consentimento nem revogação.


### FL-ALI-MACRO-04 — Definir a meta por calorias e distribuição

- Ator principal: membro adulto (ou responsável, para o dependente).
- Requisitos: RF-ALI-MACRO-009, -011. (decidido em 2026-12-12, ALI-P-23)

**Caminho feliz**
1. Na tela de metas, escolhe o modo "Calorias e %".
2. Informa as calorias por dia.
3. Ajusta carboidrato, proteína e gordura com os controles de − e + (passo de 1%) ou arrastando; cada linha mostra gramas e %; um anel mostra a soma.
4. Com a soma em 100%, toca em "Salvar".

**Alternativos**
- A1 — "Restaurar a distribuição do objetivo" volta os % ao padrão do objetivo (`RN-ALI-MACRO-012`).

### FL-ALI-MACRO-05 — Calcular uma meta sugerida

- Ator principal: membro adulto, para si ou para outro adulto.
- Requisitos: RF-ALI-MACRO-010, -012. (decidido em 2026-12-12, ALI-P-24)
- Pré-condições: o membro-alvo é adulto.

**Caminho feliz**
1. Na tela de metas, toca em "Calcular meta".
2. Escolhe o objetivo: "Perder peso", "Manter peso" ou "Ganhar peso" (já marcado se há objetivo de peso ativo no módulo Saúde).
3. Confirma o peso atual (último registro) ou informa um novo.
4. Informa o peso alvo (perder ou ganhar).
5. Escolhe o ritmo por semana: 0,5%, 0,75% ou 1% do peso atual, cada um também em kg, com 0,5% em destaque (perder ou ganhar; decidido em 2026-12-12, ALI-P-15).
6. Escolhe o nível de atividade.
7. Escolhe de onde vem o gasto em repouso: "Calcular pelo perfil" ou "Informar meu gasto em repouso". Calculando, se faltar altura, sexo ou data de nascimento, o app pede só o que falta, com a explicação.
8. O app mostra a sugestão: calorias, distribuição, a conta em linguagem simples e o aviso de saúde.
9. Toca em "Usar esta meta"; a meta vira uma nova versão com origem "calculada" e o objetivo de peso é criado, se não existia.

**Alternativos**
- A1 — no passo 9, "Ajustar": abre o modo "Calorias e %" com a sugestão preenchida (`FL-ALI-MACRO-04`).
- A2 — no passo 8, piso aplicado: o app explica e sugere ritmo menor.

**Erros**
- E1 — alvo incoerente com o objetivo (perder com alvo maior): o app indica o campo.
