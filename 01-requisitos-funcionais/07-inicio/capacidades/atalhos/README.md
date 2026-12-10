---
id: CAP-INI-ATALHO
status: aprovado
aprovado_em: 2026-12-10   # revisão r02
deriva_de: [01-requisitos-funcionais/07-inicio, 01-requisitos-funcionais/00-compartilhado/capacidades/navegacao-principal]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-10
---

# atalhos

## Resumo

O Início mostra atalhos para destinos e seções que o membro escolhe, na mesma tela em que ele ordena a navegação ("Personalizar navegação", `RF-APP-NAV-010`). Os atalhos servem principalmente para o que ficou em "Mais" quando o app tiver mais módulos do que cabem na barra. Origem: revisão r01 do `00-compartilhado` (decidido em 2026-12-10, APP-P-05: "linkar com customização de atalhos na tela de início").

## Atores

Membro adulto (o dependente com conta vinculada usa o Início do módulo 01).

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-INI-ATALHO-001 | Atalhos no Início | revisão r01 (APP-P-05); (decidido em 2026-12-10, INI-P-09) | aprovado |
| RF-INI-ATALHO-002 | Escolher os atalhos junto com a navegação | revisão r01 (APP-P-05); (decidido em 2026-12-10, APP-P-07) | aprovado |
| RF-INI-ATALHO-003 | Atalhos padrão | (decidido em 2026-12-10, INI-P-09) | aprovado |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Navegação: `RF-APP-NAV-010`, `RN-APP-NAV-013`, `FL-APP-NAV-04` (`00-compartilhado`).
- Design: ainda sem tela; os componentes de navegação aprovados (TabBar, NavigationRail) não têm o item "Mais", que precisará de revisão de design.
- Arquitetura: preferência do membro guardada e sincronizada como em ADR-0042.
- Validação: `06-qualidade/validacoes/07-inicio/atalhos/`.
