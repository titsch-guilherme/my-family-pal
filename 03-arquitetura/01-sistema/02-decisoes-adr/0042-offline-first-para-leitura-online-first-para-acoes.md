---
id: ADR-0042
status: aprovado
deriva_de: [01-requisitos-funcionais/07-inicio/README.md (INI-P-05, revisão r01 de 2026-12-10), revisão r02 de 2026-12-10 (pull-to-refresh), 01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao, RNF-DISP-007, ADR-0022, ADR-0031, ADR-0032, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade]
afeta: [app-android, app-ios, web-app, 01-requisitos-funcionais/07-inicio, 01-requisitos-funcionais/00-compartilhado, 03-arquitetura/01-sistema/09-modulos-e-camadas]
atualizado: 2026-12-11
aprovado_em: 2026-12-11   # revisão holística (00-compartilhado)
---

# ADR-0042 — Offline first para exibir, online first para agir

## Contexto

- Na revisão r01 do módulo `07-inicio` (2026-12-10), o responsável aprovou a INI-P-05 (o Início mostra o último conteúdo carregado quando está sem conexão) e pediu um ADR para o **armazenamento e o carregamento** do Início, "talvez expandindo para toda a app". A regra dada: **a app segue o padrão offline first para exibir informações do usuário e online first para executar ações; se o usuário fica offline, a experiência degrada, mas a app continua usável**.
- `RNF-DISP-007` (proposto) já pede "dados recentes em cache legíveis offline; escritas enfileiradas ou erro claro", sem dizer qual dos dois.
- O ADR-0038 (armazenamento local nos apps, aprovado na branch do módulo 03, PR 14, ainda não mergeado) define **onde** e **com que proteção** cada classe de dado fica no aparelho: credenciais, preferências, cache de leitura, trabalho em andamento e fila de envio. Este ADR define **quando** se lê do aparelho e quando uma ação pode acontecer sem rede. Os dois se complementam.

## Decisão

### 1. Exibir: offline first

- Toda tela que mostra dados do usuário ou da família **abre com o que está guardado no aparelho** (cache de leitura) e atualiza em segundo plano: *stale-while-revalidate*. O membro nunca espera a rede para ver algo que já viu.
- Sem conexão, a tela mostra o conteúdo guardado com a indicação da hora ("Sem conexão, mostrando dados de {hora}"). Uma parte sem cache mostra o próprio estado vazio ou de erro, sem derrubar o resto da tela (ex.: cartões do Início, `RN-INI-RESUMO-007`).
- O cache de leitura segue as regras de proteção, expiração e limpeza do ADR-0038 (dono, apagado ao sair da conta ou da família).
- **Atualizar sob demanda (pull-to-refresh):** toda tela que mostra dados do usuário ou da família deixa o membro forçar a atualização, para quando suspeita de algo desatualizado. No celular é o gesto de puxar a lista para baixo; em telas largas (a partir de `expanded`, ADR-0028) há também o botão "Atualizar" na barra do topo. A atualização forçada ignora a idade do cache, mostra um indicador enquanto busca e, se falhar, mantém o conteúdo guardado com o aviso da hora. Telas que só registram trabalho em andamento (ex.: execução do treino) não têm o gesto. Requisito: `RF-APP-DADOS-002` ([`dados-e-conexao`](../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/README.md)).
- **web-app:** o cache de leitura fica em memória durante a sessão da aba (regra do `web-app` de não persistir dados sensíveis no navegador, mantida pelo ADR-0038). Na web, "offline first" vale enquanto a aba está aberta; recarregar sem rede mostra o estado sem conexão.

### 2. Agir: online first

- Ações que **mudam dados da família ou de outro membro** (aprovar cardápio, convidar, criar ou excluir receita, alterar treino de outro membro) **exigem conexão**. Sem rede, a ação fica indisponível com a mensagem "Sem conexão. Tente quando estiver online"; nada é enfileirado para depois.
- Exceções, que valem na hora no aparelho e são enviadas quando a conexão volta (fila de envio do ADR-0038, com chave de idempotência):
  1. **Preferências do próprio membro**: dispensar aviso ou primeiros passos, ordem da navegação, atalhos do Início, idioma, tema. Conflito entre aparelhos: vale a mais recente.
  2. **Trabalho em andamento** que o requisito do módulo já permite offline (ex.: séries da sessão de treino em andamento, `RN-SAU-EXECUCAO-010` no PR 14).
- Uma exceção nova precisa de requisito no módulo dono e de mudança neste ADR.

### 3. Onde fica o código

- Repositórios dos módulos de domínio leem primeiro do cache (`core:storage` no Android, `MFPStorage` no iOS, cache do TanStack Query no `web-app`) e expõem um estado com a idade do dado. O estado de conectividade vem de `core:networking` (Android), do pacote de rede do `Core` (iOS) e de `@mfp/web-networking` (web) ([`09-modulos-e-camadas`](../09-modulos-e-camadas/README.md)).

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| **Offline first para exibir, online first para agir** (escolhida) | Abertura instantânea; sem conflito de escrita em dados compartilhados da família; simples de testar | Ações ficam indisponíveis sem rede |
| Offline first completo (escritas enfileiradas) | Funciona tudo sem rede | Conflitos em dados compartilhados (dois adultos editam o mesmo cardápio); resolução complexa; contraria a regra do responsável |
| Online first para tudo | Mais simples | Tela vazia sem rede; abertura lenta; contraria `RNF-DISP-007` e a INI-P-05 |

## Consequências

- `RNF-DISP-007` fica respondido: leitura com cache; escrita com erro claro, salvo as exceções do item 2.
- Todo módulo com tela precisa conhecer esta regra. Ela virou requisito genérico em [`00-compartilhado/capacidades/dados-e-conexao`](../../../01-requisitos-funcionais/00-compartilhado/capacidades/dados-e-conexao/README.md) (`RF-APP-DADOS-001` a `-005`), que lista as telas já definidas que passam a segui-la (módulos 01, 03 e 07).
- Os protótipos aprovados dessas telas ainda não mostram o pull-to-refresh nem o botão "Atualizar": precisam de revisão de design (não foram editados para não invalidar a aprovação).
- Testes: cada tela com dados é testada com rede desligada (cache presente e ausente) e cada ação com rede desligada (indisponível ou enfileirada, conforme o item 2).
- O componente de aviso de "sem conexão" precisa de desenho no design system.

## Perguntas

1. ~~Expandir para um requisito genérico em `00-compartilhado`?~~ Feito na revisão r02: capacidade `dados-e-conexao`.
2. Alternativa ao gesto no desktop: botão "Atualizar" na barra do topo a partir de `expanded` (APP-P-09, decidido em 2026-12-10).
3. Aviso de dado antigo só sem conexão ou após falha, sem aviso por idade com rede (APP-P-10, decidido em 2026-12-10).
