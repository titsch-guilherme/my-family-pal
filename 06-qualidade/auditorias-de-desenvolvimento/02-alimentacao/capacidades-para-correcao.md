# Módulo 02: capacidades para corrigir depois da integração

O módulo 02 entrou na `main` sem passar no G0 (DEC-330). As capacidades seguem uma por PR, cada uma com captura a 95% e G0 parcial, e a alimentação fica escondida no web-app de dev e de prod até a capacidade passar no próprio G0.

Fonte: auditoria de 2026-12-14 (`2026-12-13-auditoria-dev.json` e `aderencia-design.json`, SHA do PR 67). Aderência em tema claro, média das capturas de cada tamanho. O iOS não tem comparação nesta rodada: a última, antes das correções de hoje, deu média de 74% no celular. O web só tem comparação das capturas registradas no manifesto (catálogo de alimentos e restrições); a última rodada completa deu 75% no celular.

## Resumo do módulo

- 71 RFs: nenhum completo, 69 parciais, 2 não iniciados (RF-ALI-MACRO-010 e -012, adiados pela DEC-070 até o `servico-saude` publicar peso e objetivo).
- 182 de 197 cenários com teste passando.
- Specs continuam "em implementação" nos quatro componentes (serviço, web, Android, iOS).

## Por capacidade

Ordem sugerida: da que tem menos telas e mais aderência para a que tem mais trabalho.

| Ordem | Capacidade | RFs | Telas | Android (compact / medium / expanded / large) | Web (compact / medium) | Piores estados no Android (compact) |
|---|---|---|---|---|---|---|
| 1 | catalogo-de-receitas | 8 | Receitas | 75 / 75 / 72 / 65 | sem comparação | criar 66, ações 67, editar 67 |
| 2 | cardapio-semanal | 11 | Cardapio | 76 / 76 / 74 / 66 | sem comparação | duplicar refeição 62, avisos 67, aprovado 68 |
| 3 | catalogo-de-alimentos | 17 | Alimentos, AdicionarAlimento | 73 / 73 / 73 / 66 | 88 / 92 | adicionado 63, ações 64, detalhe da família 66 |
| 4 | diario-alimentar | 17 | Diario, AdicionarAlimento | 73 / 73 / 71 / 63 | sem comparação | editar 57, comi o planejado 63, copiado 65; falta o estado sem conexão nas três plataformas |
| 5 | preferencias-e-restricoes | 6 | Restricoes (e avisos em outras telas) | 68 / 71 / 71 / 64 | 88 / 98 | salvo 59, ver 63, dependente 65; faltam os chips de membro |
| 6 | macros-por-membro | 12 (2 adiados) | MetaNutricional, Cardapio | 68 / 67 / 68 / 61 | sem comparação | sem meta 48, dependente 62, sugerida 62; faltam os chips de membro |

## O que vale para todas

- O tamanho `large` é o pior em todas as capacidades: conferir a largura máxima do conteúdo e o painel de detalhe antes de mexer tela por tela.
- Correções já no código e ainda não recapturadas: seletor de seções do Android sem cortar "Cardápio" (8b206c50), campos de porções sem unidade e "Meta sem meta" com a ilustração e o botão na largura toda (16a20a46). O Android e o iOS dessas duas últimas não foram compilados.
- Ao recapturar, importar também as capturas do iOS e do web no manifesto (`importar-capturas`) antes do `comparar-design`, senão a comparação daquela plataforma some da rodada.
- Corrigir no componente compartilhado do design system quando a diferença se repete em várias telas, e recapturar só o que mudou.
