---
name: validar-requisito
description: Registra e confere a validação de um requisito implementado no My Family Pal - liga cada critério de aceite (cenário Gherkin) de um RF (ou a meta de um RNF) ao teste em codigo/, às execuções (SHA, CI/local/dev/prod, resultado) e à evidência (run da CI ou PR), em 06-qualidade/validacoes/, revalida quando o requisito, a regra, o contrato, a tela, o componente do design system ou o fluxo validado muda, e atualiza o índice do módulo e a coluna Teste da matriz de rastreabilidade. Use quando um RF/RNF for implementado, testado, revalidado ou entregue em dev/prod, quando algo já validado mudar (impacto), ou quando pedirem a prova de que o código atende um requisito ou o status de teste de um módulo.
---

# Validar requisito (código atende o requisito)

Mantém o **registro de validação** de cada requisito implementado: `06-qualidade/validacoes/<modulo>/<capacidade>/<RF-ID>.md` (RNF em `06-qualidade/validacoes/rnf/`). Formato, status e processo: `06-qualidade/validacoes/README.md`. Leia esse README antes da primeira vez.

## Entrada

Um ID de requisito (`RF-IDF-CONVITE-001`, `RNF-DESEMP-001`) ou um módulo (`01-identidade-e-familia`, `01`, `IDF`) para conferir ou indexar. Sem argumento, pergunte o que foi implementado.

## Passos

1. **Registro existe?** Procure `06-qualidade/validacoes/**/<ID>.md`. Se não existir, crie (os cenários Gherkin vêm já listados):
   ```sh
   python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py novo <ID> --componentes <abrev,...>
   ```
   Abreviações dos componentes: as da matriz (`and`, `ios`, `web`, `admin`, `land`, `agente`, `id-fam`, `ali`, `sau`).
2. **Ligue cada critério ao teste.** Encontre os testes com `grep -rn "<ID>" codigo/`. Um teste que cobre um critério sem citar o ID deve passar a citá-lo (nome ou anotação). Preencha `Componente`, `Nível`, `Teste` (caminho em `codigo/`) e `Onde roda`. O `Nível` começa pela camada que a tabela **Casos de teste** do RF declara para o cenário e o componente (`unitário`, `mockado`, `screenshot` ou `E2E`, detalhe entre parênteses); a auditoria de desenvolvimento confere. Se um cenário não tem como ser testado agora, use `N/A — motivo` e explique em "Desvios". Nunca invente cobertura.
3. **Registre a execução** com o que de fato rodou: SHA (`git rev-parse --short HEAD`), onde, o resumo `n passou / n falhou / n pulou` e o link (run da CI ou `PR #<n>` com os anexos da seção "Evidências"). Os testes locais (emulador, simulador, MCP do Xcode, ambiente local) produzem anexos para o PR, no formato do template da aplicação (ADR-0036 §7). Os binários **não** entram no repositório. Se ainda não há PR, deixe a execução pendente e avise o usuário.
4. Atualize `Execução` e `Resultado` dos critérios e o `status_teste` (regras na tabela "Status de teste" do README).
5. Regenere e confira:
   ```sh
   python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py indice <modulo> --matriz
   python3 -I 06-qualidade/validacoes/_ferramentas/validacao.py verificar <modulo>
   ```
   Corrija até o `verificar` sair sem erro. Os avisos (teste que não cita o RF, história alterada) vão para o resumo ao usuário.
6. Entregue: o link do registro, `x/y` critérios cobertos, o status, a última execução e o que falta (critérios sem teste, `N/A`, revalidação pendente).

## Regras

- O registro é a casa da ligação RF → teste → evidência. A matriz e o índice do módulo são **gerados** a partir dele: não edite à mão a coluna "Teste" nem `validacoes/<modulo>/README.md`.
- Não suba `status_teste` sem execução que comprove. `automatizado` exige todos os critérios cobertos e passando. `verificado em dev/prod` exige a execução do deploy.
- **Validação inicial:** com todos os critérios cobertos e passando, feche a base com `validacao.py revalidar <ID> --execucao E<n>` antes de subir para `automatizado`.
- **Algo da base mudou** (aviso `a revalidar` no `verificar` ou no `impacto`): use a tabela de alcance de `06-qualidade/validacoes/README.md` ("Revisitar a validação quando algo muda"). Reexecute os critérios afetados, acrescente a execução, atualize a tabela 1 e feche a rodada com `revalidar <ID> --execucao E<n> --reexecutados C..,C.. --sem-impacto "C..: motivo"`. Justifique "sem impacto" só com um motivo verificável, nunca para pular teste. Cenário removido sai sozinho para "Critérios retirados". Nunca apague execuções.
- **Quando a tarefa é mudar requisito ou design** (não código): rode `validacao.py impacto` e entregue a saída para a descrição do PR. Não edite os registros nesse PR.
- Dados sintéticos apenas, sem segredos, tokens ou dados pessoais no registro (`AGENTS.md` §7).
- O registro, o índice e a matriz entram no mesmo PR do código que implementa o requisito.
