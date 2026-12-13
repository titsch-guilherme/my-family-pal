---
id: RN-IDF-CONVITE
status: rascunho
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites]
afeta: [app-android, app-ios, web-app, landing-page, servico-identidade-familia, api-agente]
atualizado: 2026-12-07
---

# regras-de-negocio — convites

## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-IDF-CONVITE-001 | Convite é um link que permite **(a)** a um adulto entrar na família como membro, ou **(b)** vincular uma conta Google a um perfil de dependente (convite de vínculo). Só administradores criam, compartilham, cancelam e renovam convites de adulto; convites de vínculo são criados pelo responsável pelo dependente (qualquer adulto ativo, `RN-IDF-MEMBRO-004`, revisto em 2026-12-13, DIV-015). | protótipo; (decidido em 2026-12-07, PQ-024) | RF-IDF-CONVITE-001, -014 |
| RN-IDF-CONVITE-002 | O formulário tem apenas **Nome** (obrigatório, 1 a 60 caracteres após remover espaços nas pontas) e a caixa **É dependente** (desmarcada por padrão; dependente = membro sem maioridade legal). Não se pede e-mail, telefone, papel nem canal. Nomes repetidos na família são permitidos. | pedido (iteração 3); limite de 60 é sugestão | RF-IDF-CONVITE-001 |
| RN-IDF-CONVITE-003 | Com "É dependente" marcado, não há convite: o perfil de dependente é criado na hora (`RN-IDF-MEMBRO-003`). | pedido (iteração 3) | RF-IDF-CONVITE-001 |
| RN-IDF-CONVITE-004 | Ao tocar "Compartilhar convite", o convite e o membro **Pendente** (papel Membro, nome digitado) são criados antes de abrir a folha de compartilhamento, e permanecem mesmo que a folha seja fechada sem envio. Motivo: o sistema operacional não informa de forma confiável se a mensagem foi enviada. | protótipo | RF-IDF-CONVITE-002, -003 |
| RN-IDF-CONVITE-005 | O app entrega ao mecanismo de compartilhamento do sistema um texto e o link; o usuário escolhe o destino. O app nunca envia mensagens, e-mails ou SMS por conta própria e não pede acesso aos contatos. | pedido (iteração 3) | RF-IDF-CONVITE-002, -015 |
| RN-IDF-CONVITE-006 | O link tem o formato `https://my-family-pal.com/invite/{token}` em produção (`https://dev.my-family-pal.com/invite/{token}` em dev). O token é opaco, aleatório, não adivinhável e não contém dados pessoais nem da família. Requisitos de entropia e de limite de tentativas: `02-requisitos-nao-funcionais/01-sistema/seguranca`. | decisão do responsável (domínio) | RF-IDF-CONVITE-002, -004 |
| RN-IDF-CONVITE-007 | O convite vale **7 dias** a partir da criação. | (decidido em 2026-12-07, PQ-020) | RF-IDF-CONVITE-005 |
| RN-IDF-CONVITE-008 | O convite é de **uso único**: depois de aceito, passa a "usado" e o link fica indisponível. | (decidido em 2026-12-07, PQ-020) | RF-IDF-CONVITE-005 |
| RN-IDF-CONVITE-009 | Cada membro pendente (ou perfil de dependente com vínculo pendente) tem no máximo um convite válido. Gerar um novo invalida o anterior. | derivado | RF-IDF-CONVITE-006, -008 |
| RN-IDF-CONVITE-010 | Compartilhar de novo um convite válido reutiliza o mesmo link e não renova a validade. | derivada de (decidido em 2026-12-07, PQ-020) | RF-IDF-CONVITE-006 |
| RN-IDF-CONVITE-011 | Cancelar o convite de adulto torna o link indisponível e remove o membro pendente. Cancelar o convite de vínculo volta o perfil do dependente para "Sem conta". | derivado | RF-IDF-CONVITE-007 |
| RN-IDF-CONVITE-012 | Convite expirado não remove o membro pendente: ele aparece com "Convite expirado" e a ação "Gerar novo convite". | sugestão | RF-IDF-CONVITE-008 |
| RN-IDF-CONVITE-013 | O aceite liga a conta Google ao membro pendente: status **Ativo**, papel **Membro**, nome exibido = nome digitado no convite (o próprio membro pode alterá-lo depois, `RN-IDF-MEMBRO-010`). Se a conta já é membro desta família, o convite não é consumido. | protótipo; (decidido em 2026-12-07, PQ-020) | RF-IDF-CONVITE-010, -012 |
| RN-IDF-CONVITE-014 | O aceite é atômico: ou a pessoa vira membro ativo e o convite passa a "usado", ou nada muda. Dois aceites simultâneos do mesmo link: só o primeiro vale. | derivado | RF-IDF-CONVITE-010 |
| RN-IDF-CONVITE-015 | Antes do aceite, a tela mostra apenas: nome de quem convidou, nome da família e o nome com que o convidado aparecerá. Expirado, usado, cancelado e token inexistente mostram a **mesma** mensagem, sem nome de pessoa nem de família (assim o token inexistente não revela nada e os casos não se distinguem) (decidido em 2026-12-08, PQ-137). | protótipo; privacidade | RF-IDF-CONVITE-009, -011 |
| RN-IDF-CONVITE-016 | Convite de vínculo: criado só pelo responsável e só para perfil de dependente sem conta vinculada; aceito apenas por conta Google que não participa de família. Após o aceite, a conta entra no perfil do dependente, que continua gerenciado (`RN-IDF-MEMBRO-005`). Contas de dependentes (ex.: supervisionadas) só entram por esse caminho. | protótipo; (decidido em 2026-12-08, PQ-031) | RF-IDF-CONVITE-014 |
| RN-IDF-CONVITE-017 | Quem abre um convite indisponível não entra em família nenhuma; o app oferece ir para o início (introdução ou, se conectado, o destino de `RF-IDF-AUTH-005`). | protótipo | RF-IDF-CONVITE-011 |
| RN-IDF-CONVITE-018 | Abertura do link: com o app instalado (Android e iOS), o link abre o app na tela de aceite. Sem app, abre uma página web com o resumo do convite, o botão da loja e "Continuar no navegador" (web-app). Recuperar o convite depois da instalação é desejável quando a plataforma permitir. | protótipo; (decidido em 2026-12-07, PQ-021) | RF-IDF-CONVITE-004 |

## Estados do convite

| Estado | Significado | Vai para | Quando |
|---|---|---|---|
| Válido | Criado, dentro da validade, não usado | Usado / Expirado / Cancelado | Aceite / fim da validade / cancelamento ou novo convite gerado |
| Usado | Aceito por uma conta Google | — (final) | — |
| Expirado | Passou da validade sem aceite | — (final; um novo convite pode ser gerado) | — |
| Cancelado | Cancelado pelo administrador ou substituído por novo convite | — (final) | — |

```mermaid
stateDiagram-v2
  [*] --> Valido: administrador compartilha
  Valido --> Usado: convidado aceita
  Valido --> Expirado: 7 dias (decidido em 2026-12-07, PQ-020)
  Valido --> Cancelado: cancelar ou gerar novo
  Usado --> [*]
  Expirado --> [*]
  Cancelado --> [*]
```

## Estados da tela de aceite

| Estado | Condição | O que o convidado vê |
|---|---|---|
| Válido | Convite válido; conta sem família (ou ainda sem login) | Convite de {quem convidou}; "Você aparecerá como {nome}"; "Entrar com Google e aceitar" (ou "Aceitar convite" se já conectado) |
| Indisponível | Expirado, usado, cancelado ou inexistente | "Este convite não está mais disponível" + "Ir para o início do app" |
| Já membro desta família | Conta já é membro ativo da família | "Você já faz parte desta família" + "Ir para o início" |
| Membro de outra família | Conta é membro ativo de outra família | Explicação + "Sair da família atual e aceitar" / "Manter minha família" (decidido em 2026-12-07, PQ-023) |
| Vínculo válido | Convite de vínculo válido | "Vincular sua conta Google ao perfil de {dependente}" + "Entrar com Google e vincular" |

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
| Texto enviado na folha de compartilhamento | "{Quem convida} convidou você para a família no My Family Pal. Toque para entrar: https://{domínio do ambiente}/invite/{token}" |
| Resumo ao compartilhar | "Convite para a família de {quem convida} · vale por 7 dias" |
| Membro pendente | "Convite compartilhado · aguardando" |
| Convite expirado (lista) | "Convite expirado · gere um novo" |
| Convite indisponível | "Este convite não está mais disponível. Ele expirou ou já foi usado. Peça a quem enviou o link para compartilhar um novo convite." (sem nomes; `RN-IDF-CONVITE-015`) |
| Confirmação de cancelar | "Cancelar o convite de {nome}? O link deixa de funcionar e {nome} sai da lista." |
