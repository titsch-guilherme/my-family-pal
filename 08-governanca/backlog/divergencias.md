---
id: GOV-DIVERGENCIAS
status: proposto
deriva_de: [08-governanca/atas-e-decisoes/2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md, 08-governanca/atas-e-decisoes/2026-12-11-prontidao-modulo-03.md, .claude/skills/sincronizar-prototipo/SKILL.md]
afeta: [08-governanca/backlog, 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md, 01-requisitos-funcionais, 05-design, 01-requisitos-funcionais/_artefatos/catalogo-de-textos]
atualizado: 2026-12-24
---

# Registro de divergências

**Cada divergência fica no arquivo dela, em [`divergencias/`](divergencias)** (`divergencias/DIV-501.md`), desde a `DEC-1360`. Este arquivo guarda as regras e as notas de cada módulo. Cadastrar: `python3 -I 08-governanca/_ferramentas/registros.py novo DIV DIV-NNN` com as células na ordem das colunas. Procurar: `python3 -I 08-governanca/_ferramentas/registros.py listar DIV 03-saude aberta`.

Oito números antigos têm mais de uma linha no arquivo, porque foram usados duas vezes antes dessa mudança: DIV-011 a 015, 156, 157 e 175. A lista é fechada.

Este é o registro mestre das **divergências entre artefatos já aprovados**: o requisito (história, cenário, regra), o protótipo (tela, estado, fluxo), o catálogo de textos, a configuração da auditoria e o código. Cada divergência recebe um ID `DIV-NNN` no momento em que é achada, seja pelo `auditoria_dev.py pre-voo`, pela `/sincronizar-prototipo`, por uma auditoria, por uma thread de plataforma ou numa revisão. Ela fica aqui até a correção ser feita **na casa do artefato**.

Origem: achado L3 da [revisão do vai e volta](../atas-e-decisoes/2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md). Três divergências do módulo 01 apareceram no fim, uma por vez, e não havia um lugar para cadastrá-las quando foram achadas.

## O que entra e o que não entra

| Entra | Não entra |
|---|---|
| Dois artefatos aprovados dizem coisas diferentes: o texto do RF contra o do protótipo, o cenário sem estado na tela, a tela mais antiga que o RF, a tela cobrada numa plataforma onde não existe, o texto do protótipo fora do catálogo, os protótipos irmãos que se contradizem | Pergunta sem resposta em nenhum artefato: vai para [`perguntas-em-aberto.md`](perguntas-em-aberto.md) (`PQ-NNN`) |
| Diferença entre o código e o protótipo que só se resolve mudando o protótipo ou o RF | Ajuste de código para seguir o protótipo: é trabalho normal da spec |
| | Decisão adiada de propósito: vai para [`decisoes-adiadas.md`](../../09-memoria-multi-sessao/decisoes-adiadas.md) (`ADI-NNN`) |

## Ciclo de vida

`aberta` → `decidida` (o responsável escolheu o lado; vira `DEC-NNN` no [registro de decisões](../atas-e-decisoes/decisoes-de-implementacao.md)) → `corrigida` (a mudança foi feita na casa do artefato e reaprovada na rodada indicada) → `fechada` (o pré-voo ou a auditoria não acusa mais).

**Classe da correção** (`AGENTS.md`, seção 7, regra 21; `DEC-054`). Na coluna "Decisão", `sem decisão (mecânico: <o que já decide>)` marca a correção **mecânica**: um artefato aprovado já escolhe o lado, a thread dona corrige, mantém a aprovação com `revisao_requisitos.py recarimbar` e a linha vai direto de `aberta` a `corrigida`, sem rodada. Qualquer outra divergência é **decisão**: passa por `decidida`, com `DEC-NNN`.

Também existe o estado `aceita`: a divergência fica como está, por decisão (`DEC-NNN`), e a configuração da auditoria registra a exceção (`telas_por_plataforma`, `adiamentos` ou `excecoes_aderencia`).

Regras:

- **Um arquivo por divergência**, com as duas pontas citadas pelo caminho ou pelo ID. Não copie o conteúdo.
- O **lado padrão** segue a DEC-003: quando o RF aprovado é mais novo que o protótipo aprovado, quem muda é o protótipo. Mudar o RF pede decisão.
- A correção é feita na casa do artefato (protótipo, RF, catálogo ou configuração), nunca só aqui nem só no código (`AGENTS.md`, seção 4, "Fluxo de retorno").
- Quem acha uma divergência a cadastra no mesmo turno. Antes de implementar um módulo, todas as divergências `aberta` dele vão para o lote único de decisões do pré-voo (`AGENTS.md`, regra 19). `auditoria_dev.py pronto <modulo>` não passa com divergência `aberta` ou `decidida` do módulo (regra 20).

## Colunas

| Coluna | Conteúdo |
|---|---|
| ID | `DIV-NNN`, sequencial no projeto |
| Módulo | Pasta de `01-requisitos-funcionais`. Só o nome exato da pasta conta em `auditoria_dev.py pronto`; as linhas `(histórico)` e as de dois módulos vêm das seções antigas e não contavam |
| Tipo | `texto`, `estado ausente`, `tela desatualizada`, `plataforma`, `catálogo`, `irmãos` ou `código` |
| Ponta A / Ponta B | Os dois artefatos que divergem (RF, tela e estado, chave do catálogo, configuração) |
| Achada em | Data e fonte (`pre-voo`, auditoria, thread) |
| Estado | `aberta`, `decidida`, `corrigida`, `fechada` ou `aceita` |
| Decisão | `DEC-NNN`, ou o item da rodada de decisões enquanto não houver DEC |
| Correção | Rodada de reaprovação ou PR que corrigiu |

## Módulo 03 — saúde e exercícios

Achadas no pré-voo de 2026-12-11 ([relatório](../atas-e-decisoes/2026-12-11-prontidao-modulo-03.md)); DIV-011 em diante, no catálogo de textos e na sincronização dos protótipos de 2026-12-12 (rodada r09); DIV-037 em diante, nas lacunas que as três plataformas acharam depois da r09 (rodada r11; "regra 1" a "regra 6" como na r09, itens de decisão em `10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-12-r11/decisoes-do-responsavel.md`). DIV-001 a DIV-010 decididas em 2026-12-12 na [rodada de decisões do módulo 03](../atas-e-decisoes/2026-12-11-decisoes-modulo-03/revisao.html).

## Módulo 02 — alimentação

Os números DIV-016 a DIV-076 pertencem ao módulo 03 (branch de implementação); as divergências novas daqui começam em DIV-077.

Achadas em 2026-12-12 no pré-voo e na leitura da revisão do módulo com referência no Lifesum (`98-prompt/2026-12-12-001-alimentacao-lifesum.md`).

Achadas em 2026-12-18 pelas jornadas E2E do catálogo de alimentos (DIV-186 a 191) das receitas (DIV-192 a 198) do diário (DIV-199) da meta (DIV-200 a 202) da dieta e alergias (DIV-203) e do cardápio (DIV-204 a 208) contra o web-app publicado em dev, que deixou estes casos `a-cobrir` na matriz do 02. A thread dona decide se o app muda ou se o cenário é ajustado.

## Módulo 05 — backoffice

(Faixas DIV-510 a DIV-519 e DIV-1200 a DIV-1219 da implementação do backoffice.)

## Módulos 01 e 03 — regras decididas na revisão do 02

Achadas e decididas na revisão do módulo 02, que já as aplica. O que falta é o texto das regras nos módulos 01 e 03, com reaprovação e revalidação do código entregue (`DEC-059`); por isso não seguram o código do 02 (`DEC-061`) e ficam aqui até a thread própria.

## Módulo 06 — landing (e o que as jornadas dela viram de passagem)

Achadas pelas jornadas E2E do PR 297, que deixaram os casos `a-cobrir` na matriz do 06. A thread dona decide se o app muda ou se o cenário é ajustado. DIV-183 é do módulo 01 e DIV-185 do 00, vistas no caminho.

## Módulo 07 — início

Achadas em 2026-12-18 pela jornada E2E do Início do adulto contra o web-app de dev, que deixou os casos `a-cobrir` na matriz do 07. A thread dona decide se o app muda ou se o cenário é ajustado.

## Histórico: módulo 01

As três divergências da rodada final do módulo 01 foram achadas antes deste registro existir. Ficam aqui para referência, já decididas.
