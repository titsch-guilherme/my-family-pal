---
id: ADR-0046
status: proposto
deriva_de: [01-requisitos-funcionais/02-alimentacao (ALI-P-12, ALI-P-32; RF-ALI-ALIMENTO-001, -002, -009, -015), 01-requisitos-funcionais/05-backoffice (RF-BKO-CATBASE-*), 08-governanca/backlog/perguntas-em-aberto.md (PQ-147), ADR-0018, ADR-0020]
afeta: [servico-alimentacao, web-admin-app, codigo/contratos/nutrition, 03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-alimentacao.md]
atualizado: 2026-12-12
---

# ADR-0046 — Catálogo base de alimentos: cópia própria e versionada, USDA FoodData Central como fonte inicial e Open Food Facts só com a licença resolvida

## Contexto

- A PQ-147 (decidida em 2026-12-07) diz que o catálogo base começa pelos alimentos dos EUA, com USDA FoodData Central e Open Food Facts como fontes candidatas; a fonte final e a manutenção pelo backoffice ficaram para a arquitetura (ALI-P-12).
- A revisão do módulo com referência no Lifesum (2026-12-12) acrescentou o selo de alimento verificado (`RF-ALI-ALIMENTO-015`, ALI-P-32), o leitor de código a partir do diário (`RF-ALI-DIARIO-004`) e nutrientes além dos macros (`RF-ALI-ALIMENTO-013`).
- **USDA FoodData Central** é de domínio público, publicada sob CC0 1.0; a USDA só pede que a fonte seja citada ([FoodData Central](https://fdc.nal.usda.gov/)). Cobre alimentos genéricos (Foundation, SR Legacy, FNDDS) e produtos de marca (Branded Foods, com código GTIN).
- **Open Food Facts** é licenciada pela ODbL (banco) e pela Database Contents License (conteúdo); a ODbL é *share-alike*: uma versão adaptada do banco usada publicamente precisa ser oferecida também sob a ODbL ([Open Food Facts, licença](https://openfoodfacts.github.io/openfoodfacts-server/api/tutorials/license-be-on-the-legal-side)). As fotos dos produtos são CC BY-SA.
- Os dados da família (alimentos próprios, diário) não podem ir para terceiros (`RNF-PRIV-004`).

## Decisão

1. **Cópia própria e versionada.** O catálogo base é uma tabela do `servico-alimentacao`, carregada por importação feita no backoffice (`RF-BKO-CATBASE-*`). O app e o assistente **nunca consultam a fonte em tempo real**: busca e código de barras leem só a cópia (sem latência nem limite de chamada de terceiros, e sem mandar o que a pessoa procura para fora).
2. **Fonte inicial: USDA FoodData Central.** Foundation e SR Legacy dão os genéricos (arroz, frango, banana); Branded Foods dá os produtos com GTIN para o leitor. A importação converte os nutrientes para os ids do `ART-NUTRIENTES` e os valores para 100 g ou 100 mL (ADR-0047). A tela de detalhe cita "Fonte: USDA FoodData Central".
3. **Open Food Facts fica de fora até decisão jurídica.** Misturar OFF com a cópia própria faria do catálogo base um banco derivado sob ODbL. Se entrar, entra como **banco separado**, publicado de volta sob ODbL, com atribuição "(c) colaboradores do Open Food Facts" e sem fotos de produto. Fica registrado como pergunta para a validação jurídica já adiada (PQ-050).
4. **Selo "Verificado".** É um campo do item do base marcado pelo operador do backoffice depois de conferir o rótulo ou a fonte; itens importados entram sem selo. Alimentos da família nunca têm selo (`RN-ALI-ALIMENTO-017`).
5. **Código não encontrado** não consulta fonte externa: oferece "Cadastrar este produto" (`RF-ALI-ALIMENTO-008`); o cadastro fica no catálogo da família e não volta para o base.
6. **Correções no base** criam uma nova versão do item; alimentos da família já vinculados não mudam (`RN-ALI-ALIMENTO-003`), e registros do diário e cardápios guardam os valores da época (ADR-0047).

## Alternativas consideradas

- **Consultar a API da fonte em tempo real:** sempre atualizado, mas leva a busca da pessoa para fora, depende do limite de chamadas e falha sem a fonte.
- **Open Food Facts como fonte principal:** mais produtos com código fora dos EUA, mas a ODbL obriga a publicar o banco derivado e não há revisão jurídica.
- **Base licenciada paga:** qualidade melhor, mas custo fixo antes de haver usuário; reavaliar se a cobertura do USDA não bastar.

## Consequências

- **Positivas:** sem custo de licença, sem dado de uso enviado a terceiros, busca rápida e previsível, selo com responsável claro.
- **Negativas:** cobertura de produtos fora dos EUA é fraca no começo; o backoffice precisa da importação e da revisão de itens. Produtos brasileiros dependem do cadastro da família até haver outra fonte.

## Perguntas em aberto

1. Open Food Facts como segundo banco, sob ODbL (depende de PQ-050).
2. Frequência de importação do Branded Foods (proposta: trimestral, conferida no backoffice).
