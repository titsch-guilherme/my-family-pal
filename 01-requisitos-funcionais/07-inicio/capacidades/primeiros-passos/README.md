---
id: CAP-INI-PASSOS
status: proposto
reaberto_em: 2026-12-20   # RF-INI-PASSOS-004 (INI-01); aprovada antes em 2026-12-10, r02
deriva_de: [01-requisitos-funcionais/07-inicio, 00-visao/personas-e-jornadas]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-20
---

# primeiros-passos

## Resumo

Quem acabou de criar a família chega a um Início ainda sem cardápio, treino nem membros. Em vez de uma área vazia, o Início sugere os próximos passos (adicionar membros, cadastrar a primeira receita, cadastrar o primeiro treino, falar com o assistente; o treino entrou na revisão r01), cada um levando à tela certa. A jornada `VIS-JOR-01` aponta "área vazia sem orientação desanima" como risco, e `RF-IDF-FAMILIA-001` já diz que o Início sugere "Adicionar membros".

## Atores

Administrador de família nova; qualquer adulto que entra numa família sem cardápio nem receitas.

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-INI-PASSOS-001 | Sugerir os primeiros passos | `VIS-JOR-01` (etapa 5); `RF-IDF-FAMILIA-001`; (decidido em 2026-12-10, INI-P-01) | aprovado |
| RF-INI-PASSOS-002 | Passo feito some da lista | (decidido em 2026-12-10, INI-P-01) | aprovado |
| RF-INI-PASSOS-003 | Dispensar os primeiros passos | (decidido em 2026-12-10, INI-P-01) | aprovado |
| RF-INI-PASSOS-004 | Guia por módulo no Início | feedback INI-01 (`BL-INI-GUIA-01`); pedido do responsável em 2026-12-20; [sugestão INI-P-16] | proposto |

## Documentos

- [Histórias de usuário](historias-de-usuario/README.md)
- [Regras de negócio](regras-de-negocio/README.md)
- [Fluxos](fluxos/README.md)
- [Uso via assistente](uso-via-assistente/README.md)

## Relações

- Guia por módulo: componente [SetupGuide](../../../../05-design/design-system/componentes/3-aprovado/SetupGuide/README.md), o mesmo do guia do cardápio (`RF-ALI-CARDAPIO-013`, PR 394); tela [InicioPainel](../../../../05-design/telas/2-em-revisao/inicio/InicioPainel/README.md), estado `familiaNova`.
- Design anterior: ainda sem tela; o protótipo arquivado [`Main.dc.html`](../../../../05-design/_arquivo/0-prototipo-inicial/Main.dc.html) mostra o Início com dados, não o da família nova.
- Requisitos ligados: `RF-IDF-FAMILIA-001` (família nova), `RF-IDF-CONVITE-*` (adicionar membros), `RF-ALI-RECEITA-003` (criar receita), `RF-SAU-TREINO-003` (criar treino), `04-assistente-ia` (conversa).
- RNF: `RNF-USAB-010` (eficiência nas tarefas principais), `RNF-USAB-011`.
- Validação: `06-qualidade/validacoes/07-inicio/primeiros-passos/`.
