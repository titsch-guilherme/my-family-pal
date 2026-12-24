---
id: ATA-2026-12-24-REVISAO-R31-IDF
status: aprovado
deriva_de: [10-revisoes-de-requisitos/01-identidade-e-familia/revisoes/2026-12-23-r31/decisoes.json]
afeta: [01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas/3-aprovado/identidade-e-familia/InicioDependente]
atualizado: 2026-12-24
---

# Revisão r31 do módulo 01: Início do dependente no web

O responsável respondeu "aprovado" em 2026-12-24 02:45 UTC, na thread do projeto, à mensagem que pedia a aprovação da r31 inteira. Sete itens: as quatro perguntas abaixo, a tela `InicioDependente`, os casos de teste do `RF-IDF-MEMBRO-005` e o catálogo de textos.

| Pergunta | Decisão |
|---|---|
| IDF-P-37 (PQ-1340) O Início do dependente com conta vinculada existe também no web? O requisito previa só Android e iPhone, e o protótipo aprovado já cita o web | Sim. O web mostra a mesma tela, com as mesmas permissões; até ela entrar, o web mostra ao dependente um Início reduzido |
| IDF-P-38 (PQ-1341) "Ajustar metas" abre um formulário próprio, com três campos, ou a tela Meta nutricional do módulo 02, que é posterior ao protótipo e já serve ao próprio dependente? | A tela Meta nutricional. Saem do protótipo os estados `editarMeta` e `salvo`, e com eles o aviso de que o responsável também pode alterar; o cartão continua dizendo quem fez a última alteração. O cartão passa a mostrar também a gordura, como na Meta nutricional |
| IDF-P-35 (PQ-1342) O Início do dependente mostra o próximo treino, como a tela antiga do web mostrava? | Sim, na linha do plano de treino: "Próximo treino · Amanhã". A linha abre Treinos |
| IDF-P-36 (PQ-1343) O que cada cartão mostra sem dados, carregando ou com erro? O protótipo não desenhava esses estados | Cada cartão por si, como nos widgets do painel do adulto: espaço reservado ao carregar, erro com "Tentar de novo" só no cartão que falhou e, sem dados, uma frase com a ação que o dependente pode fazer (definir metas, criar objetivo, criar plano). O cardápio vazio não tem ação, porque só adultos geram |

Na rodada, a IDF-P-37 e a IDF-P-38 tinham os números 33 e 34, que a `main` deu depois a perguntas da r33. Foram renumeradas na revisão do PR 616 (DIV-1344); os arquivos da rodada guardam os números antigos.

O código do web começa depois desta ata, num PR próprio (`DEC-313`). Android e iPhone usam o mesmo protótipo quando construírem a tela.
