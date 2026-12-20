---
id: ADR-0078
status: aprovado
deriva_de: [01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao (RF-APP-DADOS-006, RN-APP-DADOS-008), ADR-0042, ADR-0049, ADR-0018, DEC-371, DEC-372, DEC-384, DEC-527, DEC-801, "PQ-343"]
afeta: [servico-identidade-familia, codigo/contratos, codigo/pacotes/service-kit, codigo/pacotes/web-networking, app-android, app-ios, web-app]
atualizado: 2026-12-19
aprovado_em: 2026-12-16   # revisão holística (00-compartilhado)
---

# ADR-0078 — Ler a própria escrita pela versão do agregado, começando pela família

## Contexto

- Depois de salvar, a tela pode ler uma projeção que ainda não tem a mudança. Hoje os três apps contornam por tempo: guardam a mudança por 30 s e releem em 1, 2, 4 e 8 s, parando na primeira leitura **diferente** (`DEC-371`, `DEC-372`, `DEC-384`). "Diferente" não é "com a minha mudança": outra pessoa pode ter mudado outra coisa.
- Medido em `dev`, com a cota de Lambda em 5: mudar papel 0,70 s, remover membro 0,65 s, e criar a conta 9,5 s. No último caso, a leitura do contexto respondeu 404 (conta não cadastrada) sete vezes, e o app não tinha como saber se era atraso ou erro.
- O responsável decidiu manter o ADR-0042 (ver offline, agir online) e resolver isto pela versão, começando por família, depois de medir o atraso com a cota normal (`PQ-343`, `DEC-527`).
- Parte já existe: o padrão de CQRS prevê `minVersion` com resposta `409`, o serviço modelo implementa, e a família é gravada com versão, que os comandos já devolvem dentro de `result`. Faltam o campo comum, o parâmetro nas consultas e o uso nos apps.

## Decisão

1. **O ADR-0042 não muda.** Nada novo é enfileirado. Este ADR só trata da leitura depois de um comando **aceito**.
2. **O comando diz o que mudou:** `CommandAccepted` ganha o campo opcional `versions`, uma lista de `{ aggregateId, version }`. É lista porque alguns comandos mudam dois agregados (aceitar convite muda a família e a conta).
3. **A consulta aceita `minVersion`**, opcional, do agregado que ela lê: a conta em `GetMyContext` e `GetMyPreferences`; a família nas demais consultas de família. Com a projeção atrás, responde `409 projection-behind` com `Retry-After`, **também quando o item ainda não existe**. Assim o 404 volta a significar "não existe".
4. **O app guarda a maior versão de cada agregado** que ele mesmo escreveu, só em memória, e a manda na leitura. Com `409`, continua mostrando o que a pessoa salvou e relê em 1, 2, 4 e 8 s. A leitura que responde `200` vale, e a versão é esquecida.
5. **Nunca prende a tela:** depois da última espera, o app lê sem `minVersion`, mostra o que vier e registra o caso. Nenhum erro aparece por causa de atraso.
6. **Compatível:** os dois campos são opcionais. App antigo com serviço novo, e o contrário, seguem com o recuo por tempo de hoje.
7. **Medição:** o serviço conta as respostas `projection-behind` por consulta.
8. **Ordem:** família primeiro, serviço antes dos apps e web antes de Android e iOS. Alimentação e saúde só depois, cada uma com decisão própria.

## Quando implementar

Agora, sem esperar outra medida (`DEC-801`, `PQ-343` fechada em 2026-12-19). Em 2026-12-16, com a cota normal, o atraso de identidade e família ficou em p50 0,63 s, p95 0,96 s e máximo 2,2 s: o recuo por tempo espera mais que isso em boa parte dos casos e não distingue o 404 de uma conta nova do 404 de verdade. O responsável escolheu a opção que mostra o dado novo assim que fica pronto. Entra em PRs por capacidade, na ordem do item 8: o serviço de identidade e família com o contrato comum, depois o web, o Android e o iPhone.

## Alternativas

- **Manter só o recuo por tempo.** É o que existe e funciona na maioria dos casos, mas não distingue atraso de erro e gasta leituras.
- **Responder `200` com a versão lida e deixar o app comparar.** Evita o `409`, mas manda dados velhos que o app vai descartar e não resolve o item que ainda não existe.
- **Ler da tabela de escrita logo depois do comando.** Seria imediato, mas junta os dois lados que o CQRS separa.
- **Avisar o app quando a projeção termina (WebSocket).** Mais rápido, com conexão permanente e custo que o caso não justifica hoje.

## Consequências

- Muda o contrato comum de comandos e as consultas de família, de forma aditiva.
- As três cópias da regra "primeira leitura diferente" em família são trocadas por uma regra exata.
- A projeção precisa guardar a versão da conta e a da família em cada item lido; a conferir no serviço antes de começar.
