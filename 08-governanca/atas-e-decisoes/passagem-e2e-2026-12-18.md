# Passagem da thread do passivo de E2E (2026-12-18)

A thread que cobre o passivo de E2E (a cobertura anterior à DEC-673) muda do MacBook Air para a máquina nova
(MMB000194USA, clone `/Users/gcastro/projects/my-family-pal`). Esta nota diz onde o trabalho parou.

## Regras da thread (continuam valendo)

- As jornadas são caixa preta contra dev, sem mock nem interceptação (ADR-0066). Nunca rodar contra prod.
- O foco é volume de cobertura, e os casos de borda difíceis ficam para depois. Defeito vira DIV (o coordenador repassa
  a correção para a thread dona); a thread do E2E não corrige app.
- Um caso só fica `coberto` quando a jornada confere o "Então" inteiro. Se não conferir, abre-se DIV e o caso fica
  `a-cobrir`. Nunca pôr espera para leitura atrasada: isso vira DIV. Recarregar a tela para contornar defeito não
  conta (a exceção é o reload logo depois de criar a família, DIV-186).
- Cada PR vai para a revisão do coordenador; depois da aprovação e com a CI verde, a própria thread faz o merge com
  `gh pr merge N --merge --admin`. Depois de criar o PR: `gh pr edit N --add-assignee titsch-guilherme` e pedido de review
  ao `titsch-guilherme`. O portão é N/A para PR só de E2E, matriz e DIV.
- A chave de teste só vai em variável de ambiente na hora de rodar (`MFP_E2E_TEST_KEY` para o web e
  `MAESTRO_MFP_E2E_TEST_KEY` para o Maestro), lida do secret `mfp/dev/identity/test-account-key` do perfil `mfp-dev`.
  Nunca em argumento, log ou arquivo versionado.
- Não comitar os `cobertura-e2e.json` do 04 e do 05 que aparecem como não rastreados, nem arquivos de rascunho.
- A faixa de DEC da thread é 690–719 (nenhuma usada até aqui). As DIV desta thread começam em 200 (a faixa 300+ é da
  thread da alimentação). A próxima livre é a **DIV-231**.
- No Mac: `./gradlew --stop` depois de build de Android, só se nenhum daemon de outra thread estiver ocupado.

## Estado

| Plataforma | Módulo 03 (Saúde) |
|---|---|
| web | 138 de 163 casos cobertos (PR 336, mergeado) |
| Android | 30 de 163 (PR 340, em revisão) |
| iPhone | 9 de 163 |

Outros módulos do escopo (02, 04, 05, 06, 07), pela matriz da main: web do 02 em 99 de 181, Android e iPhone do 02 em 0
de 183; 04 em 0 de 86 em todas as plataformas; web do 06 em 70 de 93; web do 07 em 11 de 31; o 05 não tem cenários
com E2E.

## PRs

- **PR 340** (`claude/project-thread-upcnnk`, head 6d9fa783c): jornada Maestro 03/05, ciclo de vida dos objetivos no
  Android (13 casos), com as DIV-225 a 227. A revisão pediu que o OBJETIVO-006 C01 conferisse que o registro inicial
  sumiu. Feito: a jornada abre Medidas e confere que a Cintura saiu, e passou 2× contra dev. Falta a nova passada do
  coordenador, depois o merge com a CI verde.

## Branch desta passagem: `claude/e2e-passivo-passagem`

Ela sai do head do PR 340 e traz o trabalho que ainda não tem PR:

- `codigo/e2e-mobile/flows/03-saude-e-exercicios/06-montar-o-treino.yaml` (Android): exercício da família pela busca
  sem resultado, detalhe do treino, séries diferentes e iguais, carga aplicada às séries seguintes, superset, troca.
  Cobre TREINO-002 C01, TREINO-011 C01/C02/C03, TREINO-013 C01/C02 e TREINO-014 C02. Ainda não passou: esperava a
  correção das DIV-228/229 (PR 342, já na main). Rodar quando o app dev com essa correção estiver no aparelho.
- `codigo/e2e-mobile/flows/03-saude-e-exercicios/07-executar-o-treino.yaml` (Android): registrar série (botão, tecla
  de envio, fechar o teclado), carga da série anterior, peso corporal, descanso (automático, pausar, +15 s, pular),
  remover série com Desfazer, resumo, séries faltando, ir ao resumo e voltar, salvar com as cargas de hoje, voltar
  depois de salvar, segunda sessão (valores sugeridos, ir para outro exercício, trocar na hora, pular exercício) e
  descartar. São 20 casos (ver o cabeçalho). A primeira metade passou; na última rodada, o app novo (instalado às
  15:43) falhou ao reabrir o treino depois de salvar: `tapOn ".*2 exercícios.*"` não chegou a "Iniciar este treino".
  É preciso ver se é a lista (que talvez mostre outro texto depois do salvamento) ou um defeito.
- `08-governanca/backlog/divergencias.md`: DIV-228 e 229 (detalhe do treino parado no Android; "Aplicar às séries
  seguintes" só depois da carga) e DIV-230 ("Atualizar o treino com essas mudanças" não leva o novo descanso ao
  treino, Android).

## Próximos passos

1. Acompanhar o PR 340 até o merge. Depois, trazer a main para esta branch (ou abrir uma nova a partir da main e copiar
   os arquivos acima).
2. Marcar as DIV-225, 226, 228 e 229 como corrigidas (PRs 341 e 342 na main), como pediu o coordenador.
3. Na main, `cobertura_e2e.py verificar` dá 20 erros: falta a linha do RF-IDF-MEMBRO-008 C03 [and]. Corrigir com
   `python3.14 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/cobertura_e2e.py gerar 01-identidade-e-familia`
   no próximo PR.
4. Fazer a 06 e a 07 passarem 2× cada, atualizar a matriz do 03 (linhas `and` dos casos do cabeçalho, com `jornada` igual
   ao nome do arquivo sem extensão) e rodar `verificar`. Depois, abrir um PR com as DIV-228 a 230.
5. Seguir o passivo do Android do 03: EXECUCAO (sobram 9, 10 e 11, 006 notas, 002 C05/C07/C11, 003 C01/C03,
   004 C06/C10, 005 C03/C05/C06/C07/C08, 007 C02/C04/C06, 008 C01/C02/C04), TREINO (planos 006 e 010, 005, 016) e
   EXERCICIO (003 a 006). Depois, o iPhone do 03 e os módulos 02, 04, 06 e 07.

## O que depende de aparelho

- Jornadas Maestro do Android: o emulador com o app `com.myfamilypal.app.dev` (variante dev, login real). Na máquina
  nova, conferir que o app instalado já tem os PRs 341 e 342.
- Jornadas Maestro do iPhone: o simulador com o app dev.
- Jornadas web (Playwright, `codigo/e2e-web`): não precisam de aparelho, só da chave de teste e de dev no ar.

## Técnicas do Android que pouparam tempo

- Data: tocar no campo, depois em "Usar o modo de entrada de texto", `eraseText` e `inputText` DDMMAAAA (calculado com
  `evalScript`), depois "OK".
- Trocar um número já preenchido: tocar no campo pelo nome acessível ("Repetições da série 2") ou no fim dele, e só
  então `eraseText`. Tocar no meio do campo insere no meio.
- Explorar: `maestro hierarchy` filtrado (texto, `accessibilityText`, bounds) e um YAML de poucos comandos com `appId`.
  Flows sem `onFlowComplete` deixam a conta logada, e a limpeza diária de dev apaga as contas de teste depois de 24 h.
- O Maestro casa texto sem diferenciar maiúsculas; `DESCANSO.*` também acha "Descanso 1:30".
