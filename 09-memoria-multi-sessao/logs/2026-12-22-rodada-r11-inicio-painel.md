---
status: ativo
---
# 2026-12-22: Rodada r11 do 07 (painel do Início pronto para o código)

- Pedido: Guilherme mandou retomar o Início em widgets, gerar o relatório de revisão e deixar pronto para a implementação. O código fica para depois da aprovação.
- A auditoria do painel aprovado na r10 achou regras que faltavam para programar. Viraram nove perguntas com sugestão aplicada nos requisitos e na tela: INI-P-18 a -26 (PQ-426 a PQ-434).
- Contratos propostos, sem rota nem código: `GetHomeNutritionSummary` e `GetHomeHealthSummary` (`x-contract.status: "proposed"`). A entrada de `GetHomeHealthSummary` em `read-scopes.json` entra com a rota; o teste do contrato ignora os propostos.
- Tela `InicioPainel`: estado novo `acimaDaMeta`, erro também no Dia completo e na Sequência, "4 de 7 receitas". A tela `Inicio` só ganhou o aviso de que vale até o painel entrar em cada plataforma.
- Prontos: 114 textos novos no catálogo, dados de exemplo do módulo (`07-inicio.json`), roteiro com os 11 estados do painel e as specs das três plataformas.
- DIV-209 aceita (o Assistente está escondido de propósito). DIV-210 continua aberta e será corrigida no primeiro PR de código do painel; o `pronto` acusa essa divergência até lá.
- Próximo: registrar as decisões da r11, propagar com o sim do Guilherme, rodar `pronto --carimbar` e começar pelo serviço e pelo web.
