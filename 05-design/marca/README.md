---
id: DESIGN-MARCA
status: proposto
deriva_de: [00-visao/proposta-de-valor, 05-design/_arquivo/backup-claude-artifacts/design-system/README, 99-temp/brief-iteracao-4 (decisão 1: domínio)]
afeta: [app-android, app-ios, web-app, web-admin-app, landing-page, 05-design/design-system]
atualizado: 2026-12-19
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
| Símbolo | **Quatro blocos** (ADR-0080, opção A, escolhida em 2026-12-17): recorte da arte da marca, com sálvia, rosé, abeto e nogueira, sem letra. | [Logotipo](#logotipo), [`logotipo/`](logotipo/) |
| Logotipo | Símbolo, sem quadrado atrás, + "My Family Pal" em Fraunces 600, com versão para fundo escuro. | idem |
| Capa / ilustração | Blocos e discos com cantos grandes (sálvia, rosé, abeto, nogueira), padrão de "bolas" rosé | [`capa.html`](capa.html) |
| Ícone do app | O símbolo sobre creme `neutro-50`; no escuro, sobre `#1F241A`. Camadas e entregáveis por plataforma em [`plataformas.md`](../design-system/plataformas.md#52-ícone-do-app) | [`logotipo/icone-app.svg`](logotipo/icone-app.svg) |

## Logotipo

Decidido pelo responsável em 2026-12-17 (`DEC-574`, [ADR-0080](../../03-arquitetura/01-sistema/02-decisoes-adr/0080-logo-sem-a-letra-e-por-tema.md)): opção **A, "quatro blocos"**. O símbolo anterior, "F na bola rosé" (2026-12-08), está em [`_arquivo/`](_arquivo/2026-12-08-f-na-bola-rose/).

**Ideia.** É um pedaço da [capa](capa.html): quatro formas de tamanhos diferentes que se encaixam, cada uma de uma cor da casa.

| Arquivo | Uso |
|---|---|
| [`simbolo.svg`](logotipo/simbolo.svg) | Símbolo sozinho, sem fundo. Troca de cores com o tema (`prefers-color-scheme`) |
| [`simbolo-uma-cor.svg`](logotipo/simbolo-uma-cor.svg), [`simbolo-uma-cor-branco.svg`](logotipo/simbolo-uma-cor-branco.svg) | Uma cor: impressão e camada `monochrome` do Android |
| [`icone-app.svg`](logotipo/icone-app.svg), [`icone-app-escuro.svg`](logotipo/icone-app-escuro.svg), [`icone-app-tingido.svg`](logotipo/icone-app-tingido.svg) | Ícone do app em 1024 px, sem cantos (cada loja aplica a máscara). O tingido é só do iOS |
| [`web/`](logotipo/web/) | `apple-touch-icon.png` (180 px) e `icon-192.png`/`icon-512.png` (*maskable*, no manifest do web-app), exportados do `icone-app.svg` com `node codigo/apps/web-app/tooling/export-icons.mjs` |
| [`favicon.svg`](logotipo/favicon.svg) | Favicon, claro e escuro no mesmo arquivo |
| [`logotipo-horizontal.svg`](logotipo/logotipo-horizontal.svg), [`logotipo-horizontal-escuro.svg`](logotipo/logotipo-horizontal-escuro.svg) | Símbolo + nome, sobre fundo claro e sobre fundo escuro ou a faixa da marca |

**Construção** (grade de 48 unidades):

| Elemento | Posição e tamanho | Claro | Escuro |
|---|---|---|---|
| Bloco sálvia | x 6, y 6, 17 × 21, canto 4,5 | `salvia-700` | `salvia-400` |
| Disco rosé | centro 33,5 e 14,5, raio 8,5 | `rose-400` | `rose-300` |
| Bloco abeto | x 25, y 25, 17 × 17, canto 4,5 | `abeto-500` | `abeto-300` |
| Bloco nogueira | x 6, y 29, 17 × 13, canto 4,5 | `nogueira-500` | `nogueira-300` |

| Regra | Valor |
|---|---|
| No ícone | Desenho em 78% da grade, centrado |
| No logotipo e sozinho | Desenho em 110% da grade, centrado |
| Respiro | Pelo menos 1/4 da altura do símbolo em volta, sem texto nem outra imagem |
| Tamanho mínimo | Ícone e favicon a partir de 16 px; logotipo com nome a partir de 24 px de altura |

**Contraste** (forma gráfica; logotipo não tem mínimo no WCAG): sobre o creme, de 2,72:1 (disco rosé) a 7,28:1; no escuro, de 5,04:1 a 7,29:1 sobre o ícone; sobre a faixa da marca (`salvia-700`), de 2,52:1 (bloco sálvia) a 3,65:1.

**Cores.** O símbolo é ilustração de marca, então usa primitivos, como a capa. O rosé em área grande é uma **exceção só da marca**: na interface ele continua apenas acento (`accent-*`), nunca em botão, erro, aviso ou avatar.

**Não fazer:** pôr o símbolo claro sobre o quadrado `bg-brand` (o bloco sálvia some); trocar a ordem ou a cor dos blocos; pôr letra dentro; usar o latão em qualquer parte; esticar, girar ou contornar; aplicar sombra ou degradê; colocar sobre foto.

**Siglas.** O símbolo não tem letra, e a regra do nome continua: "MFP" é prefixo técnico e não aparece para o público.

## Perguntas em aberto

1. ~~Logotipo e ícone do app definitivos~~: respondida em 2026-12-08 (K3) e trocada em 2026-12-17 pelos quatro blocos (ADR-0080); ver [Logotipo](#logotipo). Falta, se o responsável quiser, um refinamento por designer (espaçamento do nome, versão própria para 16 px).
2. ~~Variante sobre fundo escuro e versão monocromática~~: respondida em 2026-12-08, arquivos em [`logotipo/`](logotipo/).
3. ~~Nome em outros idiomas~~: o nome "My Family Pal" já é em inglês e não é traduzido (en-US é o mercado primário, PQ-001); falta só confirmar a tradução da assinatura (ver [`02-requisitos-nao-funcionais/01-sistema/internacionalizacao`](../../02-requisitos-nao-funcionais/01-sistema/internacionalizacao/README.md)).
4. Registro de marca e verificação de disponibilidade do nome nas lojas (Google Play, App Store).
5. A foto da cozinha (Ideal Home) é referência interna; trocar por foto própria ou licenciada antes de qualquer material público.
