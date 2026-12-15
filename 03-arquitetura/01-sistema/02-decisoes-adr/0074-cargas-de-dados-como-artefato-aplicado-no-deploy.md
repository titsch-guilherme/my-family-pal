---
id: ADR-0074
status: aprovado
deriva_de: [98-prompt/2026-12-14-022-primeiro-round-de-melhorias.md, 08-governanca/backlog/README.md (BL-APP-CARGA-01, BL-ALI-CARGA-01, BL-SAU-CARGA-01, BL-ALI-CARGA-02), ADR-0046, ADR-0047, ADR-0067, ADR-0009, ADR-0020, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos (RF-ALI-ALIMENTO-017, RN-ALI-ALIMENTO-019), 01-requisitos-funcionais/_artefatos/catalogo-de-exercicios]
afeta: [servico-alimentacao, servico-saude, codigo/infra, codigo/ferramentas-de-carga, app-android, app-ios, web-app, 01-requisitos-funcionais/_artefatos/catalogo-de-exercicios, 07-devops/ci-cd]
atualizado: 2026-12-14
aprovado_em: 2026-12-14   # revisão holística (02-alimentacao)
---

# ADR-0074 — Cargas de dados como artefato versionado aplicado no deploy

Detalha o item 1 do [ADR-0046](0046-catalogo-base-de-alimentos-fontes-e-licencas.md) ("carregado de um artefato gerado uma vez a partir das fontes") e responde a pergunta 2 dele (tamanho da carga). Vale para os três catálogos base pedidos no primeiro round de melhorias (`DEC-520`): alimentos, exercícios e receitas.

## Contexto

- O backoffice ainda não existe em código (EP-11), e o responsável quer as cargas iniciais **sem backoffice**, como artefato aplicado no deploy (pedido de 2026-12-14).
- Hoje há três jeitos diferentes, nenhum serve para a carga real:
  - **Alimentos:** `servico-alimentacao/seed/base-catalog.json` tem 7 itens sintéticos, gravados à mão por `scripts/load-base-catalog.ts` na partição `CATALOG#base`; o script recusa `prod`. O lado de consulta lê a partição inteira para a memória e busca nela (`DynamoWriteModelSource`), o que funciona com 7 itens e não com centenas de milhares.
  - **Exercícios:** os 45 exercícios de `ART-EXERCICIOS` são importados no build do `servico-saude` e copiados para os apps (recurso do Android, Swift do iOS, `exercises-catalog.generated.ts` do web).
  - **Receitas:** não há catálogo base; só receitas da família.
- **Tamanhos, em ordem de grandeza** (o script de geração informa os números exatos): USDA Foundation e SR Legacy, cerca de 8 mil genéricos; USDA Branded Foods, cerca de 450 mil produtos com GTIN e CSV de alguns GB; Open Food Facts vendidos nos EUA com valores completos, da ordem de 100 a 300 mil. O free-exercise-db tem cerca de 870 exercícios (JSON de ~1 MB); a planilha de receitas, dezenas a centenas de linhas.
- Restrições: sem VPC nem custo fixo (ADR-0005, `RNF-CUSTOS-002`; OpenSearch fica fora pelo custo mínimo), nenhum dado simulado em `dev` ou `prod` (ADR-0067), deploy de `prod` só com aprovação (ADR-0009), dados da família nunca saem (`RNF-PRIV-004`).

## Decisão

1. **Uma carga é um artefato versionado, gerado por script a partir de fontes fixas.** Cada catálogo tem um gerador em `codigo/ferramentas-de-carga/<catalogo>/` (TypeScript, ADR-0016) que lê uma versão **fixa** de cada fonte (release do USDA, dump datado do Open Food Facts, commit do free-exercise-db, exportação da planilha) e produz:
   - os dados em **JSON Lines** (um item por linha, ordenado por id), no formato do contrato do catálogo base do serviço dono, já validado contra o schema;
   - um **manifesto** (`manifesto.json`): id do catálogo, versão do artefato (`AAAA-MM-DD.N`), fontes com versão e licença, contagem por partição, SHA-256 de cada arquivo e do conjunto.
   O gerador é determinístico: a mesma entrada gera os mesmos bytes. Ele roda na máquina de quem prepara a carga, nunca no pipeline nem em `prod`.
2. **Onde o artefato mora depende do tamanho.**
   - **Pequeno (até 5 MB comprimido): no git**, ao lado do manifesto. Exercícios e receitas entram aqui.
   - **Grande: no S3**, num bucket de artefatos de carga na conta `mfp-shared` (versionado, criptografado, só leitura para os papéis de deploy de `dev` e `prod`). No git ficam só o manifesto, com o hash e a chave do objeto, e o gerador. Alimentos entram aqui.
   Em ambos os casos o manifesto no git é a fonte da verdade: o deploy recusa um objeto cujo hash não bate.
3. **O deploy aplica a carga, de forma idempotente.** Um passo do pipeline, depois do deploy do serviço dono, roda o aplicador do catálogo: uma Lambda de uma execução por versão (sem servidor fixo), chamada pelo workflow com o papel de deploy do ambiente. Regras:
   - O serviço guarda a **versão aplicada** de cada catálogo. Se o manifesto do commit tem a mesma versão, o passo não faz nada.
   - Com versão nova, o aplicador grava só os itens **novos ou alterados** (compara o hash de cada item) e marca como `inactive` os que saíram, nunca apagando: diário, receitas e treinos que apontam para eles continuam válidos (`RN-ALI-ALIMENTO-003`, `RN-SAU-EXERCICIO-001`, ADR-0047).
   - Em `dev` aplica no merge; em `prod`, no deploy aprovado pelo responsável. Os dois ambientes recebem **o mesmo artefato**; não há carga só de `dev`. A carga é dado real das fontes, não mock (ADR-0067); o `seed/base-catalog.json` sintético sai de `dev` e fica só no perfil local.
   - Uma carga interrompida é retomada do ponto em que parou na próxima execução (gravações por item, condicionais à versão).
4. **A carga convive com as correções do backoffice.** Cada item do catálogo base tem `origem` (`carga` ou `backoffice`) e versão. O aplicador **nunca sobrescreve um item cuja versão atual veio do backoffice** (`RF-BKO-CATBASE-*`, ADR-0046 item 6): ele registra o conflito num relatório da carga, e o operador decide no backoffice. Quando o backoffice existir, ele importa versões novas das fontes pelo mesmo gerador e o mesmo aplicador; o artefato continua sendo o caminho de uma carga em lote.
5. **Busca e leitura de código em catálogos grandes.** A busca por nome não lê a partição inteira:
   - o **código de barras** é uma leitura direta por GTIN (chave no DynamoDB), para qualquer tamanho;
   - a **busca por nome** usa um índice de texto gerado junto com o artefato (SQLite com FTS5: id, nomes em en-US e pt-BR, marca, categoria, fonte; **trocado por MiniSearch em memória, com ordem por relevância, no [ADR-0075](0075-relevancia-na-busca-do-catalogo-base-de-alimentos.md)**), guardado no S3 com o hash no manifesto. A Lambda de consulta baixa o índice para o `/tmp` na primeira chamada e o reaproveita enquanto viver; o detalhe do item vem do DynamoDB. O índice muda a cada versão aplicada (e, no futuro, a cada lote de correções do backoffice).
   Catálogos pequenos (exercícios, receitas) continuam carregados na memória da Lambda.
6. **Tamanho da carga de alimentos (pergunta 2 do ADR-0046).** Entram todos os genéricos do USDA (Foundation e SR Legacy), os produtos do Branded Foods com GTIN e os produtos do Open Food Facts vendidos nos EUA com energia, proteína, carboidrato e gordura preenchidos, na partição `open-food-facts`. O gerador descarta produtos sem nome, com valores impossíveis (soma de macros acima de 100 g por 100 g) ou duplicados por GTIN dentro da mesma fonte. Quando um GTIN existe nas duas fontes, ficam os dois itens, cada um na sua partição, e o leitor de código mostra primeiro o do USDA (ADR-0046 item 3).
7. **Exercícios: o catálogo inicial passa a ser gerado do free-exercise-db** (Unlicense, domínio público), fixado num commit. O gerador:
   - mapeia músculos, equipamento e tipo de registro para as listas fechadas de `ART-EXERCICIOS`; exercício que não encaixa entra como `inactive` e vai para o relatório;
   - **mantém os 45 exercícios atuais**, com os ids, nomes e passos curados; o que já existe no free-exercise-db é ligado ao id atual, nunca o contrário;
   - gera nomes, sinônimos e passos em pt-BR por tradução automática, marcada no item (`translation: machine`) até alguém revisar;
   - **não traz as imagens** do repositório: fotos de terceiros seguem fora (`SAU-P-17`), e a ilustração continua `null` até o desenho próprio.
   O arquivo gerado substitui `catalogo-de-exercicios.json` (pequeno, no git) e passa pela revisão do módulo 03 como qualquer mudança do artefato. Os apps continuam embutindo o catálogo gerado (os geradores atuais do Android, iOS e web leem o mesmo arquivo).
8. **Receitas (lote 3, `BL-ALI-CARGA-02`)** seguem o mesmo desenho: artefato pequeno no git, partição `CATALOG#recipes-base` no `servico-alimentacao`, ingredientes ligados a itens do catálogo base de alimentos (por isso o lote depende da carga de alimentos), receitas que nunca entram numa família sozinhas. O RF e as regras saem na rodada do lote 3.

## Alternativas consideradas

- **Tudo no git:** simples e revisável, mas o Branded Foods e o Open Food Facts somam centenas de MB comprimidos; o repositório inteiro ficaria pesado para sempre. Fica só para os pequenos.
- **Git LFS:** guarda o arquivo grande fora do histórico, mas tem cota e custo de banda no GitHub e deixa a CI dependente dele; o S3 já existe e tem custo desprezível.
- **Carga pelo serviço na primeira subida** (como diz hoje o terceiro cenário do `RF-ALI-ALIMENTO-017`): mistura a carga com o caminho de cada requisição e não tem lugar claro para a aprovação de `prod`. Trocada pelo passo de deploy.
- **Importação nativa do DynamoDB a partir do S3:** cria só tabela nova; não serve para uma tabela que já tem dados da família.
- **OpenSearch para a busca:** melhor relevância, mas custo fixo mínimo muito acima do orçamento de `dev` e `prod`.
- **Imagens do free-exercise-db:** dariam ilustração a todos os exercícios, mas contrariam a decisão de não usar fotos de terceiros (`SAU-P-17`).

## Consequências

- **Positivas:** uma forma só de levar dados de catálogo para `dev` e `prod`; a mesma carga nos dois ambientes; aplicação repetível e auditável pelo manifesto; nada de backoffice para a primeira versão; busca que cresce com o catálogo sem custo fixo.
- **Negativas:** um bucket e uma Lambda de carga a mais; o índice de busca precisa ser regerado a cada versão; a primeira consulta depois de uma Lambda nova baixa o índice (estimativa: dezenas a poucas centenas de MB, cerca de 1 a 3 s, medido na implementação contra `RNF-DESEMP-*`); tradução automática dos exercícios até a revisão humana.
- **A mudar junto:** o terceiro cenário do `RF-ALI-ALIMENTO-017` e a `RN-ALI-ALIMENTO-019` (a carga é aplicada no deploy, e pode haver versões novas enquanto o backoffice não existe); o README de `ART-EXERCICIOS` (origem gerada); `07-devops/ci-cd` (passo de carga); `load-base-catalog.ts` passa a recusar também `dev`.

## Perguntas em aberto

1. **Tradução dos exercícios:** tradução automática marcada (proposta) ou revisão humana antes de ir para `prod`? → PQ-355.
2. **Índice de busca no `/tmp`** (proposta) ou num serviço gerenciado se o tempo da primeira consulta passar da meta? Medir na implementação; sem pergunta nova até lá.
