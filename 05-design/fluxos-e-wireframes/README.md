---
id: DESIGN-FLUXOS
status: aprovado
deriva_de: [98-prompt/2026-12-07-001-initial-review (terceira iteração), 01-requisitos-funcionais/01-identidade-e-familia, 05-design/prototipos/1-auth-e-convite]
afeta: [app-android, app-ios, web-app, landing-page, 05-design/prototipos]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# fluxos-e-wireframes

Fluxos de tela por módulo, com o estado de cada tela, os componentes do design system usados e a adaptação a telas grandes. A fonte de verdade do **comportamento** são os requisitos em `01-requisitos-funcionais`; aqui fica a **forma** (sequência de telas, hierarquia, componentes). Os protótipos navegáveis ficam em [`../prototipos/`](../prototipos/README.md).

| Fluxo | Módulo | Protótipo | Requisitos |
|---|---|---|---|
| [1. Entrada (splash, introdução, Google)](#1-entrada-splash--introdução--google--início) | Identidade e família | [`1-auth-e-convite`](../prototipos/1-auth-e-convite/README.md) | `RF-IDF-AUTH-001` a `009`, `RF-IDF-FAMILIA-001` |
| [2. Adicionar membro e convidar](#2-adicionar-membro-e-compartilhar-convite) | Identidade e família | `1-auth-e-convite` | `RF-IDF-CONVITE-001` a `008`, `RF-IDF-MEMBRO-001` a `004`, `RF-IDF-FAMILIA-002` |
| [3. Aceitar convite pelo link](#3-aceitar-convite-pelo-link) | Identidade e família | `1-auth-e-convite` | `RF-IDF-CONVITE-004`, `009` a `014` |
| Cardápio, receitas, alimentos, saúde, assistente | Alimentação, Saúde, Assistente | [`0-prototipo-inicial`](../prototipos/0-prototipo-inicial/README.md) | a documentar como fluxo (pendente) |

**Decisões do responsável incorporadas (2026-12-07):** PQ-020 convite de 7 dias, uso único, "Você aparecerá como {nome}" (editável depois no perfil); PQ-021 página `my-family-pal.com/invite/{token}` com lojas e "Continuar no navegador" e recuperação do convite após instalar; PQ-022 quem entra sem convite vê "Criar sua família" (login não cria família); PQ-023 uma família por conta nesta fase (o aceite oferece sair da atual); PQ-024 só administradores convidam e adicionam menores (promoção depois, no perfil; rebaixar/remover enquanto restar um administrador); PQ-025 todos os administradores são responsáveis por todos os menores; PQ-026 menor com conta vê os próprios dados e o cardápio e registra o próprio progresso, sem alterar metas, convidar ou sair; PQ-028 adultos veem e editam as informações uns dos outros (inclusive medidas); PQ-030 no perfil próprio, "Sair da família" e "Excluir conta" (excluir remove também os dados do usuário na família); PQ-051 disclaimer ao marcar "É menor de idade" e termos/política de privacidade a definir; PQ-060 **login pelo Cognito managed login em aba do navegador é aceito** (1.2).

Requisitos: [`01-requisitos-funcionais/01-identidade-e-familia`](../../01-requisitos-funcionais/01-identidade-e-familia/README.md). Componentes: [`../design-system/componentes/`](../design-system/componentes/README.md). Adaptação a telas grandes: [`../design-system/adaptatividade.md`](../design-system/adaptatividade.md).

---

## 1. Entrada: splash → introdução → Google → início

```
[Splash do sistema]──(sem sessão)──▶[Introdução]──"Continuar com Google"──▶[Conta Google do sistema]
        │                                                                        │
        │(sessão válida)                                   (cancelou / falhou)◀──┤
        ▼                                                         │              │(ok)
     [Início]◀────────────(já tem família)───────────────────────────────────────┤
                                                                                 │(sem família, sem convite)
                                                                                 ▼
                                                                       [Criar sua família]──▶[Início]
```

| # | Tela | O que mostra | Componentes | Requisito |
|---|---|---|---|---|
| 1.0 | **Splash** | Padrão do sistema: fundo `bg-app`, ícone do app. Nada desenhado pelo app. | — (ver [`plataformas.md`](../design-system/plataformas.md#51-splash-abertura)) | `RF-IDF-AUTH-001` |
| 1.1 | **Introdução** | Marca (símbolo + "My Family Pal" em Fraunces), ilustração com cartões de exemplo (refeição, metas, treino) e avatares da família, título "A rotina da família, num só lugar.", subtítulo, botão **"Continuar com Google"**, ajuda "Recebeu um convite? Abra o link que a pessoa enviou…", texto legal com links para Termos e Privacidade. | Button `--google --lg --block`, Avatar stack, Card (ilustração), `mfp-text-display` | `RF-IDF-AUTH-002`, `003` |
| 1.2 | **Conta Google** | Seletor de contas **do sistema** (Credential Manager no Android; `ASWebAuthenticationSession` do Cognito no iOS; redirecionamento na web). Aceito: **Cognito managed login numa aba do navegador** (PQ-060). Não é desenhado pelo app. | — | `RF-IDF-AUTH-003` |
| 1.3 | **Falha/cancelamento** | Volta para 1.1 com [Banner](../design-system/componentes/Banner/README.md) `--danger` ("Não foi possível entrar. Tente de novo.") ou sem mensagem, se a pessoa cancelou. Botão em estado *carregando* enquanto espera. | Banner, Button `aria-busy` | `RF-IDF-AUTH-007` |
| 1.4 | **Criar sua família** | Para quem entrou sem convite e sem família: nome da família (padrão "Família de {nome}") + orientação para quem tem convite abrir o link. Prototipada em `CriarFamilia` (protótipo `1-auth-e-convite`). | TopBar, Field, Banner `--info`, Button `--primary` | `RF-IDF-FAMILIA-001`, `003` |
| 1.5 | **Início** | Área principal. | TopBar (data + saudação + Avatar), Card `--brand`, ListItem, Composer `--entry`, TabBar | `RF-IDF-AUTH-005` |

Regras de forma:
- **Um único botão primário** na introdução (o do Google, na variante neutra exigida pela marca Google). Não existe "Criar conta" nem e-mail/senha.
- Sessão válida pula a introdução (splash → Início direto).
- Em `medium`+, a introdução fica em duas colunas: ilustração à esquerda, texto e botão à direita; largura máxima do bloco de texto `size-form-max`.

## 2. Adicionar membro e compartilhar convite

```
[Família]──"Adicionar"──▶[Adicionar membro: Nome + ☐ É menor de idade]
                               │
          ┌────────────────────┴─────────────────────┐
          │ adulto (☐)                               │ menor (☑)
          ▼                                          ▼
 "Compartilhar convite"                      "Adicionar à família"
          │                                          │
          ▼                                          ▼
 [Folha de compartilhamento NATIVA]           [Perfil do menor]──"Compartilhar convite de vínculo"──▶[Folha nativa]
          │ (enviou ou fechou)                       (conta Google opcional)
          ▼
 [Família] com o membro "Pendente" + Snackbar "Convite pronto para Pedro"
```

| # | Tela | O que mostra | Componentes | Requisito |
|---|---|---|---|---|
| 2.1 | **Família** | TopBar grande "Família" com ação "Adicionar" (**só para administradores**, PQ-024); texto de apoio; lista de membros com avatar, nome, papel/origem e selo de estado: **Ativo** (`success`), **Pendente** (`warning` — atenção: aguardando aceite), **Menor** (`info`). A pessoa logada aparece como "Guilherme (você)". | TopBar `--large`, Button `--secondary --sm` ou IconButton, ListItem (MemberRow) + Avatar + Badge, TabBar | `RF-IDF-FAMILIA-002`, `RF-IDF-CONVITE-003` |
| 2.2 | **Adicionar membro** | Campo **Nome** ("Como a família vai ver"); **Checkbox em cartão** "É menor de idade" com descrição "Você gerencia o perfil com total autonomia"; ao marcar, aparece um **aviso (Banner `--warning`)** sobre dados de menores e a responsabilidade de quem adiciona, com link para a Política de privacidade (PQ-051; texto a confirmar); Banner explicativo que muda com o checkbox; botão primário que muda de rótulo. | TopBar (voltar), Field, Checkbox `--card`, Banner `--info`, Button `--primary --lg --block`, Button `--text` | `RF-IDF-CONVITE-001`, `RF-IDF-MEMBRO-001` |
| 2.2a | — adulto (☐) | Banner: "Convite pelo compartilhamento do celular — Você escolhe no menu do próprio celular como enviar o link (WhatsApp, SMS, e-mail ou outro app)." Botão: **"Compartilhar convite"** com ícone de compartilhar do sistema. | | `RF-IDF-CONVITE-002` |
| 2.2b | — menor (☑) | Banner: "Perfil gerenciado por você — Não precisa de conta Google nem de convite…". Botão: **"Adicionar à família"**; link de texto "Já tem conta Google? Vincular depois". | | `RF-IDF-MEMBRO-001`, `004` |
| 2.3 | **Folha nativa** | Android Sharesheet / `ShareLink` (iOS) / Web Share ou "Copiar link" (web). Conteúdo: texto curto + link `https://my-family-pal.com/invite/{token}`. **Não é desenhada pelo app**; no iPad abre como *popover* ancorado no botão. | — | `RF-IDF-CONVITE-002`, `015` |
| 2.4 | **Volta à Família** | Membro aparece como **Pendente**; [Snackbar](../design-system/componentes/Snackbar/README.md) confirma. Tocar no pendente abre ações: compartilhar de novo, cancelar convite; expirado mostra "Gerar novo convite". | ListItem, Badge `--warning`, Snackbar, Sheet | `RF-IDF-CONVITE-003`, `006`, `007`, `008` |
| 2.5 | **Perfil do menor** (todos os administradores são responsáveis, PQ-025) | Cabeçalho com Avatar, nome, "Menor de idade · gerenciado por você" (para quem não é responsável, só "Menor de idade"; `RN-IDF-MEMBRO-002`), selo "Menor"; cartão "Você controla tudo" com atalhos (metas, objetivos, treinos); cartão "Conta Google (opcional)" com **"Compartilhar convite de vínculo"**. | TopBar, Card, ListItem (navegação), Badge `--info`, Button `--primary` | `RF-IDF-MEMBRO-002` a `004`, `RF-IDF-CONVITE-014` |

Validação do nome (Field): obrigatório. Conforme `RF-IDF-CONVITE-001`, o botão principal fica **desabilitado** enquanto o nome está vazio ou só tem espaços; a ajuda do campo ("Como a família vai ver") explica o que falta e, se o nome passar do limite, o erro aparece em linha abaixo do campo, nunca só como borda vermelha.

Em `expanded`+: Família vira **lista-detalhe** (lista de membros à esquerda, perfil/adicionar à direita); "Adicionar membro" abre no painel de detalhe ou em Dialog.

## 3. Aceitar convite pelo link

```
Convidado toca em https://my-family-pal.com/invite/{token}
   ├─ app instalado ──(App Links / Universal Links)──▶ [Aceitar convite]
   └─ sem app ──▶ página web /invite/{token} (landing) ──▶ lojas ou "Continuar no navegador" (web-app)
                                                       └─(após instalar, se a plataforma permitir, o convite é recuperado)

[Aceitar convite]
   ├─ válido ──"Entrar com Google e aceitar"──▶[Conta Google]──▶[Início já dentro da família] + Snackbar
   ├─ expirado / usado / cancelado / inexistente ──▶ estado "Este convite não está mais disponível" ──"Ir para o início do app"
   ├─ já é membro desta família ──▶ "Você já faz parte desta família" ──"Ir para o início"
   └─ já é membro de outra família ──▶ explicação + "Sair da família atual e aceitar" (com Dialog de confirmação)
```

| # | Estado | O que mostra | Componentes | Requisito |
|---|---|---|---|---|
| 3.1 | **Válido** | Marca; avatar de quem convidou + avatar "?" (placeholder) do convidado; overline "Convite de Guilherme"; título "Entre na família de Guilherme"; texto "Você aparecerá como **Pedro**…"; botão **"Entrar com Google e aceitar"**; texto legal. | Avatar (`--xl`, `--placeholder`), Button `--google --lg --block` | `RF-IDF-CONVITE-009`, `010` |
| 3.2 | **Indisponível** | [EmptyState](../design-system/componentes/EmptyState/README.md) em tela cheia com ícone de alerta em `danger`: "Este convite não está mais disponível — Ele expirou ou já foi usado. Peça a quem enviou o link para compartilhar um novo convite." Sem nome de pessoa ou família, igual em todos os casos (`RN-IDF-CONVITE-015`). Ação: "Ir para o início do app" (Button `--outline`). | EmptyState, Button | `RF-IDF-CONVITE-011` |
| 3.3 | **Já é membro desta família** | EmptyState com ícone de sucesso: "Você já faz parte desta família"; ação "Ir para o início". O convite não é consumido. | EmptyState | `RF-IDF-CONVITE-012` |
| 3.4 | **Membro de outra família** | Banner `--warning` explicando a regra de uma família por conta; ação secundária "Sair da família atual e aceitar" que abre Dialog de confirmação (ação destrutiva). | Banner, Button `--danger`, Sheet/Dialog | `RF-IDF-CONVITE-013` |
| 3.5 | **Carregando** | Enquanto valida o token: ProgressBar indeterminada no topo; nada de conteúdo falso. | ProgressBar `--indeterminate` | `RF-IDF-CONVITE-004` |
| 3.6 | **Vínculo de menor** | Variante de 3.1: "Vincule sua conta ao perfil de Lia na família de Guilherme"; deixa claro que o perfil continua gerenciado pelo responsável. | igual a 3.1 | `RF-IDF-CONVITE-014` |

Quem chega por convite **não** passa pela introdução (1.1): a tela 3 substitui a 1.1. O convite vale 7 dias e é de uso único; a conta já em outra família vê a oferta de sair da atual (uma família por conta, PQ-023).

## 3b. Perfil próprio: sair da família e excluir conta (PQ-030)

No "Seu perfil" (protótipo `PerfilAdulto`, estados `proprio*`): **Editar nome**, **Sair da família** (confirmação reforçada), **Sair da conta** (neste dispositivo, confirmação simples) e **Excluir conta** (botão `--danger`). **Excluir conta** abre um Dialog reforçado que explica que a conta **e os dados do usuário dentro da família também serão excluídos**, que a pessoa sai da família e que não dá para desfazer; verbo no botão: "Excluir minha conta". Quem é o único administrador precisa passar o papel antes de sair (regra da família); o tratamento de "Excluir conta" nesse caso é pergunta em aberto abaixo.

## 4. Telas grandes (resumo para os fluxos 1–3)

| Tela | `compact` | `expanded`+ |
|---|---|---|
| Introdução / Aceitar convite | Coluna única | Duas colunas (ilustração · texto + ação), centradas, máx. 1040 |
| Família | Lista; detalhe empilhado | Lista-detalhe: membros (360) + perfil |
| Adicionar membro | Tela cheia | Painel de detalhe ou Dialog (máx. 560) |
| Folha de compartilhamento | Folha inferior do sistema | Popover do sistema (iPad) / folha do sistema (Android) |

## Perguntas em aberto

0. "Excluir conta" do único administrador (ou do único adulto, que exclui a família): bloquear até passar o papel, como em "Sair da família", ou permitir e excluir a família? O protótipo desenha só a confirmação geral. (nova pergunta)
1. Texto da mensagem que acompanha o link no compartilhamento (proposta: "Guilherme convidou você para a família no My Family Pal: https://my-family-pal.com/invite/{token}"). Pertence aos requisitos de convite.
2. Pré-visualização do link (Open Graph) da página `/invite/{token}`: mostrar nome de quem convidou? (privacidade: o token não pode vazar dados além do nome de exibição).
3. ~~Desenho da tela "Criar sua família" (1.4) e do perfil de membro adulto~~ — prototipados em `CriarFamilia` e `PerfilAdulto` (protótipo `1-auth-e-convite`).
4. Fluxos de Alimentação, Saúde e Assistente a partir do protótipo inicial: documentar aqui na próxima iteração.
