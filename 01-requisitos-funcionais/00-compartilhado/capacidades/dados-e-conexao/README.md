---
id: CAP-APP-DADOS
status: aprovado
deriva_de: [01-requisitos-funcionais/00-compartilhado, 03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md, 02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-11
aprovado_em: 2026-12-11   # revisão r04 do 00-compartilhado
---

# dados-e-conexao

## Resumo

Toda tela que mostra dados do usuário ou da família se comporta do mesmo jeito: **abre com o que está guardado** e atualiza sozinha (offline first para exibir); o membro pode **puxar a tela para forçar a atualização** quando achar que algo está desatualizado; **sem conexão**, a tela continua legível e diz de quando são os dados, e as ações que mudam dados da família ficam indisponíveis (online first para agir). Origem: revisão r01 do `07-inicio` (INI-P-05, "offline first para exibir, online first para ações; a experiência degrada, mas a app continua usável") e revisão r02 do `00-compartilhado` (pull-to-refresh "em todas as telas já definidas"). A decisão técnica está no [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md).

## Atores

Membro adulto e dependente com conta vinculada.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-APP-DADOS-001 | Abrir com o que está guardado e atualizar sozinho | INI-P-05 (r01 do `07-inicio`); ADR-0042; `RNF-DISP-007`; esqueleto com brilho (`BL-APP-DADOS-01`, revisto em 2026-12-14) | proposto |
| RF-APP-DADOS-002 | Puxar para atualizar | revisão r02 do `00-compartilhado` (ADR-0042); (decidido em 2026-12-10, APP-P-09) | aprovado |
| RF-APP-DADOS-003 | Sem conexão: a tela continua legível | INI-P-05; ADR-0042; (decidido em 2026-12-10, APP-P-10) | aprovado |
| RF-APP-DADOS-004 | Sem conexão: ações da família ficam indisponíveis | INI-P-05; ADR-0042 | aprovado |
| RF-APP-DADOS-005 | Preferências e trabalho em andamento sem conexão | ADR-0042; ADR-0038 (PR 14) | aprovado |
| RF-APP-DADOS-006 | Voltar de uma criação atualiza a tela de origem | `BL-APP-DADOS-02` (pedido do responsável, 2026-12-14); `DEC-520` | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Telas já definidas que passam a seguir esta capacidade

O pedido da r02 foi levar o puxar para atualizar a **todas as telas já definidas**. Como esta capacidade é genérica, ela vale para elas sem editar cada requisito. Os protótipos aprovados **não foram editados**, porque mudar o conteúdo invalidaria a aprovação pelo hash. Cada tela abaixo precisa ganhar no design o gesto de puxar, o indicador de atualização e o estado "sem conexão", e por isso volta à revisão de design.

| Módulo | Tela | Etapa hoje | O que muda |
|---|---|---|---|
| 01 | [Familia](../../../../05-design/telas/3-aprovado/identidade-e-familia/Familia/README.md), [FamiliaAdaptativa](../../../../05-design/telas/3-aprovado/identidade-e-familia/FamiliaAdaptativa/README.md) | aprovado | Puxar para atualizar a lista de membros; "Adicionar membro" indisponível sem conexão |
| 01 | [PerfilAdulto](../../../../05-design/telas/3-aprovado/identidade-e-familia/PerfilAdulto/README.md), [MembroPendente](../../../../05-design/telas/3-aprovado/identidade-e-familia/MembroPendente/README.md), [Dependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/Dependente/README.md) | aprovado | Puxar para atualizar; ações (promover, remover, reenviar convite) indisponíveis sem conexão |
| 01 | [InicioDependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/README.md) | aprovado | Puxar para atualizar os cartões; "Salvar metas" indisponível sem conexão |
| 03 (PR 14) | TreinosPlano | em revisão | Puxar para atualizar o plano |
| 03 (PR 14) | Objetivos, Progresso, AvaliacaoCorporal, BibliotecaExercicios, ResumoTreino | aprovado | Puxar para atualizar; registrar medida e criar objetivo indisponíveis sem conexão |
| 03 (PR 14) | ExecucaoTreino | aprovado | **Sem** puxar para atualizar (tarefa em andamento); séries registradas offline seguem `RN-SAU-EXECUCAO-010` (exceção do ADR-0042) |
| 07 | Início (ainda sem tela) | — | Nasce com puxar para atualizar (`RN-INI-RESUMO-007`) |

Telas sem dados do usuário (Login, Termos, CriarFamilia, AceitarConvite, Convite, Compartilhar) não mudam.

## Relações

- Arquitetura: [ADR-0042](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0042-offline-first-para-leitura-online-first-para-acoes.md); ADR-0038 (armazenamento local, PR 14).
- RNF: `RNF-DISP-007` ([disponibilidade e resiliência](../../../../02-requisitos-nao-funcionais/01-sistema/disponibilidade-e-resiliencia/README.md)), `RNF-USAB-011`, `RNF-USAB-006` (anúncio do estado de atualização).
- Design: o gesto e o indicador de atualização, e o aviso de "sem conexão" (Banner), precisam de definição no design system. O primeiro carregamento usa o componente [Skeleton](../../../../05-design/design-system/componentes/2-em-revisao/Skeleton/README.md) (em revisão, 2026-12-14).
- Validação: `06-qualidade/validacoes/00-compartilhado/dados-e-conexao/`.
