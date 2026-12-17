---
id: MOD-APP
status: aprovado
deriva_de: [00-visao/proposta-de-valor, 00-visao/roadmap, 03-arquitetura/01-sistema/02-decisoes-adr/0028-layout-adaptativo-por-classes-de-janela.md, 05-design/design-system/adaptatividade.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-16
aprovado_em: 2026-12-11   # revisão r04 do 00-compartilhado
---

# 00-compartilhado

## Visão do módulo

Requisitos **realmente genéricos**: valem para todos os módulos com tela no app (Android, iOS e `web-app`) e todo módulo precisa conhecê-los ao desenhar e implementar as próprias telas. A navegação principal é o primeiro: toda tela de todo módulo decide se mostra a barra, em que destino está e o que o "voltar" faz. O segundo é dados e conexão: toda tela com dados abre com o que está guardado, deixa puxar para atualizar e diz quando está sem conexão. O terceiro é teclado e folhas: toda tela com campo mantém o campo e a ação principal à vista com o teclado aberto, e toda folha fecha ao ser arrastada.

**Critério para entrar aqui:** o requisito afeta todos os módulos e não tem um dono de negócio. Uma tela ou área com conteúdo próprio, mesmo que reúna dados de vários módulos, é um módulo próprio, não entra aqui (ex.: o Início é o módulo [`07-inicio`](../07-inicio/README.md)).

Antes desta pasta, a navegação estava só no design (TabBar, NavigationRail, adaptatividade) e no ADR-0028, sem história nem critério de aceite que pudesse ser revisado, especificado e validado como os RF dos módulos. Um módulo de negócio **não repete** um requisito daqui: ele aponta para o `RF-APP-*` e só descreve o que é próprio dele (ex.: as seções de Saúde são do módulo 03, mas a regra de como um destino mostra seções está aqui).

## Escopo

| Entra | Não entra (nesta fase) |
|---|---|
| Dados e conexão: abrir com o que está guardado, puxar para atualizar, sem conexão (ADR-0042) | |
| Teclado e folhas: campo e ação principal à vista, folha que fecha ao arrastar | O que cada formulário ou folha contém (vive no módulo dono) |
| Navegação principal: destinos, ordem configurável com "Mais", forma adaptativa (barra, rail, gaveta), destino ativo, selo, onde a navegação aparece, seções dentro de um destino, endereços no `web-app` e "voltar" | Cabeçalho e menu da landing page (`RF-LND-INICIO-001`, módulo 06) |
| | Navegação do backoffice (`web-admin-app`, módulo 05), que tem público e densidade próprios |
| | Conteúdo de cada destino (vive no módulo dono: Início no 07, Família no 01, Alimentação no 02, Saúde no 03, Assistente no 04) |
| | Destino depois do login (`RF-IDF-AUTH-005`, módulo 01) |

Candidatos a capacidades futuras desta pasta, se passarem no critério acima: comportamento comum de estados vazios e de erro; preferências do app (idioma, tema, unidades); atualização obrigatória (`RNF-COMPAT-006`).

## Atores

| Ator | Quem é | O que faz neste módulo |
|---|---|---|
| Membro | Qualquer adulto da família, administrador ou não | Usa a navegação para ir de uma área a outra |
| Dependente com conta vinculada | Menor que entra com a própria conta Google (`RF-IDF-MEMBRO-005`) | Usa a mesma navegação; o que vê em cada destino segue as permissões do módulo dono |

## Capacidades

| Capacidade | Resumo | Requisitos |
|---|---|---|
| [navegacao-principal](capacidades/navegacao-principal/README.md) | Os cinco destinos do app, a barra/rail/gaveta conforme a largura da janela, destino ativo, selo, seções internas, endereços e "voltar" | `RF-APP-NAV-001` a `-010` |
| [dados-e-conexao](capacidades/dados-e-conexao/README.md) | Como toda tela com dados abre, atualiza e se comporta sem conexão: offline first para exibir, online first para agir, puxar para atualizar (ADR-0042) | `RF-APP-DADOS-001` a `-006` |
| [teclado-e-folhas](capacidades/teclado-e-folhas/README.md) | Campo e ação principal visíveis com o teclado aberto; folha que fecha ao arrastar e sobe com o teclado | `RF-APP-TELA-001` e `-002` |

## Estados e termos do módulo

| Termo | Significado |
|---|---|
| Destino | Uma das cinco áreas principais do app, sempre ao alcance pela navegação: Início, Alimentação, Saúde, Assistente, Família |
| Tela raiz | A primeira tela de um destino, a que a navegação abre |
| Seção | Subdivisão de um destino, escolhida por um seletor no topo da tela raiz (ex.: Saúde → Treinos, Objetivos, Medidas) |
| Forma da navegação | Barra inferior (`compact`), rail (`medium`, `expanded`) ou gaveta permanente (`large`, `xlarge`), pelas classes de largura do ADR-0028 |

## Dependências

- [ADR-0028](../../03-arquitetura/01-sistema/02-decisoes-adr/0028-layout-adaptativo-por-classes-de-janela.md) (classes de largura e forma da navegação, aprovado).
- [ADR-0042](../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md) (offline first para exibir, online first para agir, puxar para atualizar; aprovado).
- Propostos nesta rodada: [ADR-0078](../../03-arquitetura/01-sistema/02-decisoes-adr/0078-ler-a-propria-escrita-pela-versao-do-agregado.md) (ler a própria escrita pela versão do agregado), [ADR-0079](../../03-arquitetura/01-sistema/02-decisoes-adr/0079-paleta-do-tema-escuro-mais-clara.md) (tema escuro mais claro) e [ADR-0080](../../03-arquitetura/01-sistema/02-decisoes-adr/0080-logo-sem-a-letra-e-por-tema.md) (logo sem a letra e por tema).
- Design: [TabBar](../../05-design/design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../05-design/design-system/componentes/3-aprovado/NavigationRail/README.md), [SegmentedControl](../../05-design/design-system/componentes/3-aprovado/SegmentedControl/README.md), [`adaptatividade.md` §3.1](../../05-design/design-system/adaptatividade.md#31-navegação-barra--rail--gaveta).
- RNF: `RNF-USAB-001`, `RNF-USAB-004`, `RNF-USAB-005`, `RNF-USAB-006`, `RNF-USAB-007`, `RNF-USAB-009`, `RNF-USAB-013`, `RNF-COMPAT-004` ([usabilidade e acessibilidade](../../02-requisitos-nao-funcionais/01-sistema/usabilidade-e-acessibilidade/README.md), [compatibilidade](../../02-requisitos-nao-funcionais/01-sistema/compatibilidade/README.md)).
- Código: contrato de rotas e itens de navegação do `web-app` em `codigo/pacotes/web-navigation` (`routes.ts`, `nav-item.ts`); módulo técnico `navigation` de [`09-modulos-e-camadas`](../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md).
- Módulos que usam: todos os de negócio com tela no app (01, 02, 03, 04, 07).

## Dados sensíveis

A navegação não guarda nem mostra dados pessoais. O selo de um destino diz só que há algo a resolver, nunca o conteúdo (ex.: "Família, 1 convite falhou"), e o que cada destino mostra a um dependente segue [`privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md) pelas regras do módulo dono.

## Perguntas em aberto

| # | Pergunta | Sugestão registrada | Afeta |
|---|---|---|---|
| APP-P-01 | O que acontece ao tocar no destino que já está ativo? | **Decidido em 2026-12-10 (r01): aceita a sugestão.** Leva à tela raiz do destino; se já estiver na raiz, rola até o topo (padrão do Android e do iOS) | `RF-APP-NAV-003`, `RN-APP-NAV-005`; PQ-251 |
| APP-P-02 | O "voltar" do Android na tela raiz de um destino fecha o app ou leva ao Início? | **Decidido em 2026-12-10 (r01): aceita a sugestão.** Na raiz de um destino que não é o Início, vai ao Início; no Início, sai do app (padrão do Material 3) | `RF-APP-NAV-009`, `RN-APP-NAV-011`; PQ-252 |
| APP-P-03 | Alimentação tem seções, como Saúde? Quais e em que ordem? | **Decidido em 2026-12-10 (r01): aceita a sugestão.** Sim: Cardápio · Receitas · Alimentos, abrindo em Cardápio (são as subseções que a gaveta já lista em `adaptatividade.md` §3.1) | `RF-APP-NAV-007`, `RN-APP-NAV-008`; PQ-253 |
| APP-P-04 | Qual o endereço de cada destino no `web-app`? Alimentação e Saúde têm rota própria? | **Decidido em 2026-12-10 (r01): aceita a sugestão.** Sem rota própria: cada destino abre a rota da primeira seção (`/app/home`, `/app/menu`, `/app/workouts`, `/app/assistant`, `/app/family`), o que já é o contrato de `@mfp/web-navigation` | `RF-APP-NAV-009`, `RN-APP-NAV-010`; PQ-254 |
| APP-P-05 | Onde entram os módulos futuros (calendário, tarefas, tarefas domésticas, medicação, plano de estudo, finanças), já que a barra tem cinco lugares? | **Decidido em 2026-12-10 (r01):** o membro configura a ordem dos destinos; o que não cabe na barra vai para o item "Mais"; a mesma configuração escolhe os atalhos do Início (`RF-APP-NAV-010`, `RF-INI-ATALHO-*`). | `RF-APP-NAV-001`, `RF-APP-NAV-010`, `RN-APP-NAV-002`; PQ-255 |
| APP-P-06 | Onde ficam o próprio perfil e a conta (sair, excluir conta, idioma)? | **Decidido em 2026-12-10 (r01): aceita a sugestão.** Em Família, no próprio perfil, como nos protótipos aprovados (PerfilAdulto `proprio*`); sem destino próprio. No rail expandido, "Conta" pode aparecer como item secundário (`placement: secondary` em `@mfp/web-navigation`) | `RF-APP-NAV-001`; PQ-256 |
| APP-P-07 | Onde fica "Personalizar navegação", o Início pode sair da primeira posição e a ordem vale em todos os aparelhos? | **Decidido em 2026-12-10 (r02): aceita a sugestão.** Em "Mais" (quando existe) e nas preferências do próprio perfil; o Início fica fixo na primeira posição; a ordem é do membro e vale em todos os aparelhos dele; "Restaurar padrão" volta à ordem de fábrica | `RF-APP-NAV-010`, `RN-APP-NAV-013`; PQ-263 |
| APP-P-08 | Rail e gaveta também usam "Mais"? | **Decidido em 2026-12-10 (r02): aceita a sugestão.** O rail mostra os mesmos itens da barra (até 4 destinos + "Mais"); a gaveta (`large`/`xlarge`) tem espaço e lista todos os destinos na ordem do membro, sem "Mais" | `RF-APP-NAV-010`, `RN-APP-NAV-002`; PQ-264 |
| APP-P-09 | No computador (`web-app` em janela `expanded` ou maior, com mouse), como o membro força a atualização, já que puxar a tela é um gesto de toque? | **Decidido em 2026-12-10 (r03): aceita a sugestão.** Botão "Atualizar" (ícone) na TopBar de toda tela com dados, a partir de `expanded`; no celular e no tablet, puxar para atualizar; o atalho de teclado do navegador (F5) recarrega a página como hoje | `RF-APP-DADOS-002`; PQ-268 |
| APP-P-10 | Quando a tela avisa que o dado pode estar desatualizado, com conexão? | **Decidido em 2026-12-10 (r03): aceita a sugestão.** Só quando a última atualização falhou ou está sem conexão ("Sem conexão, mostrando dados de {hora}"); com conexão e atualização em andamento, um indicador discreto de progresso no topo, sem texto | `RF-APP-DADOS-003`; PQ-269 |
| APP-P-11 | Com o teclado aberto no treino, o que acontece com o painel de descanso? | Vira uma linha com o tempo e "Pular", logo acima de "Registrar série"; a contagem continua e o painel volta ao normal quando o teclado fecha. Alternativa: esconder o descanso enquanto o teclado está aberto (decidido em 2026-12-17, APP-P-11) | `RF-APP-TELA-001`, `RN-APP-TELA-003`; `DEC-570` |
| APP-P-12 | Fechar uma folha com algo digitado e não salvo deve perguntar antes? | Sim, só quando algo mudou; folha sem mudança fecha direto. Alternativa: fechar sempre e perder o que foi digitado (decidido em 2026-12-17, APP-P-12) | `RF-APP-TELA-002`, `RN-APP-TELA-006`; `DEC-570` |
| APP-P-13 | Qual tom para o tema escuro? | **Opção B**, fundo `#282820`, a mais clara das duas (decidido em 2026-12-17, `DEC-571`). [Comparação](../../05-design/design-system/propostas/2026-12-16-tema-escuro/index.html) | ADR-0079 |
| APP-P-14 | Incluir já o seletor de tema (Sistema, Claro, Escuro) nas preferências do perfil? | **Seguir o sistema por padrão**, com a configuração Sistema, Claro ou Escuro na nova tela de configurações do membro, do módulo 01 (decidido em 2026-12-17, `DEC-572`; `BL-IDF-TEMA-01`) | `RNF-USAB-003`, `RN-APP-DADOS-006`, ADR-0079 |
| APP-P-15 | Qual desenho para o logo sem o F? | Opção A, quatro blocos: é a própria arte da marca em recorte quadrado. Opção B, disco e dois blocos, fica mais perto do ícone de hoje, mas lembra o desenho comum de "pessoa". [Comparar lado a lado](../../05-design/marca/propostas/2026-12-16-sem-f/index.html) (decidido em 2026-12-17, APP-P-15) | ADR-0080; `DEC-574` |
| APP-P-16 | O estado `selo` do protótipo NavegacaoPrincipal é igual ao `padrao`, porque Família já mostra o selo do convite expirado nos dois. Aceitar assim? | **Não:** o estado `padrao` do protótipo fica sem selo, e só o estado `selo` o mostra (decidido em 2026-12-17, `DEC-573`) | `RF-APP-NAV-006` |
| APP-P-17 | "Descartar o que você digitou?" não serve quando só uma escolha mudou. Qual texto usar? | **"Descartar o que você mudou?"** em todas as folhas, para digitação e escolha, com os mesmos botões "Continuar editando" e "Descartar". Alternativa: dois textos, um para cada caso (decidido em 2026-12-17, APP-P-17) | `RF-APP-TELA-002`, `RN-APP-TELA-006`; `DEC-575`, `DEC-631`, `DEC-635` |
