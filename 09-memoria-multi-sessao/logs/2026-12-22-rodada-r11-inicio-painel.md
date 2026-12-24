---
status: ativo
resumo: "Rodada r11 do 07: o painel do Início pronto para o código (regras que faltavam, duas consultas propostas, textos, dados de exemplo e roteiro de captura)"
---
# 2026-12-22: Rodada r11 do 07 (painel do Início pronto para o código)

- Pedido: Guilherme mandou retomar o Início em widgets, gerar o relatório de revisão e deixar pronto para a implementação. O código fica para depois da aprovação.
- A auditoria do painel aprovado na r10 achou regras que faltavam para programar. Viraram nove perguntas com sugestão aplicada nos requisitos e na tela: INI-P-18 a -26 (PQ-426 a PQ-434).
- Contratos propostos, sem rota nem código: `GetHomeNutritionSummary` e `GetHomeHealthSummary` (`x-contract.status: "proposed"`). A entrada de `GetHomeHealthSummary` em `read-scopes.json` entra com a rota; o teste do contrato ignora os propostos.
- Tela `InicioPainel`: estado novo `acimaDaMeta`, erro também no Dia completo e na Sequência, "4 de 7 receitas". A tela `Inicio` só ganhou o aviso de que vale até o painel entrar em cada plataforma.
- Prontos: 114 textos novos no catálogo, dados de exemplo do módulo (`07-inicio.json`), roteiro com os 11 estados do painel e as specs das três plataformas.
- DIV-209 aceita (o Assistente está escondido de propósito). DIV-210 continua aberta e será corrigida no primeiro PR de código do painel; o `pronto` acusa essa divergência até lá.
- 2026-12-23 02:41 UTC: Guilherme aprovou a r11 inteira e a exceção da DIV-210 (DEC-315). Decisões registradas e propagadas.
- 2026-12-23 02:54 UTC: o `ci-docs` do PR 409 falha em três registros de Saúde só citados pelas regras do painel. Guilherme mandou integrar por exceção (DEC-316) e deixar as provas nos itens abertos do `RESUMO.md`.
- Próximo: merge do PR 409 e o código, começando por serviço e web, com a DIV-210 corrigida no primeiro PR.
