---
id: FL-APP-DADOS
status: proposto
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# fluxos

### FL-APP-DADOS-01 — Abrir uma tela com dados

- Ator principal: membro.
- Requisitos: RF-APP-DADOS-001, RF-APP-DADOS-003.
- Pré-condições: membro com sessão.
- Gatilho: o membro abre uma tela com dados (pela navegação, por um atalho ou por um link).

**Caminho feliz**
1. O app mostra os dados guardados no aparelho, se houver.
2. O app busca os dados atuais em segundo plano, com o indicador discreto de progresso.
3. Os dados chegam e a tela se atualiza, sem mudar a rolagem.

**Caminhos alternativos**
- A1 — no passo 1, não há dados guardados: depois de 300 ms sem dados, a tela mostra o esqueleto com brilho do próprio conteúdo até o passo 3 (`RN-APP-DADOS-007`).
- A2 — no passo 2, sem conexão: a tela fica com os dados guardados e o aviso "Sem conexão, mostrando dados de {hora}"; ações da família ficam indisponíveis (`RN-APP-DADOS-005`).

**Erros**
- E1 — no passo 2, o serviço falha: a tela continua com os dados guardados e mostra o erro com "Tentar de novo"; sem dados guardados, mostra o estado de erro.

**Pós-condições**
- A tela mostra os dados mais recentes que o aparelho conseguiu obter.

### FL-APP-DADOS-02 — Puxar para atualizar

- Ator principal: membro.
- Requisitos: RF-APP-DADOS-002.
- Pré-condições: tela com dados, rolada até o topo.
- Gatilho: o membro puxa a tela para baixo e solta (ou usa "Atualizar").

**Caminho feliz**
1. O app mostra o indicador de atualização.
2. O app busca os dados de novo, ignorando o que está guardado.
3. A tela se atualiza e o indicador some; o leitor de tela anuncia "Atualizado".

**Caminhos alternativos**
- A1 — no passo 2, sem conexão: o indicador some e a tela mostra "Sem conexão. Os dados são de {hora}".
- A2 — no passo 1, já há uma atualização em andamento: o gesto só mostra o indicador dela.

**Erros**
- E1 — no passo 2, o serviço falha: o indicador some, os dados guardados continuam e aparece a mensagem de erro com "Tentar de novo".

**Pós-condições**
- A tela mostra os dados atuais ou diz por que não conseguiu.

### FL-APP-DADOS-03 — Voltar de uma criação

- Ator principal: membro.
- Requisitos: RF-APP-DADOS-006.
- Pré-condições: membro com sessão e conexão; uma tela com dados (a origem) aberta.
- Gatilho: o membro sai da origem para criar, editar ou excluir um item.

**Caminho feliz**
1. O membro conclui a ação e o serviço confirma.
2. O app atualiza na hora os dados guardados da origem e das outras telas que mostram o item (`RN-APP-DADOS-008`).
3. O membro volta: a origem já mostra o item, sem esqueleto e sem estado vazio.
4. Em segundo plano, a origem busca os dados atuais e se acerta, sem mudar a rolagem.

**Caminhos alternativos**
- A1 — no passo 1, o membro cancela: volta para a origem como estava, sem busca nova.
- A2 — no passo 4, a leitura ainda não tem o item: o item salvo continua visível até a leitura alcançar.

**Erros**
- E1 — no passo 1, o serviço recusa: o membro continua na tela de criar com o erro; a origem não muda.

**Pós-condições**
- A origem mostra o item criado (ou não mostra o excluído) desde a volta.
