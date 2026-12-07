---
id: FL-ALI-MACRO
status: rascunho
deriva_de: [01-requisitos-funcionais/02-alimentacao/capacidades/macros-por-membro]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-07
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

### FL-ALI-MACRO-02 — Responsável define a meta de um menor

- Ator principal: responsável.
- Requisitos: RF-ALI-MACRO-002.
- Pré-condições: o usuário é administrador; existe o perfil do menor.

**Caminho feliz**
1. No perfil do menor (`05-design/prototipos/1-auth-e-convite/Menor.dc.html`), toca em "Metas diárias de macros".
2. O app abre a tela de metas **do menor** (identificado no topo).
3. O responsável informa os valores e salva, como em `FL-ALI-MACRO-01`.

**Erros**
- E1 — o usuário não é responsável: a ação não é oferecida; se a chamada chegar ao serviço, é recusada (`RN-IDF-MEMBRO-013`).

### FL-ALI-MACRO-03 — Delegar a gestão da meta a outro adulto [sugestão ALI-P-19]

- Ator principal: membro adulto (dono da meta).
- Requisitos: RF-ALI-MACRO-006.

**Caminho feliz**
1. Na tela de metas, o dono escolhe "Permitir que outro adulto gerencie".
2. Seleciona o adulto e confirma.
3. O adulto passa a ver e alterar a meta; cada alteração dele fica registrada com o autor.

**Alternativos**
- A1 — a qualquer momento, o dono revoga; o acesso termina na hora.
