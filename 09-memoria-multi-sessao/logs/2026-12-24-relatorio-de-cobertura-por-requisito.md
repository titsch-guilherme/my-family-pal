---
status: ativo
resumo: Relatório de cobertura dos 485 RFs por plataforma e dos casos de teste por camada, guardado em 08-governanca/relatorios
---
# 2026-12-24: Relatório de cobertura por requisito

- Pedido: estado de cada RF por plataforma e cobertura dos casos de teste, guardado com data na pasta de governança.
- **Pasta nova:** `08-governanca/relatorios/`, para fotografias datadas da situação do projeto.
- **Como foi medido:** leitura das histórias, tabelas de casos, registros de validação e matrizes de E2E da `main` em `e236934fad`. Nenhum teste foi rodado de novo.
- **Achados:** 144 RFs têm a base a revalidar. Os nove `RF-IDF-SENHA-*` não têm registro de validação, embora o login com senha já exista, e por isso aparecem quase todos como "sem prova".
