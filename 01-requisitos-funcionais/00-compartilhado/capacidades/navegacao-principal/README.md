---
id: CAP-APP-NAV
status: aprovado
aprovado_em: 2026-12-10   # revisão r02
deriva_de: [01-requisitos-funcionais/00-compartilhado, 03-arquitetura/01-sistema/02-decisoes-adr/0028-layout-adaptativo-por-classes-de-janela.md, 05-design/design-system/componentes/3-aprovado/TabBar, 05-design/design-system/componentes/3-aprovado/NavigationRail, 05-design/design-system/adaptatividade.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# navegacao-principal

## Resumo

A navegação principal leva o membro a qualquer área do app (hoje: Início, Alimentação, Saúde, Assistente, Família) de qualquer tela raiz, na ordem que o membro escolher e com os mesmos nomes; o que não cabe na barra fica em "Mais". A forma muda com a largura da janela (barra inferior no celular, rail no foldable e no tablet, gaveta em telas largas) sem perder o lugar em que o membro estava. Esta capacidade reúne o comportamento que antes estava só no design ([TabBar](../../../../05-design/design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../05-design/design-system/componentes/3-aprovado/NavigationRail/README.md), [`adaptatividade.md` §3.1](../../../../05-design/design-system/adaptatividade.md#31-navegação-barra--rail--gaveta)) e no [ADR-0028](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0028-layout-adaptativo-por-classes-de-janela.md). O design continua a casa da aparência; aqui fica o comportamento verificável.

## Atores

Membro e dependente com conta vinculada.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-APP-NAV-001 | Destinos principais e ordem padrão | ADR-0028; TabBar e NavigationRail (aprovados em 2026-12-08); revisão r01 (APP-P-05) | aprovado |
| RF-APP-NAV-002 | Forma da navegação pela largura da janela | ADR-0028; `adaptatividade.md` §3.1 | aprovado |
| RF-APP-NAV-003 | Trocar de destino sem perder o lugar | TabBar ("a troca preserva o destino ativo e o estado de cada destino"); (decidido em 2026-12-10, APP-P-01) para tocar no destino ativo | aprovado |
| RF-APP-NAV-004 | Destino atual visível e anunciado | TabBar e NavigationRail (estados e acessibilidade) | aprovado |
| RF-APP-NAV-005 | Onde a navegação aparece e onde some | protótipos aprovados do módulo 01 (Login, Termos, CriarFamilia, AceitarConvite, Convite, Dependente, PerfilAdulto) e do módulo 03 (TreinoGuiado); `plataformas.md` (teclado) | aprovado |
| RF-APP-NAV-006 | Selo de atenção num destino | TabBar (variante "com selo") | aprovado |
| RF-APP-NAV-007 | Seções dentro de um destino, com voltar entre seções | revisão r01 (voltar entre seções); telas de Saúde do módulo 03 (seletor "Treinos · Objetivos · Medidas", PR 14, em revisão); `adaptatividade.md` §3.1 (subseções na gaveta); (decidido em 2026-12-10, APP-P-03) para Alimentação | aprovado |
| RF-APP-NAV-008 | Mesma navegação para o dependente | InicioDependente (aprovada); `RF-IDF-MEMBRO-005` | aprovado |
| RF-APP-NAV-009 | Endereços no navegador e "voltar" | `@mfp/web-navigation`; (decidido em 2026-12-10, APP-P-02), (decidido em 2026-12-10, APP-P-04) | aprovado |
| RF-APP-NAV-010 | Ordem dos destinos configurável e item "Mais" | revisão r01 (decidido em 2026-12-10, APP-P-05); (decidido em 2026-12-10, APP-P-07), (decidido em 2026-12-10, APP-P-08) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Design: componentes [TabBar](../../../../05-design/design-system/componentes/3-aprovado/TabBar/README.md), [NavigationRail](../../../../05-design/design-system/componentes/3-aprovado/NavigationRail/README.md) e [SegmentedControl](../../../../05-design/design-system/componentes/2-em-revisao/SegmentedControl/README.md); padrão de layout em [`adaptatividade.md` §3.1](../../../../05-design/design-system/adaptatividade.md#31-navegação-barra--rail--gaveta); comportamento por plataforma em [`plataformas.md`](../../../../05-design/design-system/plataformas.md); telas de referência: [Familia](../../../../05-design/telas/3-aprovado/identidade-e-familia/Familia/README.md), [FamiliaAdaptativa](../../../../05-design/telas/2-em-revisao/identidade-e-familia/FamiliaAdaptativa/README.md), [InicioDependente](../../../../05-design/telas/3-aprovado/identidade-e-familia/InicioDependente/README.md).
- RNF: `RNF-USAB-001`, `RNF-USAB-004` (alvo de toque), `RNF-USAB-005` (escala de fonte), `RNF-USAB-006` (leitores de tela), `RNF-USAB-007` (layout adaptativo), `RNF-USAB-009` (teclado e foco na web), `RNF-COMPAT-004`.
- Arquitetura: [ADR-0028](../../../../03-arquitetura/01-sistema/02-decisoes-adr/0028-layout-adaptativo-por-classes-de-janela.md); módulo técnico `navigation` em [`09-modulos-e-camadas`](../../../../03-arquitetura/01-sistema/09-modulos-e-camadas/README.md) (Android `NavigationSuiteScaffold`, iOS `TabView` com `.sidebarAdaptable`, web `@mfp/web-navigation` + `.mfp-shell`).
- Validação: `06-qualidade/validacoes/00-compartilhado/navegacao-principal/` (um registro por RF implementado; mudança em RF, regra, tela ou componente já validado → `validacao.py impacto` e revalidação, ver `01-requisitos-funcionais/README.md`).
