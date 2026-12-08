---
id: DESIGN-MARCA
status: proposto
deriva_de: [00-visao/proposta-de-valor, 05-design/_arquivo/backup-claude-artifacts/design-system/README, 99-temp/brief-iteracao-4 (decisão 1: domínio)]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, 05-design/design-system]
atualizado: 2026-12-08
---

# marca

Nome, domínio, identidade visual e tom de voz do My Family Pal. Cores, tipografia e componentes ficam no [design system](../design-system/README.md); aqui fica o que é **da marca**.

| Arquivo | O que é |
|---|---|
| [`capa.html`](capa.html) | Capa da marca (adaptada do artefato do Claude, com tokens `--mfp-*`), símbolo e logotipo, nos temas claro e escuro. |
| [`logotipo/`](logotipo/) | Arquivos do símbolo, do logotipo e do ícone do app (SVG, letras em curvas). Regras em [Logotipo](#logotipo). |

## Nome e domínio

| Item | Valor |
|---|---|
| Nome | **My Family Pal** (sempre assim: três palavras, iniciais maiúsculas; não abreviar como "MFP" para o público — "MFP" é só prefixo técnico, ex. `--mfp-*`) |
| Domínio oficial | **`my-family-pal.com`** (landing em `my-family-pal.com`; `www` redireciona para o apex) |
| Web-app | `my-family-pal.com/app` |
| Convite | `my-family-pal.com/invite/{token}` |
| Backoffice | `admin.my-family-pal.com` (uso interno, sem marca pública) |
| Assinatura | "A rotina da família, num só lugar." |

O mapa completo de domínio e ambientes está em [`03-arquitetura/01-sistema/07-infraestrutura`](../../03-arquitetura/01-sistema/07-infraestrutura/README.md). Em textos para o público, escreva o domínio sem `https://` e sem `www`.

## Essência

Feito para quem cuida da rotina da casa: alimentação, saúde e o assistente, num app **calmo e quente**. A paleta vem de uma cozinha de armários verde-sálvia com puxadores de latão e de uma árvore de abeto com bolas rosé (fotos em [`../design-system/referencias/`](../design-system/referencias/)).

| Atributo | Quer dizer | Não quer dizer |
|---|---|---|
| Calmo | Pouca coisa por tela, cores suaves, frases curtas | Sem graça ou vazio |
| Quente | Cremes e madeira, nomes da família, "você" | Infantil ou fofo demais |
| Confiável | Números com unidade, estados sempre escritos, confirmação antes de agir | Técnico ou burocrático |
| Prático | Uma ação principal por tela, o assistente resolve por conversa | Apressado ou mandão |

## Tom de voz

Base: "Fundamentos de conteúdo" do artefato de design system ([backup](../_arquivo/backup-claude-artifacts/design-system/README.md)).

1. **Idiomas: en-US e pt-BR desde o início** (ver [`../design-system/internacionalizacao.md`](../design-system/internacionalizacao.md)); as regras abaixo valem para os dois (versão em inglês na seção seguinte). Em pt-BR: português do Brasil, frases curtas.
2. **Imperativo nas ações:** "Salvar metas", "Compartilhar convite", "Adicionar à família". Nunca "Clique aqui" ou "OK".
3. **Trate a pessoa por "você".** O assistente também fala com "você" e se refere aos membros pelo nome.
4. **Nomes que a família usa:** "Jantar", "Treino A", "Meta de proteína", "Lia" — não "Refeição 3" ou "Usuário 4".
5. **Sem emoji** como ornamento, em nenhum canal (app, notificação, mensagem de convite).
6. **Estados sempre com palavra:** "Ativo", "Pendente", "Dependente", "Aceito", "Falhou", "Rascunho". A cor nunca é o único sinal.
7. **Números com unidade:** "620 kcal", "28 g de proteína", "54,2 kg". Formatos do idioma e da unidade de medida escolhida pela pessoa (métrico/imperial): em pt-BR, vírgula decimal e "6 de dezembro"; em en-US, ponto decimal e "December 6".
8. **Erros dizem o que fazer:** "Falta o final do endereço, como .com." em vez de "E-mail inválido". Sem códigos técnicos.
9. **Sem culpa nem pressão** em saúde e alimentação: "Você está 0,8 kg mais perto do objetivo", nunca "Você falhou na meta".
10. **Privacidade dita com clareza** quando o assunto é saúde ou dependentes: "Só você e os administradores veem os dados da Lia."

### Voice and tone (en-US)

Guideline, not a full translation: the same personality in both languages. Strings are written natively in each language, never machine-translated word for word.

1. **American English**, short sentences, plain words.
2. **Imperative verbs on actions:** "Save goals", "Share invite", "Add to family". Never "Click here" or "OK".
3. **Address people as "you".** The assistant also says "you" and uses members' first names.
4. **Names the family uses:** "Dinner", "Workout A", "Protein goal", "Lia", not "Meal 3" or "User 4".
5. **No emoji** as decoration, in any channel.
6. **States always in words:** "Active", "Pending", "Dependent", "Accepted", "Failed", "Draft". Color is never the only signal.
7. **Numbers with units**, in the unit the person chose: "620 kcal", "28 g of protein", "119.5 lb" or "54.2 kg". Decimal point and "December 6".
8. **Errors say what to do:** "The address is missing the ending, like .com." instead of "Invalid email". No technical codes.
9. **No guilt or pressure** about health and food: "You're 0.8 lb closer to your goal", never "You missed your goal".
10. **Say privacy plainly** for health or dependents: "Only you and the administrators can see Lia's data."
11. Tagline: "The family routine, all in one place." (provisional; "My Family Pal" is never translated.)

### Exemplos


| Situação | Assim | Não assim |
|---|---|---|
| Botão de convite | Compartilhar convite | Enviar convite agora! |
| Convite expirado | Este convite não está mais disponível. Peça a quem enviou o link para compartilhar um novo convite. | Erro: token inválido. |
| Sucesso | Convite pronto para Pedro. | Operação realizada com sucesso! |
| Vazio | Ainda não há receitas da família. Adicione a primeira ou peça ao assistente. | Nenhum item encontrado. |
| Assistente | Pronto. Usei 14 receitas do catálogo, sem peixe. | Como um modelo de IA, eu… |

O tom específico do assistente está em [`../conversa-com-assistente/README.md`](../conversa-com-assistente/README.md).

## Identidade visual

| Elemento | Regra | Onde |
|---|---|---|
| Cor da marca | Sálvia escura `salvia-700` (`#4A5539`) em faixas e identidade (`bg-brand`, texto `text-on-brand`) | [design system](../design-system/README.md#regras-de-uso) |
| Cor das ações | Abeto `abeto-600` (claro) / `abeto-300` (escuro). Não é cor da marca. Até 2026-12-07 era rosé. | idem |
| Acento | Rosé `accent-*` (`rose-100`/`rose-800`; no escuro `rose-900`/`rose-200`) para favoritas e conquistas; nunca em botão | idem |
| Tipografia | Fraunces 600 no nome e nos títulos; DM Sans no resto (SIL OFL 1.1) | idem |
| Símbolo | **"F na bola rosé"** (opção K3, escolhida em 2026-12-08): F de Family em Fraunces 600, sálvia escura, dentro de um disco rosé, que é a bola da árvore de abeto. | [Logotipo](#logotipo), [`logotipo/`](logotipo/) |
| Logotipo | Símbolo sobre o quadrado `bg-brand` + "My Family Pal" em Fraunces 600, com versão para fundo escuro. | idem |
| Capa / ilustração | Blocos e discos com cantos grandes (sálvia, rosé, abeto, nogueira), padrão de "bolas" rosé | [`capa.html`](capa.html) |
| Ícone do app | O símbolo sobre fundo sálvia `salvia-700`; camadas e entregáveis por plataforma em [`plataformas.md`](../design-system/plataformas.md#52-ícone-do-app) | [`logotipo/icone-app.svg`](logotipo/icone-app.svg) |

## Logotipo

Decidido pelo responsável em 2026-12-08: opção **K3, "F na bola rosé"**, escolhida num estudo de 15 caminhos e 10 variações (símbolos de casa, mesa, bolas, abeto, janela, folha, monogramas e ligaduras MFP). As regras de construção abaixo foram propostas junto com a escolha e entram na revisão deste documento.

**Ideia.** O F é a palavra do meio do nome, Family, escrito na própria fonte da marca. A bola rosé vem da árvore de abeto que deu a paleta: a família como algo querido, guardado. Letra escura em bola rosé evita a leitura de "letra clara num quadrado", comum em ícones de redes sociais.

| Arquivo | Uso |
|---|---|
| [`simbolo.svg`](logotipo/simbolo.svg) | Símbolo sozinho (disco rosé e F), sem fundo |
| [`simbolo-uma-cor.svg`](logotipo/simbolo-uma-cor.svg), [`simbolo-uma-cor-branco.svg`](logotipo/simbolo-uma-cor-branco.svg) | Uma cor: o disco vira anel. Impressão em uma cor, camada `monochrome` do Android, aparência tingida do iOS |
| [`icone-app.svg`](logotipo/icone-app.svg), [`icone-app-escuro.svg`](logotipo/icone-app-escuro.svg) | Ícone do app em 1024 px, sem cantos (cada loja aplica a máscara) |
| [`favicon.svg`](logotipo/favicon.svg) | Favicon com fundo `salvia-700` (claro) ou `salvia-800` (escuro, por `prefers-color-scheme`) |
| [`logotipo-horizontal.svg`](logotipo/logotipo-horizontal.svg), [`logotipo-horizontal-escuro.svg`](logotipo/logotipo-horizontal-escuro.svg) | Símbolo + nome, sobre fundo claro e sobre o fundo escuro do app |

**Construção** (grade de 48 unidades):

| Elemento | Regra |
|---|---|
| Disco | Raio 18, centrado; `rose-300` (`#D9A39B`) |
| Letra | "F" em Fraunces SemiBold (600, tamanho óptico 28), corpo 27, linha de base em y = 33,6, centrada; `salvia-800` (`#384129`). Nos arquivos a letra está em curvas, sem depender da fonte instalada |
| No ícone | O símbolo ocupa 62% do lado, centrado, sobre `salvia-700` (`#4A5539`); no escuro, `#1F241A` |
| No logotipo | Quadrado com cantos de 22,5% do lado + 12 unidades de espaço + "My Family Pal" com altura de 28 para um quadrado de 46 |
| Respiro | Pelo menos 1/4 da altura do símbolo em volta, sem texto nem outra imagem |
| Tamanho mínimo | Ícone e favicon a partir de 16 px; logotipo com nome a partir de 24 px de altura |

**Contraste:** F sobre o disco, 4,94:1; disco sobre `salvia-700`, 3,65:1 (forma gráfica, mínimo 3:1); disco sobre o ícone escuro, 7,29:1.

**Cores.** O símbolo é ilustração de marca, então usa primitivos (`rose-300`, `salvia-800`, `salvia-700`), como a capa. O rosé em área grande é uma **exceção só da marca**: na interface ele continua apenas acento (`accent-*`), nunca em botão, erro, aviso ou avatar.

**Não fazer:** trocar a fonte do F; usar F claro sobre fundo colorido sem o disco; usar o rosé no F ou o latão em qualquer parte; esticar, girar ou contornar o símbolo; aplicar sombra ou degradê; colocar o símbolo sobre foto sem o quadrado `bg-brand`.

**Siglas.** O símbolo usa só o F; a regra do nome continua: "MFP" é prefixo técnico e não aparece para o público.

## Perguntas em aberto

1. ~~Logotipo e ícone do app definitivos~~: respondida em 2026-12-08, opção K3 ("F na bola rosé"); ver [Logotipo](#logotipo). Falta, se o responsável quiser, um refinamento por designer (espaçamento do nome, versão própria para 16 px).
2. ~~Variante sobre fundo escuro e versão monocromática~~: respondida em 2026-12-08, arquivos em [`logotipo/`](logotipo/).
3. ~~Nome em outros idiomas~~: o nome "My Family Pal" já é em inglês e não é traduzido (en-US é o mercado primário, PQ-001); falta só confirmar a tradução da assinatura (ver [`02-requisitos-nao-funcionais/01-sistema/internacionalizacao`](../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md)).
4. Registro de marca e verificação de disponibilidade do nome nas lojas (Google Play, App Store).
5. A foto da cozinha (Ideal Home) é referência interna; trocar por foto própria ou licenciada antes de qualquer material público.
