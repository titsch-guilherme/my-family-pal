---
status: ativo
resumo: "Produtos de marca do Open Food Facts (CAR-02, módulo 02): os requisitos aprovados cobriam a carga, mas não o que a pessoa vê; `RF-ALI-ALIMENTO-020` e as duas telas foram aprovados na rodada r25 (DEC-1710)"
---
# 2026-12-24: Produtos de marca do Open Food Facts (CAR-02)

- Pedido: coordenador, a partir da pergunta do Guilherme sobre os itens de feedback sem dono (2026-12-24 20:52 UTC).
- **O que já estava aprovado:** gerar e aplicar a carga (`RF-ALI-ALIMENTO-017`, `RN-ALI-ALIMENTO-019`, ADR-0046, ADR-0074 item 6), com o Open Food Facts em partição própria e só com produtos vendidos nos EUA.
- **O que faltava:**
  - o detalhe do alimento diz "Fonte: USDA FoodData Central (domínio público)." para todo item do catálogo base; um produto do Open Food Facts sairia com a fonte errada, contra o ADR-0046 e a ODbL;
  - a `RN-ALI-ALIMENTO-019` manda traduzir o nome de todo item, o que não serve para produto de marca;
  - a `RN-ALI-ALIMENTO-006` diz que o código é único no catálogo base, e o ADR-0074 guarda os dois itens quando o código existe nas duas fontes;
  - nada dizia o que fazer com alérgeno não declarado ou "pode conter", nem como oferecer a cópia adaptada que a ODbL pede.
- **Proposta:** `RF-ALI-ALIMENTO-020`, `RN-ALI-ALIMENTO-022`, estado `detalheMarca` em `Alimentos` e `AdicionarAlimento`, perguntas ALI-P-52 a ALI-P-55 (PQ-1710 a PQ-1713). Nenhum RF ou regra aprovado foi editado.
- Faixa desta frente: 1710 a 1719 para DEC, DIV e PQ. A rodada é a r25 porque a r23 e a r24 estão em branches abertas dos itens da alimentação.
- **Medida do índice de busca** (ADR-0075 pede medir antes do catálogo grande), com nomes sintéticos somados aos 8.157 itens atuais, no contêiner da nuvem: 100 mil produtos dão 22 MB de índice, 274 MB de memória e 0,5 s para abrir; 200 mil dão 42 MB, 402 MB e 0,9 s, com a busca mais ampla ("ch") em 36 ms. Cabe em memória, mas a Lambda de consulta (512 MB) precisa subir. Repetir com os nomes reais.
- **Depois da aprovação:** textos no catálogo, campo da fonte em `GetFood`, specs, gerador e bucket da carga (o artefato passa de 5 MB, ADR-0074 item 2), aplicação e web; Android e iOS no Mac. O Branded Foods do USDA, também aprovado na `RN-ALI-ALIMENTO-019`, vem num PR seguinte.
- O PR fica em rascunho até a aprovação: com as duas telas reabertas, a checagem de specs do ci-docs falha.
- **Aprovação:** o Guilherme aprovou a r25 inteira em 2026-12-24 21:04 UTC (cartão "Aprovar tudo": os 10 itens com as 4 sugestões, carga primeiro só em `dev`). Registro na DEC-1710.
- **Carga e serviço (DEC-1711, a revisar):** `extrair.ts` e `gerar.ts`, workflow `publicar-carga`, bucket `mfp-shared-loads`, tabela e função de carga próprias, índice próprio na consulta e `dataSource` em `GetFood`. Tudo atrás de `brandedFoods`, só em `dev.ts`.
- **Fonte dos valores:** o CSV do Open Food Facts mistura valores declarados e estimados pelos ingredientes; só o JSONL separa os dois. Por isso o gerador lê o JSONL (14 GB).
- **Medido com o arquivo inteiro de 2026-12-24**, no contêiner da nuvem: 4.982.859 produtos na fonte, 1.017.687 vendidos nos EUA, 721.930 na carga (46 MB) e índice de 10,5 MB. Extrair levou 10 min e gerar, 1 min. O índice abre em cerca de 0,1 s, com 41 MB de memória; a busca mais ampla ("ch") leva 29 ms. A função de carga usou 511 MB com um DynamoDB falso, e cada item cabe em 1 KB. Falta medir na AWS.
- Mais da metade dos produtos (381.788) fica na categoria "outros", porque a fonte não traz a categoria deles.
- **Ordem para ligar em dev:** deploy da `mfp-shared` (`deploy-platform`, `target: shared`, com o ok do Guilherme), `publicar-carga`, PR com o manifesto. Sem o manifesto a função de carga não faz nada e a busca segue só com os genéricos.
- **Junção com a main (PRs 597 e 611):** a consulta do backoffice sobre os dados da família também busca alimentos, então usa a mesma composição do catálogo e vê os produtos de marca. A função dela não podia ler as mudanças do catálogo base (`dynamodb:Query` em `CATALOG#*`), que a busca lê desde o PR 597: a permissão foi somada aqui.
- **Pendência da revisão do PR 612:** a carga já deixa de fora código com dígito verificador errado (`validGtin`). O código de exemplo do `RF-ALI-ALIMENTO-020` e o texto da `RN-ALI-ALIMENTO-006` ficam para a próxima rodada do 02.
- **Web (2026-12-25):** textos `foods.sourceOff` e `foods.sourceOffVerified` no catálogo (DIV-1711), a linha da fonte nos dois detalhes, "Alérgenos não informados" mesmo quando a fonte conhece a dieta, e nenhum selo de dieta em produto de marca. 156 capturas comparadas, todas acima de 95%, e a cópia da família em captura própria. Android e iPhone adiados pela DEC-1712.
