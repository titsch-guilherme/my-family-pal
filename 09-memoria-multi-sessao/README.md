---
id: MEM-README
status: aprovado
deriva_de: [AGENTS.md]
afeta: [AGENTS.md, README.md, 98-prompt]
atualizado: 2026-12-24
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# 09-memoria-multi-sessao

Memória de trabalho compartilhada entre sessões (pessoas e agentes de IA). Cada iteração de trabalho no repositório deixa aqui um **log** do que foi feito, e o **resumo** consolida o estado atual para que a próxima sessão comece sem reler tudo.

Esta pasta **não define o produto**. Ela registra o andamento. Em caso de conflito, valem os documentos das pastas `00` a `08` (ver hierarquia no `AGENTS.md`). Decisões formais continuam em ADRs (`03-arquitetura/01-sistema/02-decisoes-adr`) e atas (`08-governanca/atas-e-decisoes`); aqui ficam só os ponteiros para elas.

## Estrutura

```
09-memoria-multi-sessao/
├── README.md        estas regras
├── RESUMO.md        estado atual
├── indice-de-logs.md  índice de todos os logs, gerado e fora do git (DEC-1360)
├── decisoes-adiadas.md  decisões adiadas pelo responsável e revisões pendentes, com gatilho de retomada
├── _template-log.md modelo de log
├── logs/            logs "quentes" (dentro da janela de aging)
│   └── AAAA-MM-DD-NN-tema.md
└── arquivo/         logs consolidados, fora da janela
    └── AAAA/
```

| Item | Papel | Quem escreve |
|---|---|---|
| `98-prompt/AAAA-MM-DD-NNN-tema.md` | Prompt bruto da iteração, como o responsável escreveu. Arquivos com prefixo `[NOT-SENT]` são rascunhos ainda não enviados: **não use como fonte** | Responsável (ou a sessão, copiando o pedido) |
| `logs/AAAA-MM-DD-NN-tema.md` | O que a iteração fez, decidiu e deixou pendente | A sessão que executou a iteração |
| `RESUMO.md` | Visão consolidada: decisões vigentes e pendências abertas | A sessão que mudou uma delas, ao final |
| `indice-de-logs.md` | Uma linha por log, do campo `resumo` do front matter ou do título | Ninguém: `gerar_indices.py` gera |
| `decisoes-adiadas.md` | Decisões que o responsável adiou para perto da implementação e itens ainda não revisados, cada um com um **gatilho de retomada** | A sessão que recebe a decisão de adiar; quem retoma atualiza o estado |

## Regras

### 1. Toda iteração gera um log

Uma **iteração** é uma rodada de trabalho iniciada por um pedido do responsável (normalmente uma sessão de agente). Ao terminar:

1. Crie `logs/AAAA-MM-DD-NN-tema.md` a partir de `_template-log.md`. `NN` é o número sequencial global da iteração (nunca reutilizado), `tema` em kebab-case.
2. Preencha: pedido de origem (link para `98-prompt`), o que foi feito (por pasta), decisões tomadas e por quem, perguntas em aberto, próximos passos.
3. Liste os arquivos alterados por pasta, não arquivo a arquivo quando forem muitos. O `git log` é a fonte para o detalhe.
4. Escreva no front matter do log o `resumo` de uma linha: ele é a linha do log no `indice-de-logs.md`.
5. Edite o `RESUMO.md` só se a iteração mudou uma decisão vigente ou uma pendência (adicione as novas, feche as resolvidas). Não ponha nele uma linha por iteração: era o que fazia todo PR conflitar.

### 2. Como uma sessão nova usa a memória

1. Leia o `AGENTS.md`.
2. Leia o `RESUMO.md` inteiro.
3. Leia os **3 logs mais recentes** de `logs/` (os primeiros do `indice-de-logs.md`).
4. Leia `decisoes-adiadas.md` e verifique se o trabalho pedido atinge algum **gatilho de retomada** (ex.: começar o `api-agente`, a Fase 1, a submissão às lojas). Se atingir, apresente a decisão pendente ao responsável **antes** de implementar.
5. Só abra `arquivo/` se precisar do histórico de um tema específico.

### 2.1 Decisões adiadas

- Quando o responsável adiar uma decisão (numa revisão, numa resposta ou num ADR), registre em `decisoes-adiadas.md`: ID `ADI-NNN`, o que falta decidir, onde está o contexto, gatilho de retomada (use os gatilhos padronizados do arquivo ou crie um novo na tabela de gatilhos), onde a decisão será registrada e o estado.
- Quando a decisão for tomada, marque `decidido (data, link)`; a linha sai do arquivo na próxima consolidação do `RESUMO.md`, e o histórico fica no git e na ata.
- Itens produzidos depois de uma rodada de revisão entram como `REV-NNN` (revisões pendentes) com gatilho `REVISAO`.

### 3. Aging (envelhecimento)

| Faixa | Critério | Onde fica | O que fazer |
|---|---|---|---|
| Quente | Entre as **5 iterações mais recentes** ou com menos de **30 dias** | `logs/` | Nada. É lido por sessões novas. |
| Morno | Fora da faixa quente | `arquivo/AAAA/` | Consolidar: garantir que decisões e pendências relevantes estão no `RESUMO.md`; mover o arquivo com `git mv`; marcar `status: consolidado`. |
| Frio | Mais de **180 dias** em `arquivo/` | `arquivo/AAAA/` | Pode ser reduzido a um parágrafo de resumo no próprio arquivo, **exceto** se for citado por ADR, ata ou requisito (nesse caso fica intacto). |

- O aging é aplicado por quem fecha uma iteração: antes de escrever o log novo, verifique se algum log saiu da faixa quente.
- Logs nunca são apagados. O histórico completo continua no `git`.
- O `RESUMO.md` tem limite prático de ~300 linhas. Se passar, condense o texto antigo e mova o detalhe para os logs.

### 4. O que não entra aqui

- Requisitos, decisões de arquitetura ou regras de negócio (vão para as pastas `00` a `08`; aqui só o link).
- Segredos, credenciais, dados reais de usuários.
- Transcrições de conversa. Registre o resultado, não o diálogo.

## Status dos logs

`ativo` (faixa quente) · `consolidado` (movido para `arquivo/`) · `compactado` (frio, reduzido a resumo).
