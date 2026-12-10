---
id: MEM-LOG-2026-12-10-26
iteracao: 26
status: ativo
data: 2026-12-10
executado_por: Claude (Opus 5.5)
pedido: "98-prompt/2026-12-10-001-requisitos-compartilhados.md"
atualizado: 2026-12-10
---

# Iteração 26: área de requisitos genéricos do app (navegação principal) e módulo Início

## O que foi feito

| Onde | Mudança |
|---|---|
| `01-requisitos-funcionais/00-compartilhado` | Área nova (`MOD-APP`, sigla `APP`) para requisitos que valem para o app inteiro (Android, iOS, `web-app`). Primeira capacidade: `navegacao-principal` (`CAP-APP-NAV`), com `RF-APP-NAV-001` a `-009`, `RN-APP-NAV-001` a `-012`, `FL-APP-NAV-01` a `-03` e uso via assistente (nenhuma ferramenta; atalho do cartão de resultado abre a tela no destino dono). Perguntas `APP-P-01` a `-06` (PQ-251 a PQ-256). |
| Origem do conteúdo | Não havia RF de navegação em nenhum módulo; o comportamento estava só no design (TabBar e NavigationRail aprovados, `adaptatividade.md` §3.1), no ADR-0028 e nos protótipos aprovados do módulo 01. A branch do módulo 03 (PR 14) traz o seletor de seção de Saúde ("Treinos · Objetivos · Medidas"), que virou `RN-APP-NAV-008`. Nada foi movido: os documentos de design aprovados **não** foram editados (mudar o conteúdo invalidaria a aprovação pelo hash); os RF apontam para eles. |
| `01-requisitos-funcionais/README.md`, `AGENTS.md` | Linha do módulo na tabela, regra "requisito do app inteiro vai em `00-compartilhado`", sigla `APP` e mapa de pastas. |
| `06-qualidade/rastreabilidade` | Seção 1.0 com as 9 linhas `RF-APP-NAV-*` (todas `NI`). |
| `08-governanca/backlog/perguntas-em-aberto.md` | Seção 17, PQ-251 a PQ-256 (a partir de 251 porque as branches dos módulos 01 e 03 usam até PQ-250). |
| `05-design/design-system/adaptatividade.md` | Aponta para os RF da navegação (o documento está `proposto`, sem aprovação a invalidar). |
| `01-requisitos-funcionais/07-inicio` | Pedido seguinte do responsável: "mapeie o início como uma área nova, deixe o 00-compartilhado apenas para requisitos realmente genéricos a todos os módulos e que todos precisam ter awareness". Módulo `MOD-INI` (sigla `INI`) com `primeiros-passos` (`RF-INI-PASSOS-001` a `-003`) e `resumo-do-dia` (`RF-INI-RESUMO-001` a `-008`), a partir do protótipo arquivado `Main.dc.html`, da `VIS-JOR-01` e dos RF dos módulos 01 a 03. Perguntas `INI-P-01` a `-06` (PQ-257 a PQ-262). O Início do dependente continua no módulo 01. O README do `00-compartilhado` ganhou o critério de entrada. |
| `10-revisoes-de-requisitos/00-compartilhado` e `07-inicio` | Auditorias de 2026-12-10 (00: 0/9; 07: 0/11; RFs não aprovados, sem tela, sugestões a confirmar) e rodadas r01 (00: 17 itens; 07: 20 itens). |

## Pendências

- Responder APP-P-01 a APP-P-06 e INI-P-01 a INI-P-06 nas rodadas r01.
- Desenhar a tela do Início do adulto (`05-design/telas/1-rascunho/inicio/`), que a auditoria do 07 pede.
- A auditoria pede telas em `05-design/telas/<etapa>/compartilhado/` que citem os `RF-APP-NAV-*`; hoje o comportamento aparece só nos componentes e nas telas de outros módulos. Um protótipo da "moldura" do app (barra, rail, gaveta, seções) resolveria.
- Quando o PR 14 for mergeado, conferir que as telas de Saúde citam `RF-APP-NAV-007` e que TreinosPlano ganhou o seletor.
