---
id: MEM-LOG-2026-12-10-26
iteracao: 26
status: ativo
data: 2026-12-10
executado_por: Claude (Opus 5.5)
pedido: "98-prompt/2026-12-10-001-requisitos-compartilhados.md"
atualizado: 2026-12-10
resumo: "Área `00-compartilhado` (sigla `APP`) para requisitos genéricos a todos os módulos: `navegacao-principal` (`RF-APP-NAV-001` a `-009`, PQ-251 a PQ-256); módulo `07-inicio` (sigla `INI`, `RF-INI-*`, PQ-257 a PQ-262); rodadas r01"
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

## Revisão r01 (mesmo dia)

Decisões registradas (`registrar --propagar`) e retrabalho, detalhado na [ata](../../08-governanca/atas-e-decisoes/2026-12-10-revisao-r01-compartilhado-e-inicio.md):
- Navegação: ordem dos destinos configurável com item "Mais" (APP-P-05) → `RF-APP-NAV-010`, `RN-APP-NAV-013`, `FL-APP-NAV-04`; voltar entre seções em `RF-APP-NAV-007`.
- Início: passo "Cadastrar o primeiro treino"; pilha de avisos; janelas de refeição; capacidade nova `atalhos` (`RF-INI-ATALHO-001` a `-003`), escolhidos em "Personalizar navegação".
- ADR-0042 (proposto): offline first para exibir, online first para agir (INI-P-05).
- Perguntas novas: PQ-263 a PQ-267 (APP-P-07, 08; INI-P-07 a 09).
- Rodadas r02 geradas. Itens aprovados cuja única mudança foi trocar `[sugestão X]` por `(decidido em ..., X)` voltam como alterados porque a normalização 5 do hash ainda está só na branch do PR 14; depois do merge, `rebasear` restaura essas aprovações.

## Revisão r02

- `00-compartilhado`: navegação aprovada; ADR-0042 voltou com pedido de pull-to-refresh aplicado a todas as telas já definidas → capacidade `dados-e-conexao` (`RF-APP-DADOS-001` a `-005`), ADR-0042 atualizado, APP-P-09 e 10 (PQ-268, 269).
- `07-inicio`: aprovado, salvo a saudação (`RN-INI-RESUMO-001` com faixas de horário local) e o nome "Lanche da noite" / "Late-night snack" (também no cardápio, módulo 02).
- Rodadas r03 geradas.

## Pendências

- Revisão de design das telas listadas em `dados-e-conexao` (pull-to-refresh e botão "Atualizar").

- Rodadas r02 dos dois módulos.
- Desenhar a tela do Início do adulto (`05-design/telas/1-rascunho/inicio/`), que a auditoria do 07 pede.
- A auditoria pede telas em `05-design/telas/<etapa>/compartilhado/` que citem os `RF-APP-NAV-*`; hoje o comportamento aparece só nos componentes e nas telas de outros módulos. Um protótipo da "moldura" do app (barra, rail, gaveta, seções) resolveria.
- Quando o PR 14 for mergeado, conferir que as telas de Saúde citam `RF-APP-NAV-007` e que TreinosPlano ganhou o seletor.
