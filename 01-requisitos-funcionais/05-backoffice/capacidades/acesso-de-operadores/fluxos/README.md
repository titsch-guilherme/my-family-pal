---
id: FL-BKO-ACESSO
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/acesso-de-operadores]
afeta: [web-admin-app, mcp-backoffice]
atualizado: 2026-12-13
---

# fluxos — acesso-de-operadores

As telas do backoffice v1 ainda não foram desenhadas no design system.

### FL-BKO-ACESSO-01 — Entrar no backoffice

- Ator principal: operador.
- Requisitos: RF-BKO-ACESSO-001, -005.

**Caminho feliz**
1. Abre `admin.my-family-pal.com`; sem sessão, vai ao login gerenciado do pool do backoffice.
2. Escolhe "Entrar com passkey" e confirma no aparelho.
3. Volta ao backoffice, na tela de busca (ou no endereço que tinha aberto).

**Alternativos**
- A1 — Sem a passkey no aparelho: "Usar outro método" → e-mail do operador → código do aplicativo autenticador.
- A2 — Cinco senhas erradas seguidas: conta bloqueada por um tempo que cresce a cada novo erro, até cerca de 15 minutos.
- A3 — Operador desativado: "Sua conta de operador está desativada."

### FL-BKO-ACESSO-02 — Primeiro acesso

- Ator principal: operador convidado.
- Requisitos: RF-BKO-ACESSO-002, -006.

**Caminho feliz**
1. Abre o link do convite (até 72 horas).
2. Cadastra a passkey do aparelho.
3. Cadastra o aplicativo autenticador (QR code) e confirma com um código.
4. Entra no backoffice com os papéis definidos no convite.

**Alternativos**
- A1 — Fecha antes de terminar: a conta segue Convidado; o próximo acesso recomeça no passo 2.
- A2 — Convite vencido: o login gerenciado recusa a senha provisória, e a tela de entrada diz a quem pedir um convite novo.

### FL-BKO-ACESSO-03 — Conectar um cliente MCP ou um script

- Ator principal: operador.
- Requisitos: RF-BKO-ACESSO-003, RF-BKO-MCP-001, RF-BKO-API-001.

**Caminho feliz**
1. O cliente (cliente MCP cadastrado ou script) abre o navegador na autorização do pool do backoffice, com PKCE.
2. Se o operador já tem sessão, o cliente conecta sem pedir mais nada (`DEC-1472`); senão, o operador faz o login do FL-BKO-ACESSO-01.
3. O cliente recebe tokens próprios (acesso de 60 minutos e renovação até o fim da sessão de 8 horas).

**Alternativos**
- A1 — Cliente não cadastrado: a autorização recusa (BKO-P-20).
- A2 — Sessão de 8 horas vencida: o cliente volta ao passo 1.

### FL-BKO-ACESSO-04 — Trocar a passkey perdida

- Ator principal: operador que perdeu o aparelho com a passkey.
- Requisitos: RF-BKO-ACESSO-008, -004.

**Caminho feliz**
1. Entra com a senha e o código do aplicativo autenticador.
2. Em Minha conta, na parte "Passkeys", escolhe "Cadastrar outra passkey" e confirma no aparelho novo, na página do login gerenciado.
3. Volta a Minha conta, com as duas passkeys na lista.
4. Remove a antiga e confirma com a passkey nova.

**Alternativos**
- A1 — Desiste na página do login: volta a Minha conta, e nada muda.
- A2 — Uma passkey só: não há "Remover"; a tela diz para cadastrar a nova antes.
- A3 — Perdeu também o autenticador: só um administrador da plataforma redefine o acesso (`RN-BKO-ACESSO-008`).
