---
id: DESIGN-FLUXOS
status: proposto
deriva_de: [98-prompt/2026-12-07-001-initial-review (terceira iteração), 01-requisitos-funcionais/01-identidade-e-familia, 05-design/telas]
afeta: [app-android, app-ios, web-app, landing-page, 05-design/telas]
atualizado: 2026-12-08
---

# fluxos

Fluxos completos: a sequência de telas de uma jornada, com os desvios, os estados de erro e a adaptação a telas grandes. A fonte de verdade do **comportamento** são os requisitos em `01-requisitos-funcionais`; aqui fica a **forma**. Cada tela de um fluxo está em [`../telas/`](../telas/README.md).

Cada fluxo é uma pasta com `README.md` dentro da etapa em que está:

```
fluxos/
├── README.md                          este índice
├── mapa-identidade-e-familia.html     mapa navegável de todas as telas do módulo (abre as telas onde estiverem)
├── canvas-identidade-e-familia.json   posição das telas no canvas do Claude Design
├── 1-rascunho/<modulo>/<NN-fluxo>/    fluxos em elaboração (ex.: landing-page/01-visitante-ate-o-app)
├── 2-em-revisao/<modulo>/<NN-fluxo>/  prontos para a revisão do responsável
└── 3-aprovado/<modulo>/<NN-fluxo>/    aprovados: podem ser implementados
```

O `README.md` de cada fluxo lista, no front matter, as telas de que depende (`telas: [...]`). **Um fluxo só pode ser aprovado depois que todas as suas telas estiverem aprovadas.** Ver o ciclo completo em [`../README.md`](../README.md#ciclo-de-aprovação).

## Fluxos

| Fluxo | Módulo |
|---|---|
| [01. Entrada: splash, introdução, Google e início](3-aprovado/identidade-e-familia/01-entrada/README.md) | Identidade e família |
| [02. Adicionar membro e compartilhar convite](3-aprovado/identidade-e-familia/02-adicionar-membro-e-convidar/README.md) | Identidade e família |
| [03. Aceitar convite pelo link](3-aprovado/identidade-e-familia/03-aceitar-convite/README.md) | Identidade e família |
| [04. Perfil próprio: sair da família e excluir conta](3-aprovado/identidade-e-familia/04-perfil-sair-e-excluir-conta/README.md) | Identidade e família |
| [01. Visitante até o app](3-aprovado/landing-page/01-visitante-ate-o-app/README.md) (rascunho) | Landing-page |
| [02. Cookies, idioma e endereços](3-aprovado/landing-page/02-cookies-e-idioma/README.md) (rascunho) | Landing-page |
| [03. Lista de espera](3-aprovado/landing-page/03-lista-de-espera/README.md) (rascunho) | Landing-page |
| [01. Montar o plano de treino](3-aprovado/saude-e-exercicios/01-montar-plano/README.md) (rascunho) | Saúde e exercícios |
| [02. Fazer um treino guiado](3-aprovado/saude-e-exercicios/02-fazer-treino-guiado/README.md) (rascunho) | Saúde e exercícios |
| [01. Atender um pedido de suporte](2-em-revisao/backoffice/01-atender-suporte/README.md) (em revisão) | Backoffice |
| [02. Corrigir o catálogo em lote](2-em-revisao/backoffice/02-lote-do-catalogo/README.md) (em revisão) | Backoffice |
| [03. Calibrar o uso do assistente](2-em-revisao/backoffice/03-calibrar-assistente/README.md) (em revisão) | Backoffice |
| Cardápio, receitas, alimentos, objetivos e progresso, assistente (sem fluxo ainda; só o esboço do [protótipo inicial](../_arquivo/0-prototipo-inicial/README.md)) | Alimentação, Saúde, Assistente |

A etapa de cada fluxo é a pasta onde ele está (aparece no próprio link). Para a lista sempre atual, rode `python3 -I 05-design/_ferramentas/design_status.py listar`.

**Decisões do responsável incorporadas (2026-12-07):** PQ-020 convite de 7 dias, uso único, "Você aparecerá como {nome}" (editável depois no perfil); PQ-021 página `my-family-pal.com/invite/{token}` com lojas e "Continuar no navegador" e recuperação do convite após instalar; PQ-022 quem entra sem convite vê "Criar sua família" (login não cria família); PQ-023 uma família por conta nesta fase (o aceite oferece sair da atual); PQ-024 só administradores convidam e adicionam dependentes (promoção depois, no perfil; rebaixar/remover enquanto restar um administrador); PQ-025 todos os administradores são responsáveis por todos os dependentes; PQ-026 dependente com conta vê os próprios dados e o cardápio e registra o próprio progresso, sem alterar metas, convidar ou sair; PQ-028 adultos veem e editam as informações uns dos outros (inclusive medidas); PQ-030 no perfil próprio, "Sair da família" e "Excluir conta" (excluir remove também os dados do usuário na família); PQ-051 disclaimer ao marcar "É dependente" e termos/política de privacidade a definir; PQ-060 **login pelo Cognito managed login em aba do navegador é aceito** (1.2).

## Perguntas em aberto

0. ~~"Excluir conta" do único administrador ou do único adulto~~ **resolvida (RF-IDF-AUTH-010):** permite e exclui a família, com confirmação reforçada que lista quem perde o acesso e o que é excluído (`PerfilAdulto?state=confirmarExcluirContaUnico`).
1. Texto da mensagem que acompanha o link no compartilhamento (proposta: "Guilherme convidou você para a família no My Family Pal: https://{domínio do ambiente}/invite/{token}"). Pertence aos requisitos de convite.
2. Pré-visualização do link (Open Graph) da página `/invite/{token}`: mostrar nome de quem convidou? (privacidade: o token não pode vazar dados além do nome de exibição).
3. ~~Desenho da tela "Criar sua família" (1.4) e do perfil de membro adulto~~ — prototipados em `CriarFamilia` e `PerfilAdulto` (telas de identidade e família).
4. Fluxos de Alimentação, Saúde e Assistente a partir do protótipo inicial: documentar aqui na próxima iteração.
