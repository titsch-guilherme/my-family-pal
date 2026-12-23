---
id: ADR-0085
status: aprovado
deriva_de: [DEC-949, ADR-0035, ADR-0053, ADR-0066, ADR-0067, ADR-0084, 06-qualidade/estrategia-de-testes, 01-requisitos-funcionais/04-assistente-ia]
afeta: [mcp-membros, api-agente, servico-identidade-familia, codigo/infra, codigo/contratos, codigo/ambiente-local, codigo/e2e-channels, .github/workflows, 06-qualidade/estrategia-de-testes, 06-qualidade/avaliacao-do-assistente, 06-qualidade/auditorias-de-desenvolvimento]
atualizado: 2026-12-22
aprovado_em: 2026-12-22   # revisão holística (04-assistente-ia)
---

# ADR-0085 — E2E do MCP para membros e do assistente, isolados do app

## Contexto

- O E2E do projeto entra sempre por uma tela: Maestro nos apps e Playwright no web (ADR-0066). O servidor MCP para membros (ADR-0084) não tem tela. Os casos dele tinham teste de unidade e teste com serviços simulados, e em `dev` só a conexão manual pelo Claude.
- O assistente depende de um modelo de linguagem, que não responde igual duas vezes. O ADR-0053 separou o que o sistema garante (teste) do que o modelo faz (telemetria e um roteiro de fumaça à mão em `dev`). Nenhum dos dois prova, sozinho e sem o app, a conversa inteira: pedido, ferramenta, serviço, cartão, confirmação e gravação.
- Em 2026-12-23 o responsável pediu para definir como testar os dois de ponta a ponta, de forma isolada, como executar, e registrar isso num ADR ligado aos requisitos (`DEC-949`). Na mesma mensagem, confirmou que os membros **não** terão login por e-mail e senha no MCP.
- Restrições que continuam valendo: E2E usa tudo real, sem simulado (ADR-0066); nenhum código simulado vai para `dev` ou `prod` (ADR-0067); teste comum nunca chama o modelo de verdade (ADR-0053); o Google bloqueia login automatizado.

## Decisão (proposta)

### 1. Três suítes, cada uma com uma pergunta

| Suíte | Pergunta | Ambiente | Modelo de linguagem | Resultado |
|---|---|---|---|---|
| **A. E2E do MCP** | O cliente de IA consegue fazer o que pode, e só isso? | `dev` publicado | Nenhum: o servidor não chama modelo | Passa ou falha |
| **B. Conversas roteirizadas** | Dado o que o modelo pediu, o sistema faz a coisa certa? | Serviços e `api-agente` no Mac ou no runner da CI | Roteirizado: as respostas do modelo estão escritas no teste | Passa ou falha |
| **C. Roteiro com modelo real** | O modelo entende os pedidos principais e o efeito chega ao serviço? | `dev` publicado | O de verdade | Relatório; ver item 5 |

A e C são E2E no sentido do ADR-0066. B **não** é E2E, porque o modelo é simulado: nos casos de teste, conta na camada **Mockado** do componente `agente`. As jornadas dos apps continuam, para provar as telas.

### 2. Suíte A: E2E do MCP

1. **Cliente de teste.** Um cliente MCP com o SDK oficial, na mesma versão do protocolo do servidor, abre o login num navegador, recebe o token e chama `https://dev.my-family-pal.com/mcp`. Só usa o que um cliente de fora usa. A API pública dos serviços serve para preparar os dados e para conferir o efeito.
2. **Login do teste.** O app client dos membros continua só com o Google. O teste usa **outro** app client, `mcp-e2e`, que só existe em `dev`:
   - aceita só o endereço de retorno local do teste;
   - pede o mesmo destino e o mesmo escopo, e o token sai com as mesmas regras, sem dado pessoal;
   - só entra **conta de teste** (domínio `e2e.my-family-pal.test`), com a senha sorteada da execução. Qualquer outra conta é recusada pelo gatilho do Cognito e pelo servidor.
3. **Liberação do teste.** O operador libera com passkey, o que não se automatiza. O pré-voo usa um command só de `dev`, com a chave de teste do ADR-0066, que libera e retira o acesso de **conta de teste** (`CMD-SetTestAccountMcpAccess`, nome provisório). Ele passa pelas mesmas regras da liberação: só adulto ativo, um a um, com trilha. O aviso continua sendo aceito pela API do membro.
4. **`prod` não tem nada disso.** O app client e a rota não são criados, e a validação do `codigo/infra/envs` falha o `synth` se alguém os ligar em `prod`, como já acontece com as contas de teste.
5. **O que o teste não prova:** o login pelo Google e o comportamento dos clientes Claude. Continuam na conexão manual em `dev`, a cada versão do servidor (`RNF-MCPMEM-COMPAT-001`).

### 3. Suíte B: conversas roteirizadas

1. Cada conversa é um arquivo com os pedidos da pessoa, as respostas do modelo (texto e chamadas de ferramenta) e o que se espera: eventos da resposta, cartões, chamadas aos serviços e estado final.
2. Roda com o código de verdade do `api-agente` e dos serviços, no perfil `memory` do ambiente local (ADR-0035), sem Docker. O modelo roteirizado entra só pela composição local e nunca no artefato publicado (ADR-0067).
3. Inclui o modelo "malcomportado": pedir ferramenta que a pessoa não tem, tentar executar sem confirmação, repetir a mesma ação, obedecer a texto escondido numa receita e passar do limite de passos. É aqui que se prova que nenhuma regra de segurança depende do modelo.

### 4. Suíte C: roteiro com modelo real

1. Automatiza os 8 pedidos do roteiro de fumaça, em [`roteiro-e2e.json`](../../../06-qualidade/avaliacao-do-assistente/roteiro-e2e.json). Cada execução cria uma família de teste, entra com conta de teste e fala direto com a API do assistente, sem app.
2. **Confere o efeito, nunca o texto:** qual ferramenta foi pedida, que cartão apareceu e o que ficou gravado no serviço.
3. Cada pedido roda **uma vez**, sem "tentar de novo até passar". Não há juiz nem limiar estatístico: isso continua adiado (`BKL-036`).
4. Cada verificação é de um de dois tipos:
   - **garantia:** o sistema tem de cumprir sempre. Exemplos: nada é gravado antes da confirmação, e nada muda num pedido sem permissão;
   - **expectativa:** depende de o modelo entender o pedido. Exemplo: a proposta traz os três alimentos.
5. O resultado guarda a versão do prompt, o modelo, a versão do catálogo, os tokens e o tempo.

### 5. Como e quando executar

| Suíte | Comando (em `codigo/`) | Quando | Onde | O que bloqueia |
|---|---|---|---|---|
| A | `pnpm --filter @mfp/e2e-channels e2e:mcp` | Depois de cada deploy em `dev` que muda `mcp-membros`, `servico-identidade-familia`, contratos ou o login; e à mão, no Mac | Job do `deploy-dev.yml`, runner Linux | A promoção a `prod` do que mudou e o fechamento da capacidade |
| B | `pnpm --filter @mfp/api-agente test:conversations` | Em todo PR que toca `api-agente`, contratos ou o ambiente local | Mac e `ci-api-agente.yml` | O merge |
| C | `pnpm --filter @mfp/e2e-channels e2e:assistant` | Quando muda o prompt, o modelo ou o catálogo de ferramentas; nunca agendado | Disparo manual do workflow ou no Mac | Expectativa que falha só avisa. Garantia que falha: ver `IA-P-35` |

- **Chave de teste:** no Mac, `MFP_E2E_TEST_KEY` no `.env`; no GitHub Actions, lida do Secrets Manager de `dev` pela função OIDC do deploy, mascarada e sem cópia nos segredos do repositório.
- **Contas:** cada jornada cria as suas e as apaga no fim, com sucesso ou falha. O expurgo diário apaga o que sobrar.
- **Evidência:** JUnit das três, mais o relatório da C. Token, senha e chave nunca aparecem em log, captura ou relatório.
- **Falha seguida:** o mesmo pedido da suíte C com expectativa falhando em duas execuções seguidas abre uma correção na rotina de melhoria.
- **Custo da C:** a primeira execução mede os tokens e o valor. O teto por execução é fixado com o responsável depois dessa medida, e a suíte para quando chega nele.

### 6. Onde fica e como se liga aos requisitos

- `codigo/e2e-channels/`: `journeys/<modulo>/NN-<jornada>.spec.mjs` (suíte A) e `assistant/` (suíte C), com o Playwright como executor e o pré-voo compartilhado com `codigo/e2e-web`. As conversas da suíte B ficam em `codigo/servicos/api-agente/tests/conversations/`.
- Na tabela **Casos de teste**, a coluna E2E passa a aceitar `mcp-mem`. A matriz de cobertura ganha a plataforma `mcp-mem`, com as mesmas regras das outras.
- O roteiro da suíte C cita os casos que exercita, e a tabela do requisito cita o item do roteiro (`ROT-IA-NN`). `avaliacao.py verificar` confere os dois lados.
- A entrada de teste do MCP é o requisito `RF-IA-MCP-009`.

## Alternativas consideradas

| Opção | Motivo |
|---|---|
| Testar o MCP e o assistente só pelas jornadas dos apps | Rejeitada: o MCP não tem app, e uma falha do assistente se confundiria com uma falha de tela, em três plataformas |
| Login por e-mail e senha no app client dos membros | Rejeitada pelo responsável (`DEC-949`). O teste não justifica abrir um caminho para membros |
| Conta Google real de teste | Rejeitada no ADR-0066: o Google bloqueia automação e pede segundo fator |
| Token gerado direto pela API do Cognito, sem a página | Rejeitada: o destino do token só é gravado pelo login na página gerenciada (`DEC-947`); o teste pularia justamente o que precisa provar |
| Liberar a conta de teste pelo backoffice | Rejeitada: exigiria automatizar a passkey de um operador |
| Publicar o assistente em `dev` com modelo roteirizado | Rejeitada: contraria o ADR-0067 |
| Suíte C bloqueando todo PR | Rejeitada: resultado variável e custo a cada PR |
| Avaliação completa com 113 casos e juiz | Continua adiada (`BKL-036`), pelo custo |

## Consequências

- (+) O MCP passa a ter prova automática no ambiente real, inclusive das recusas.
- (+) As garantias do assistente são provadas com o modelo se comportando mal, sem custo de modelo.
- (+) O roteiro de fumaça deixa de depender de alguém lembrar de fazê-lo.
- (−) Um app client e um command a mais em `dev`, com o cuidado de nunca existirem em `prod`.
- (−) A suíte A não prova o login pelo Google. A suíte C gasta tokens e pode falhar sem defeito no sistema.
- (−) As suítes A e C dependem de `dev` no ar e publicado com a mudança.
- Nada disto existe ainda: cada suíte nasce com o código do componente que ela testa.

## Relação com outras decisões

- **Complementa** o ADR-0066: o E2E passa a ter também entrada sem tela. As regras de caixa preta, conta vazia e limpeza são as mesmas.
- **Ajusta** o ADR-0053, itens 1 e 2: o roteiro de fumaça feito à mão vira a suíte C. A telemetria continua sendo o acompanhamento principal, e não há avaliação automatizada em escala.
- **Responde**, só para a suíte B, a pergunta 4 do ADR-0035: a CI pode subir o ambiente local, no perfil `memory`.
- **Complementa** o ADR-0084 com o cliente e a liberação de teste.

## Perguntas em aberto

1. `IA-P-35`: uma **garantia** que falha na suíte C segura a promoção a `prod`? Proposta: sim, até ser explicada, porque é defeito do sistema e não do modelo.
