---
status: ativo
data: 2026-12-30
atualizado: 2026-12-30
pedido: 98-prompt/2026-12-30-aviso-de-varios-itens-android.md
resumo: "Android: aviso único de restrição em Registrar N itens e em Comi o planejado (DIV-2472, DEC-2544) e o singular 1 porção (DIV-2473), com testes, capturas e jornadas 11 e 28"
---
# 2026-12-30: aviso de vários itens no Android

- **Feito:** `DiaryUseCases.conflicts` lê as restrições e todos os itens antes de gravar; `RestrictionDialog` mostra um aviso só. Usado em "Registrar N itens" (RF-ALI-DIARIO-017 C03 e C04) e em "Registrar tudo" (RF-ALI-DIARIO-006 C07). Um item só mantém o aviso de um item. Leitura que falha não grava e mostra o erro.
- **Também mudou:** "Quanto?" passa a avisar da dieta, como no web, e "Registrar" usa a quantidade do fim da espera.
- **Item mudado durante a leitura:** vale o que está escolhido quando a leitura acaba; se um item novo entrou, ele também é lido.
- **Receita apagada depois do cardápio:** os ingredientes da cópia do cardápio dizem o que ela contém. Sem conseguir ler um deles, nada é gravado.
- **Limite do C07:** o cardápio tem um prato por refeição (`DEC-2362`). O aviso com dois itens é provado nos testes de tela (`RnAliDiario012VariosTest`); a jornada 28 prova o de um item.
- **Jornadas 11 e 28:** os passos novos são só do Android, com o nome das jornadas igual, para não vencer as do iPhone.
- **Um item só:** cinco textos no singular ("Registrar 1 item"), aprovados pelo Guilherme em 2026-12-30 (`DIV-2475`). O iPhone e o web levam os deles depois.
- **"Gerar cardápio" (`DIV-2581`):** a frase com as restrições da mesa só aparece depois de ler as de todos; carregando ou com falha, não aparece, e abrir de novo lê outra vez. Regra do coordenador, a confirmar pelo Guilherme na próxima rodada do 02.
- **Falta:** jornadas em aparelho, registros de validação e o PR, depois do PR 1019, do PR do web e do gate da Saúde.

## Junção com o web e abertura do PR (noite de 2026-12-30)

- PR 1047, em rascunho até as 13 jornadas voltarem de 38bfa48a74 (lista em `avisos-android/LISTA.md`, nos arquivos do projeto). O app e os roteiros não mudaram depois desse SHA.
- `DIV-2581`: sem a lista de membros, que chega vazia quando a leitura falha, "Gerar cardápio" também não diz que não há restrições; ao abrir de novo, lê outra vez.
- RF-ALI-DIARIO-019 revalidado nas três plataformas: no iPhone, sem impacto, com o motivo por critério (a tela só ganhou o aviso e a ordem dos macros).
- `DIV-2582` (restrição não lida na troca de receita e no passo a passo) fica para o PR seguinte.
- **Sair durante a leitura (achado da revisão do PR 1047):** abrir "Quanto?", "Calorias rápidas", o leitor, "Cadastrar", o descarte ou "Trocar", ou mudar a refeição, desiste do registro que ainda lia as restrições (`FoodsBaseViewModel.giveUp`). A resposta atrasada não grava, não avisa e não mostra erro. O que já começou a gravar segue. Escolher ou tirar um item com o botão dele, sem sair, continua valendo no fim da leitura.
