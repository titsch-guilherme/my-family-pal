---
id: TELAS-IDF
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 00-visao/glossario, 05-design/design-system, 05-design/design-system/componentes, 05-design/design-system/adaptatividade.md, 05-design/fluxos, 98-prompt/2026-12-07-001-initial-review.md (terceira iteração, item 8)]
afeta: [app-android, app-ios, web-app, landing-page]
atualizado: 2026-12-24
---

# Telas de identidade e família (antigo protótipo 1)

Protótipo navegável do módulo [`01-identidade-e-familia`](../../01-requisitos-funcionais/01-identidade-e-familia/README.md): entrada no app, primeira família, gestão de membros, convite de adulto, perfil de dependente e aceite do convite pelo link. Desenhado só com os tokens (`--mfp-*`) e as classes `mfp-*` do [design system](../design-system/README.md), com tema claro e escuro e uma tela adaptativa (tablet/foldable).

Design é nível 4: o protótipo **não cria requisitos**. Onde o requisito está marcado como **[sugestão IDF-P-NN]**, a tela desenha a sugestão e o item aparece abaixo como **a confirmar**.

## Como abrir

```sh
cd 05-design                      # a partir da raiz do repositório
python3 -I -m http.server 8000
```

Abra `http://localhost:8000/telas/2-em-revisao/identidade-e-familia/Login/Login.dc.html` (troque `2-em-revisao` pela etapa atual da tela) ou o mapa de todas as telas em `http://localhost:8000/fluxos/mapa-identidade-e-familia.html`. O servidor precisa ser iniciado em `05-design/`, porque as telas carregam `design-system/tokens/tokens.css`, `design-system/componentes/mfp-components.css` e o runtime em [`_compartilhado/_runtime/`](_compartilhado/_runtime/). Os links da barra de navegação para Início, Alimentação, Saúde e Assistente levam às telas arquivadas do [protótipo inicial](../_arquivo/0-prototipo-inicial/README.md).

Cada tela fica na pasta da sua etapa (`1-rascunho`, `2-em-revisao` ou `3-aprovado`), com um `README.md` que lista os componentes de que depende. Esta página é o índice do módulo e não muda de lugar.

- **Parâmetros de URL:** `?state=<id>&theme=system|light|dark` abre a tela direto num estado e tema (ex.: `3-aprovado/identidade-e-familia/AceitarConvite/AceitarConvite.dc.html?state=outraFamilia&theme=dark`). Os ids estão na coluna "Estados" abaixo.
- **Barra "Protótipo"** (faixa tracejada abaixo de cada tela, fora da área do app): escolhe o **estado**, o **tema** (Sistema / Claro / Escuro) e mostra o selo **"A confirmar: IDF-P-…"** do estado em exibição. Em "Sistema" vale `prefers-color-scheme`; "Claro"/"Escuro" forçam `data-theme` no contêiner da tela.
- **Canvas:** [`../fluxos/canvas-identidade-e-familia.json`](../fluxos/canvas-identidade-e-familia.json) posiciona os 11 artboards (sem mudança nesta iteração: os novos estados são opções da barra, não telas). Telas de celular têm 390 × 980 (tela de 390 × 844 + 136 da barra do protótipo); a tela adaptativa tem 1024 × 768 e funciona em qualquer largura (redimensione a janela).
- [`_compartilhado/proto.css`](_compartilhado/proto.css) só tem a moldura do protótipo (barra de controles, posição de diálogos e Snackbar, barra de endereço simulada, marcador de selo de loja). Não é componente do design system e usa apenas papéis semânticos.

## Telas

| # | Tela (pasta) | Descrição | Estados (`?state=`) | Requisitos |
|---|---|---|---|---|
| 1 | [Login](3-aprovado/identidade-e-familia/Login/README.md) | Introdução e login Google (refeita na r01: padrão da capa da marca, logotipo oficial, menos texto) | `primeiro` (→ Termos → Criar sua família), `comFamilia` (→ Início), `carregando`, `erro`, `sessao`, `devRestrito` | RF-IDF-AUTH-002 a -007, -009 |
| 2 | [CriarFamilia](3-aprovado/identidade-e-familia/CriarFamilia/README.md) | **Nova.** Criar sua família (quem entra sem convite) | `padrao`, `vazio`, `criando`, `erro`, `removido`, `sairConta` | RF-IDF-FAMILIA-001, -003; RF-IDF-AUTH-005, -008 |
| 3 | [Familia](3-aprovado/identidade-e-familia/Familia/README.md) | Família: lista de membros | `admin`, `membro`, `carregando`, `aposCompartilhar`, `renomear` | RF-IDF-FAMILIA-002, -003; RF-IDF-CONVITE-003, -005 |
| 4 | [Convite](3-aprovado/identidade-e-familia/Convite/README.md) | Adicionar membro (Nome + "É dependente") | `vazio`, `adulto`, `dependente` (com **aviso de dados de dependentes**), `enviando`, `erroAdulto`, `erroMenor` | RF-IDF-CONVITE-001, -002; RF-IDF-MEMBRO-001; PQ-051 |
| 5 | [Compartilhar](3-aprovado/identidade-e-familia/Compartilhar/README.md) | Marcador da folha nativa; "Copiar link" no web-app, com feedback ao copiar | `nativo`, `web`, `webCopiado`, `webErroCopiar` | RF-IDF-CONVITE-002, -005, -015 |
| 6 | [MembroPendente](3-aprovado/identidade-e-familia/MembroPendente/README.md) | **Nova.** Detalhe do membro pendente | `valido`, `expirado`, `cancelar`, `corrigirNome` | RF-IDF-CONVITE-005 a -008; RF-IDF-MEMBRO-009 |
| 7 | [PerfilAdulto](3-aprovado/identidade-e-familia/PerfilAdulto/README.md) | **Nova.** Perfil de adulto (de outro e o próprio) | `adminVeMembro`, `adminVeAdmin`, `membroVeOutro`, `proprioAdmin`, `proprioUltimoAdmin`, `proprioUnicoAdulto`, `proprioMembro`, `semFamilia`, `proprioComSenha`, `senhaTrocada`, `confirmarPromover`, `confirmarRebaixar`, `confirmarRemover`, `confirmarSair`, `sairBloqueado`, `confirmarSairUnico`, `confirmarSairConta`, `confirmarExcluirConta`, `confirmarExcluirContaUnico`, `reautenticarSenha`, `reautenticarSenhaErrada`, `reautenticarSenhaLimite`, `reautenticarSenhaExcluindo`, `reautenticarSenhaOuGoogle`, `reautenticarGoogle`, `reautenticacaoRecusada`, `editarNome` | RF-IDF-FAMILIA-004 a -006, -008; RF-IDF-MEMBRO-008 a -010; RF-IDF-AUTH-008, -010; PQ-030 |
| 8 | [Dependente](3-aprovado/identidade-e-familia/Dependente/README.md) | Perfil de dependente | `criado`, `semConta`, `vinculoPendente`, `vinculada`, `confirmarCancelarVinculo`, `confirmarDesvincular`, `confirmarConverter`, `confirmarRemover`, `editarNome` | RF-IDF-MEMBRO-001 a -004, -006, -007, -009; RF-IDF-CONVITE-014; RF-IDF-FAMILIA-007 |
| 9 | [FamiliaAdaptativa](3-aprovado/identidade-e-familia/FamiliaAdaptativa/README.md) | **Nova.** Família adaptativa: TabBar → NavigationRail → lista-detalhe | `nenhum`, `guilherme`, `marina`, `pedro`, `ana`, `lia` (+ `&pane=detail`) | RF-IDF-FAMILIA-002 (telas grandes) |
| 10 | [ConviteWeb](3-aprovado/identidade-e-familia/ConviteWeb/README.md) | **Nova.** `my-family-pal.com/invite/{token}` aberto sem o app | `android`, `ios`, `indisponivel` | RF-IDF-CONVITE-004 |
| 11 | [AceitarConvite](3-aprovado/identidade-e-familia/AceitarConvite/README.md) | Aceitar convite (app ou web-app) | `carregando`, `valido`, `validoConectado`, `indisponivel`, `jaMembro`, `outraFamilia`, `trocarConfirmar`, `trocarUnicoAdulto`, `saidaBloqueada`, `vinculo`, `vinculoContaEmFamilia`, `erroRede` | RF-IDF-CONVITE-004, -009 a -014 |
| 12 | [Termos](3-aprovado/identidade-e-familia/Termos/README.md) | **Nova (r01).** Aceite dos Termos de Uso e da Política de Privacidade | `primeiroAcesso`, `novaVersao`, `recusou` | RF-IDF-AUTH-011 |
| 13 | [InicioDependente](3-aprovado/identidade-e-familia/InicioDependente/README.md) | **Nova (r01).** Início do dependente com conta vinculada | `inicio`, `vazio`, `carregando`, `erro`, `familia`, `semPermissao` | RF-IDF-MEMBRO-005 |
| 14 | [SobreApp](3-aprovado/identidade-e-familia/SobreApp/README.md) | **Nova (2026-12-13).** Sobre o app: versão, perguntas frequentes, Termos de Uso e Política de Privacidade (abrem a landing), licenças de código aberto e atribuições de dados. Aberta pelo item "Sobre o app" no fim da tela Família | `inicio`, `faq`, `faqAberta`, `licencas`, `licencaDetalhe`, `semConexao` | RF-IDF-SOBRE-001 a -006 |
| 15 | [LoginComSenha](3-aprovado/identidade-e-familia/LoginComSenha/README.md) | **Nova (2026-12-14).** Tela 1 com o login por e-mail e senha ligado (ADR-0071): Google no topo, "ou", e-mail e senha | `padrao`, `preenchido`, `senhaVisivel`, `entrando`, `incorretos`, `bloqueio`, `naoConfirmada`, `senhaCriada`, `erroRede`, `devRestrito`, `convite` | RF-IDF-SENHA-002, -003, -004, -006, -009 |
| 16 | [CriarConta](3-aprovado/identidade-e-familia/CriarConta/README.md) | **Nova (2026-12-14).** Criar conta com nome, e-mail, senha e aceite dos termos | `preenchido`, `vazio`, `semAceite`, `digitando`, `criando`, `emailInvalido`, `senhaCurta`, `senhaIgualEmail`, `senhaComum`, `limite`, `erroRede`, `devRestrito` | RF-IDF-SENHA-001, -005, -009 |
| 17 | [CodigoEmail](3-aprovado/identidade-e-familia/CodigoEmail/README.md) | **Nova (2026-12-14).** Código por e-mail: confirmar o e-mail ou criar nova senha | `padrao`, `preenchido`, `confirmando`, `codigoErrado`, `codigoVencido`, `reenviado`, `limite`, `novaSenha`, `novaSenhaComum`, `salvandoSenha` | RF-IDF-SENHA-002, -004, -005 |
| 18 | [EsqueciSenha](3-aprovado/identidade-e-familia/EsqueciSenha/README.md) | **Nova (2026-12-14).** Pedir o código de nova senha | `preenchido`, `enviando`, `emailInvalido`, `limite`, `erroRede` | RF-IDF-SENHA-004 |
| 19 | [TrocarSenha](3-aprovado/identidade-e-familia/TrocarSenha/README.md) | **Nova (2026-12-14).** Trocar a senha, aberta pelo perfil | `preenchido`, `salvando`, `atualErrada`, `senhaCurta`, `senhaComum`, `limite` | RF-IDF-SENHA-005, -007 |
| 20 | [Preferencias](3-aprovado/identidade-e-familia/Preferencias/README.md) | **Nova (r27, em revisão).** Preferências da conta: Idioma, Unidades e Personalizar navegação, para o adulto (pelo próprio perfil) e para o dependente com conta vinculada (pela aba Família) | `adulto`, `iphone`, `dependente`, `idioma`, `unidades`, `unidadesGranular` | RF-IDF-MEMBRO-011, -012; RF-APP-NAV-010; IDF-P-25, IDF-P-28 |
| 21 | [ContaBloqueada](3-aprovado/identidade-e-familia/ContaBloqueada/README.md) | **Nova (2026-12-24).** "Sua conta está bloqueada": conta ou família bloqueada pelo backoffice, com o contato do suporte. Substituiu o estado `bloqueada` da tela 1 | `padrao`, `copiado` | RF-IDF-AUTH-012; BKO-P-23 |

Não desenhadas (de propósito): a **splash** (padrão do sistema, RF-IDF-AUTH-001), a **tela de escolha de conta do Google** (do sistema/Cognito) e a **folha de compartilhamento real** (do sistema; a tela 5 é só um marcador).

Todas as telas acima são desenhadas nos quatro tamanhos de referência (celular `compact`, foldable `medium`, tablet `expanded` e web `large`; seletor "Tamanho" na barra do protótipo ou `?size=`). A linha "Tamanhos de tela" do README de cada tela diz como o layout muda (regra 12 do [design system](../design-system/README.md)).

## Fluxo

```mermaid
flowchart TD
  S[Splash do sistema] --> C{Sessão válida?}
  C -- não --> L[1 Login]
  L -- Continuar com Google --> G[Conta Google do sistema]
  G -- cancelou/falhou --> L
  G -- ok --> F{Participa de família?}
  C -- sim --> F
  F -- sim --> I[Início - protótipo 0]
  F -- não, primeiro acesso --> TE[12 Termos]
  TE -- Aceitar e criar conta --> CF[2 Criar sua família]
  TE -- Não aceito --> L
  F -- não, conta já existe --> CF
  CF -- Criar família --> I
  I --> FA[3 Família]
  FA -- Adicionar --> AD[4 Adicionar membro]
  AD -- adulto: Compartilhar convite --> SH[5 Folha nativa / Copiar link]
  SH --> FA
  AD -- dependente: Adicionar à família --> ME[8 Perfil do dependente]
  ME -- Compartilhar convite de vínculo --> SH
  FA -- toca em Pendente --> MP[6 Membro pendente]
  MP -- Compartilhar / Gerar novo --> SH
  FA -- toca em adulto ou em si --> PA[7 Perfil de adulto]
  PA -- Sair da família --> CF
  PA -- Sair da conta --> L
  F -- dependente com conta vinculada --> ID[13 Início do dependente]

  K[Convidado toca no link my-family-pal.com/invite/token] --> APP{App instalado?}
  APP -- sim --> AC[11 Aceitar convite]
  APP -- não --> W[10 Página web do convite]
  W -- loja --> APP
  W -- Continuar no navegador --> AC
  AC -- válido: Entrar com Google e aceitar --> I
  AC -- indisponível --> L
  AC -- já membro --> I
  AC -- outra família: Sair e aceitar --> I
```

Em `medium`/`expanded` a tela 3 vira a 9: a lista fica à esquerda e o perfil (6, 7 ou 8) abre no painel de detalhe.

## Rastreabilidade (requisito → tela e estado)

| Requisito | Onde |
|---|---|
| RF-IDF-AUTH-001 Splash | Não desenhada (padrão do sistema) |
| RF-IDF-AUTH-002 Introdução | 1 Login |
| RF-IDF-AUTH-003 Entrar com Google | 1 Login (`mfp-button--google`) |
| RF-IDF-AUTH-004 Conta no primeiro acesso | 1 → 2 (nenhum formulário de cadastro) |
| RF-IDF-AUTH-005 Destino após login | 1 `primeiro` → 2; `comFamilia` → Início; 11 `valido` → Início |
| RF-IDF-AUTH-006 Sessão | 1 `sessao` |
| RF-IDF-AUTH-007 Falha/cancelamento | 1 `carregando`, `erro`; FL-IDF-AUTH-01 E3 em 21 |
| RF-IDF-AUTH-008 Sair da conta | 7 `confirmarSairConta`; 2 `sairConta` |
| RF-IDF-AUTH-010 Excluir conta | 7 `confirmarExcluirConta`, `confirmarExcluirContaUnico` |
| RF-IDF-AUTH-011 Aceitar termos | 12 `primeiroAcesso`, `novaVersao`, `recusou` |
| RF-IDF-AUTH-012 Conta bloqueada | 21 `padrao`, `copiado` |
| RF-IDF-MEMBRO-005 Uso pelo dependente com conta | 13 `inicio`, `vazio`, `carregando`, `erro`, `familia`, `semPermissao` |
| PQ-030 Excluir conta (e dados do usuário na família) | 7 `proprio*` (botão "Excluir conta"), `confirmarExcluirConta` (confirmação reforçada) |
| PQ-051 Aviso ao marcar "É dependente" | 4 `dependente`, `erroMenor` (Banner `--warning` com link para a Política de privacidade; texto a confirmar) |
| RF-IDF-AUTH-009 Login no web-app | Mesma tela 1, sem splash |
| RF-IDF-SENHA-001 Criar conta com e-mail e senha | 15 "Criar conta com e-mail" → 16 → 17 |
| RF-IDF-SENHA-002 Confirmar o e-mail com código | 17 `padrao` a `limite`; 15 `naoConfirmada` |
| RF-IDF-SENHA-003 Entrar com e-mail e senha | 15; 11 `validoComSenha` → 15 `convite` |
| RF-IDF-SENHA-004 Esqueci minha senha | 15 → 18 → 17 `novaSenha` → 15 `senhaCriada` |
| RF-IDF-SENHA-005 Regras de senha | 16 `digitando`, `senhaCurta`, `senhaIgualEmail`, `senhaComum`; 17 `novaSenhaComum`; 19 |
| RF-IDF-SENHA-006 Bloqueio por tentativas | 15 `bloqueio`; 16, 17 e 18 `limite` |
| RF-IDF-SENHA-007 Trocar a senha no perfil | 7 `proprioComSenha` → 19 |
| RF-IDF-SENHA-008 Mesmo e-mail com Google e com senha | Sem tela própria: 15 `incorretos` e 16 `preenchido` respondem igual (e-mail de aviso) |
| RF-IDF-SENHA-009 Toggle | Ligado: 15, 11 `validoComSenha`, 7 `proprioComSenha`; desligado: tela 1 como está |
| RF-IDF-CONVITE-001 Adicionar membro | 4 |
| RF-IDF-CONVITE-002 Folha nativa | 5 `nativo` |
| RF-IDF-CONVITE-003 Membro pendente | 3 `admin`, `aposCompartilhar` |
| RF-IDF-CONVITE-004 Abertura do link | 10; 11 |
| RF-IDF-CONVITE-005 Validade e uso único | 5 ("vale por 7 dias"); 3 e 6 `expirado`; 11 `indisponivel` |
| RF-IDF-CONVITE-006 Compartilhar de novo | 6 `valido` |
| RF-IDF-CONVITE-007 Cancelar convite | 6 `cancelar` |
| RF-IDF-CONVITE-008 Gerar novo convite | 6 `expirado` |
| RF-IDF-CONVITE-009 Aceite válido | 11 `valido`, `validoConectado` |
| RF-IDF-CONVITE-010 Aceitar | 11 `valido` → Início |
| RF-IDF-CONVITE-011 Indisponível | 11 `indisponivel`; 10 `indisponivel` |
| RF-IDF-CONVITE-012 Já membro desta família | 11 `jaMembro` |
| RF-IDF-CONVITE-013 Membro de outra família | 11 `outraFamilia`, `trocarConfirmar`, `trocarUnicoAdulto`, `saidaBloqueada` |
| RF-IDF-CONVITE-014 Vínculo de dependente | 8 `semConta` → 5; 8 `vinculoPendente`; 11 `vinculo`, `vinculoContaEmFamilia` |
| RF-IDF-CONVITE-015 Compartilhar no web-app | 5 `web`, `webCopiado` |
| RF-IDF-FAMILIA-001 Primeira família | 2 |
| RF-IDF-FAMILIA-002 Tela Família | 3 `admin`, `membro`; 9 |
| RF-IDF-FAMILIA-003 Nome da família | 3 `renomear`; campo em 2; sobrelinha da TopBar em 3 e 9 |
| RF-IDF-FAMILIA-004 Promover | 7 `adminVeMembro`, `confirmarPromover` |
| RF-IDF-FAMILIA-005 Retirar papel | 7 `adminVeAdmin`, `proprioAdmin`, `confirmarRebaixar`, `proprioUltimoAdmin` |
| RF-IDF-FAMILIA-006 Remover adulto | 7 `confirmarRemover` |
| RF-IDF-FAMILIA-007 Remover dependente | 8 `confirmarRemover` |
| RF-IDF-FAMILIA-008 Sair da família | 7 `confirmarSair`, `sairBloqueado`, `confirmarSairUnico`; 2 `removido` |
| RF-IDF-MEMBRO-001 Adicionar dependente | 4 `dependente` → 8 `criado` |
| RF-IDF-MEMBRO-002 Perfil do dependente | 8 |
| RF-IDF-MEMBRO-003 Autonomia do responsável | 8 (atalhos para as telas do protótipo 0) |
| RF-IDF-MEMBRO-004 Conta Google opcional | 8 `semConta`, `vinculoPendente`, `vinculada` |
| RF-IDF-MEMBRO-005 App do dependente com conta | **Não desenhado** (depende de IDF-P-09 e das telas dos módulos 02/03) |
| RF-IDF-MEMBRO-006 Desvincular | 8 `confirmarDesvincular` |
| RF-IDF-MEMBRO-007 Converter em adulto | 8 `vinculada`, `confirmarConverter`; aviso em `semConta` |
| RF-IDF-MEMBRO-008 Perfil de adulto | 7 |
| RF-IDF-MEMBRO-009 Editar nome | 7 `editarNome`; 8 `editarNome`; 6 `corrigirNome` |
| RF-IDF-MEMBRO-010 Ações conforme papel | 3 `membro` (sem Adicionar, sem pendentes); 7 `membroVeOutro` (sem ações) |

## Componentes usados

| Tela | Componentes (`mfp-*`) |
|---|---|
| 1 Login | `proto-entry` (arte da capa ao lado a partir de 600 px), logotipo oficial, `mfp-button--google --lg --block` (+ `aria-busy` e `mfp-spinner`), `mfp-banner--danger|info|warning`, `mfp-link` |
| 2 Criar sua família | `mfp-field`, `mfp-banner--info|warning|danger`, `mfp-button--primary --lg --block` (desativado sem nome), `mfp-button--text`, `mfp-icon-button` + `mfp-avatar--sm`, `mfp-dialog` |
| 3 Família | `mfp-top-bar--large` (sobrelinha = nome da família), `mfp-icon-button`, `mfp-action-dock--with-tabbar` ("Adicionar membro"), `mfp-list` + `mfp-list-item` + `mfp-avatar--tone-*` + `mfp-badge--success|warning|info`, `mfp-progress--indeterminate`, `mfp-tab-bar`, `mfp-snackbar`, `mfp-dialog` + `mfp-field` |
| 4 Adicionar membro | `proto-shell` + `proto-ld` (lista-detalhe ≥ 840), `mfp-top-bar` + `mfp-icon-button--outline`, `mfp-screen__body--form`, `mfp-field`, `mfp-checkbox--card` (input nativo), `mfp-banner--info|warning|danger` (warning = aviso de dependente), `mfp-link`, `mfp-action-dock` + `mfp-button--primary --lg` |
| 5 Compartilhar | `mfp-scrim--contained` + `mfp-sheet` (marcador; popover ≥ 600), `mfp-dialog` + `mfp-field` (readonly; `--error` na falha), "✓ Link copiado" por 2 s, `mfp-snackbar` |
| 6 Membro pendente | `mfp-card` + `mfp-avatar--lg` + `mfp-badge--warning`, `mfp-banner--warning`, `mfp-action-dock` (Compartilhar / Gerar novo convite), `mfp-button--outline|danger`, `mfp-dialog` |
| 7 Perfil de adulto | `mfp-card`, `mfp-badge--success`, `mfp-banner--info`, `mfp-button--secondary|outline|danger|text` (inclui "Excluir conta"), `mfp-dialog` (simples e reforçado) |
| 8 Dependente | `mfp-card`, `mfp-card__title--display`, `mfp-list--divided` + `mfp-list-item__icon--alimentacao|saude`, `mfp-badge` (Sem conta) / `--warning` (Vínculo pendente) / `--success` (Vinculada) / `--info` (Dependente), `mfp-snackbar`, `mfp-dialog` |
| 9 Família adaptativa | `mfp-shell` (TabBar < 600; `mfp-nav-rail` ≥ 600), `mfp-action-dock--with-tabbar` ("Adicionar membro"), `mfp-list-detail` (`data-pane`), `mfp-list-item[aria-current]`, `mfp-empty-state` ("Escolha um membro") |
| 10 Página web do convite | `mfp-avatar--xl` + `--placeholder`, `mfp-button--outline`, `mfp-banner--info`, `mfp-empty-state` |
| 11 Aceitar convite | `mfp-avatar--xl` + `--placeholder`, `mfp-button--google|primary|secondary|outline|danger`, `mfp-empty-state` (`--danger|--success`), `mfp-banner--warning`, `mfp-progress--indeterminate`, `mfp-dialog` |
| 12 Termos | `proto-entry`, `mfp-list--divided` (um item por documento, com a versão), `mfp-button--primary --lg --block`, `mfp-button--text`, `mfp-banner--warning` |
| 13 Início do dependente | `proto-shell`, `mfp-card` (duas colunas ≥ 840), `mfp-list-item--compact`, `mfp-skeleton`, `mfp-empty-state` |

## Decisões de design desta versão

1. **Cores só por papel semântico.** Ação primária abeto (`action-primary-*`; era rosé até 2026-12-07, a tela herda pelos tokens), marca sálvia (símbolo), avatares `--tone-1..4` (a Lia saiu do latão), contornos de campo e checkbox em `border-control`, latão só no selo "Pendente" e em avisos, cereja só em erro e ação destrutiva.
2. **"É dependente"** é `mfp-checkbox--card` com `<input type="checkbox">` nativo (o rótulo inteiro é o alvo).
3. **Link do convite** em todo lugar: `https://{domínio do ambiente}/invite/{token}` (`my-family-pal.com` em produção e o domínio de dev em desenvolvimento; os protótipos mostram o de produção).
4. **Selos e textos** seguem os RFs e o glossário: "Administrador"/"Membro" na descrição, selos **Ativo**, **Pendente** e **Dependente** (o "Ativa" da versão anterior virou "Ativo"). Membro pendente com convite vencido mostra "Convite expirado · gere um novo".
5. **Nome obrigatório desativa o botão principal** (RF-IDF-CONVITE-001), com o texto de ajuda "Obrigatório. Até 60 caracteres." sempre visível.
6. **Membro pendente abre uma tela de detalhe** (não uma folha), para o mesmo conteúdo servir de painel de detalhe no tablet.
7. **Confirmação simples × reforçada:** simples = Dialog com título e uma frase (promover, retirar papel, cancelar convite, desvincular, sair da conta). Reforçada = Dialog com ícone de alerta em `danger`, lista do que muda e botão `--danger` com o verbo da ação (remover adulto, remover dependente, sair da família, trocar de família, converter dependente em adulto). O botão de cancelar sempre vem primeiro.
8. **Texto neutro em gênero** nas telas genéricas (o app não coleta gênero): "Tornar administrador", "membro adulto ativo", "Perfil de Lia criado".
9. **Página web do convite** (tela 10): mostra só o que a tela de aceite mostra (quem convidou, nome da família, nome do convidado), o selo da loja da plataforma (marcador; o selo oficial segue as regras de marca da Apple e do Google), "Continuar no navegador" (abre a tela 11 no web-app) e a orientação de tocar no link de novo após instalar.
10. **Tema:** cada tela segue `prefers-color-scheme` e aceita `data-theme`. Elevação no escuro por superfície (`bg-surface-raised`) e borda nos cartões da ilustração da introdução.
11. **Adaptatividade (tela 9):** a mesma tela em três larguras — `compact` (< 600) com TabBar e um painel; `medium` (600–839) com NavigationRail e um painel (detalhe empilhado com botão voltar); `expanded` (≥ 840) com rail e lista-detalhe (lista de 360 + perfil). A ação "Adicionar membro" fica no ActionDock do rodapé em todos os tamanhos (revisão r01, 2026-12-08; antes era FAB no topo do rail).
12. **Aviso de dependente (PQ-051) e exclusão de conta (PQ-030)** (iteração 07): ao marcar "É dependente" na tela 4 aparece um Banner `--warning` "Dados de dependentes — Você é responsável pelo perfil e pelos dados deste dependente. Saiba mais na Política de privacidade." (texto proposto, a confirmar; sem conteúdo jurídico). No perfil próprio (7) entram "Sair da família" (já existia) e "Excluir conta", cuja confirmação reforçada diz que a conta e os dados do usuário dentro da família também são excluídos. A legenda de privacidade do perfil de outro adulto agora diz que adultos veem e editam as informações uns dos outros (PQ-028); perfis de dependentes ficam com os responsáveis.
13. **Revisão r01 (2026-12-08):** ação primária de toda tela no ActionDock, fixo no rodapé e sempre visível (Família, Adicionar membro, Membro pendente, Início do dependente); quatro tamanhos de tela por protótipo; Login refeito com o padrão da capa da marca e o logotipo oficial, sem tagline nem prévia ilustrativa e com a dica curta "Tem um convite? Abra o link recebido."; `validoConectado` do aceite com o mesmo texto de `valido`; "Copiar link" com feedback visual ("✓ Link copiado" por 2 s, Snackbar e anúncio para leitores de tela); termo "Menor" trocado por "Dependente".
14. **Barra do protótipo fora da tela** e marcadores "A confirmar" nela, para não poluir o desenho do app.

## A confirmar (decisões pendentes do responsável)

**Decididas na revisão r01 de 2026-12-08 (saíram desta lista):** IDF-P-04 (PQ-027), IDF-P-10 (PQ-032), IDF-P-11 (PQ-029), IDF-P-14 (PQ-033), IDF-P-15 (PQ-034), IDF-P-16 (PQ-031), IDF-P-17 (PQ-035) e IDF-P-18 (PQ-137).

**Decididas na revisão de 2026-12-07 (saíram desta lista):** PQ-020 (convite de 7 dias, uso único, "Você aparecerá como {nome}": IDF-P-01), PQ-021 (página `/invite/{token}` com lojas e "Continuar no navegador": IDF-P-02), PQ-022 (tela "Criar sua família": IDF-P-06), PQ-023 (uma família por conta: IDF-P-05), PQ-024 (só administradores convidam; promoção no perfil: IDF-P-03, IDF-P-08), PQ-025 (todo administrador é responsável pelos dependentes: IDF-P-07), PQ-026 (dependente com conta: IDF-P-09), PQ-028 (adultos veem e editam as informações uns dos outros: IDF-P-12), PQ-030 (Sair da família e Excluir conta no perfil), PQ-040 (confirmação do assistente só por botão, 5 min) e PQ-060 (Cognito managed login em aba do navegador é aceitável). Os selos "A confirmar" dessas decisões foram retirados da barra do protótipo.


| Pergunta | O que o protótipo desenha | Telas |
|---|---|---|
| PQ-051 (texto) | Texto do aviso ao marcar "É dependente" ("Você é responsável pelo perfil e pelos dados deste dependente. Saiba mais na Política de privacidade.") e o destino do link: os termos de uso e a política de privacidade ainda serão definidos | 4 `dependente` |
| — (texto) | "Excluir conta": texto da confirmação reforçada (o tratamento do único administrador/único adulto segue o RF-IDF-AUTH-010) | 7 `confirmarExcluirConta`, `confirmarExcluirContaUnico` |
| PQ-051 (texto) | Textos dos Termos de Uso e da Política de Privacidade | 12 |
| — (texto) | Textos novos sem mensagem sugerida no RF: Snackbars ("Convite pronto para Pedro…", "Link copiado.", "Perfil de Lia criado."), erro ao criar família, ajuda dos campos | 2, 3, 5, 8 |

## Perguntas em aberto

1. A tela 11 no web-app e a tela 10 são o mesmo componente (web-app em `/app`) ou a página `/invite/{token}` pertence à landing-page? O desenho funciona nos dois casos. **Proposta em `03-arquitetura`:** a página pertence à landing-page (ADR-0003 e ADR-0023), aguardando aprovação (ver também a pergunta 2 de [`../fluxos/README.md`](../fluxos/README.md#perguntas-em-aberto) sobre Open Graph).
2. O Início do dependente (tela 13) mostra metas, cardápio, objetivos e treinos como exemplo; o desenho detalhado dessas áreas fica com os módulos 02 e 03.
3. A sugestão "Adicionar membros" no Início logo após criar a família (RF-IDF-FAMILIA-001) não está desenhada: o Início é do protótipo 0, que não foi alterado.
4. No iOS, "É dependente" como checkbox (como aqui) ou `Toggle`? (pergunta do design system).
