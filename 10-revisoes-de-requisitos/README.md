---
id: REV-README
status: proposto
deriva_de: [AGENTS.md, 01-requisitos-funcionais, 05-design/README.md, 06-qualidade/rastreabilidade, 98-prompt/2026-12-08-005-revisao-estruturada-requisitos.md]
afeta: [01-requisitos-funcionais, 03-arquitetura/01-sistema/02-decisoes-adr, 05-design, .claude/skills]
atualizado: 2026-12-19
---

# 10-revisoes-de-requisitos

Registro das **auditorias de prontidão** e das **revisões holísticas** de cada módulo de requisitos funcionais. Guarda o histórico de quem aprovou ou rejeitou o quê, quando e com qual feedback, e mostra a evolução de cada módulo até ficar pronto para desenvolvimento.

Nível na hierarquia: **registro** (como `08-governanca`). Esta pasta não define requisito, decisão nem design: só aponta para eles e guarda as decisões do responsável. A casa de cada artefato continua sendo a dele (`01`, `03`, `05`, `06`); ao aprovar, a decisão é **propagada** para lá.

## As duas skills

| Skill | Comando | O que gera |
|---|---|---|
| [`auditar-requisito`](../.claude/skills/auditar-requisito/SKILL.md) | `/auditar-requisito 01-identidade-e-familia` | `auditorias/AAAA-MM-DD-auditoria.html`: o que falta, por RF e por artefato, para o módulo ficar disponível para desenvolvimento |
| [`revisar-requisito`](../.claude/skills/revisar-requisito/SKILL.md) | `/revisar-requisito 01-identidade-e-familia` | `revisoes/AAAA-MM-DD-rNN/revisao.html`: requisito, artefatos anexos, perguntas, ADRs, componentes, telas e fluxos numa só página, com aprovar / rejeitar / feedback por item; depois registra as decisões |

As duas usam o mesmo script, só com a biblioteca padrão do Python:

```sh
python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py auditar   <modulo>
python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py revisar   <modulo> [--revisor "Nome"]
python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py registrar <modulo> <decisoes.json> [--propagar --confirmado-por "<quem, onde, quando>"]
python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py reabrir   <modulo> [--propagar --confirmado-por "…"]   # aprovados alterados depois
python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py rebasear  <modulo> [--rev HEAD] [--aplicar]   # migra hashes registrados após mudar a normalização do hash (simula sem --aplicar)
python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py coletar   <modulo>   # inventário + auditoria em JSON
python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py consolidar <modulo> [--saida <arquivo.html>]   # todos os itens + histórico de decisões, só leitura
python3 -I 10-revisoes-de-requisitos/_ferramentas/empacotar_standalone.py <relatorio.html> <saida.html>   # um só HTML, abre sem servidor e sem internet
```

`<modulo>` aceita `01-identidade-e-familia`, `identidade-e-familia`, `01` ou a sigla (`IDF`).

## De onde vem cada ligação (nada é copiado à mão)

| Ligação | Fonte |
|---|---|
| RFs, título, origem, status | Tabela "Requisitos" do `README.md` de cada capacidade |
| História e critérios de aceite | `historias-de-usuario/README.md` (seção `### RF-…`, blocos `gherkin`) |
| Regras de negócio do RF | Coluna "Requisitos" de `regras-de-negocio/README.md` |
| Uso via assistente | `uso-via-assistente/README.md` da capacidade |
| Perguntas em aberto e sugestões | Tabela "Perguntas em aberto" do módulo; marcas `[sugestão XXX-P-NN]` nos RFs |
| ADRs, contratos, RNF de cada RF | Matriz de [`06-qualidade/rastreabilidade`](../06-qualidade/rastreabilidade/README.md); status do ADR no front matter e no índice |
| Contratos no catálogo / schema | `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-*.md` / `codigo/contratos/<servico>/**/<Nome>.v<major>.json` |
| Telas do RF e componentes da tela | Linha "Requisitos" e `componentes:` do `README.md` de cada tela em `05-design/telas/<etapa>/<modulo>/` |
| Fluxos do RF | Linha "Requisitos" e `telas:` do fluxo em `05-design/fluxos/<etapa>/<modulo>/` |
| Decisões adiadas | [`09-memoria-multi-sessao/decisoes-adiadas.md`](../09-memoria-multi-sessao/decisoes-adiadas.md) |
| Artefatos anexos aos requisitos | `01-requisitos-funcionais/_artefatos/<artefato>/`: `README.md` com front matter (`id: ART-…`, `status`, `titulo`, `requisitos: [RF-…]`, opcional `modulos: [<modulo> \| todos]`) e os arquivos de dados (`.json`). Entra no módulo se `requisitos` cita um RF dele (aceita curinga, ex.: `RF-SAU-EXERCICIO-*`), se `modulos` o inclui, ou se os documentos do módulo citam `_artefatos/<artefato>` ou o id |
| Decisões já tomadas | `estado.json` do módulo **e dos outros módulos**: ADR, componente e artefato aprovados na revisão de um módulo valem nos demais (vale a decisão mais recente) |

Se uma ligação aparece errada na auditoria, corrija a **fonte** (ex.: a linha "Requisitos" da tela ou a matriz) e rode de novo.

## Quando um RF está pronto para desenvolvimento

Sem nenhuma verificação em **falta** (os avisos não bloqueiam). Critérios do `AGENTS.md` §4 e do ciclo de `05-design/README.md`:

| Grupo | Verificação | Falta quando |
|---|---|---|
| Requisito | História com critérios de aceite | Sem seção ou sem Gherkin |
| | Requisito aprovado | Status `rascunho`/`proposto` e sem aprovação numa rodada (ou rejeitado), **ou aprovado e alterado depois** (a aprovação é invalidada mesmo que o documento ainda diga `aprovado`) |
| | Sem sugestão a confirmar | O RF usa `[sugestão XXX-P-NN]` ainda não decidida |
| | Uso via assistente | Documento vazio (invariante 5) |
| | Casos de teste com camada | A tabela **Casos de teste** do RF é incoerente com os cenários: cenário sem linha, linha que não é cenário (`C99`) ou com título diferente, linha sem camada, componente que não é do RF, screenshot ou E2E num componente sem interface ([estratégia de testes §2.9](../06-qualidade/estrategia-de-testes/README.md#29-casos-de-teste-e-camadas)). Também é **falha** (`DEC-265`): RF sem a tabela e casos ainda não aprovados numa rodada |
| | Artefatos anexos aprovados | Algum artefato ligado ao RF não está `aprovado` (ou foi alterado depois de aprovado), tem JSON inválido ou não tem arquivo de dados, ou o RF cita `_artefatos/<artefato>` que não existe |
| Arquitetura | Linha na matriz | RF ausente de `06-qualidade/rastreabilidade` |
| | ADRs aprovados | Algum ADR da linha não está `aprovado` |
| | Contratos no catálogo | `pendente`, `(lacuna)` ou contrato fora do catálogo |
| | Schema em `codigo/contratos` | Contrato sem `<Nome>.v<major>.json` |
| Design | Tela desenhada | RF com interface (and/ios/web/admin/land) sem tela que o cite |
| | Telas aprovadas | Tela fora de `3-aprovado/` |
| | Componentes aprovados | Componente de alguma tela fora de `3-aprovado/` |
| | Layouts por tamanho de tela | Alguma tela do RF não declara, na linha "Tamanhos de tela" do README, os quatro tamanhos de referência (`compact` celular, `medium` foldable, `expanded` tablet, `large` web; [`adaptatividade.md` §3.6](../05-design/design-system/adaptatividade.md)) |

Avisos: RF sem regra de negócio, não citado no uso via assistente, RNF não encontrado, fluxo ausente ou não aprovado, RF sem ADR na matriz. Quando ficou decidido que nenhum ADR se aplica ao RF, a coluna ADR da matriz traz `n/a (decidido em AAAA-MM-DD, <rodada>)` e a verificação fica como "não se aplica", sem aviso (rodadas de ligação RF → ADR em [`_ligacoes-adr/`](_ligacoes-adr/), geradas por `_ligacoes-adr/_ferramentas/gerar.py`).

### Casos de teste: aprovação própria (`DEC-260`)

A tabela **Casos de teste** de cada RF é um item de revisão à parte (`CT:<RF>`, tipo "Casos de teste"), mostrado logo abaixo do RF na página da rodada. Ela não entra no hash do RF nem na base da validação: incluir ou mudar casos de teste **não** invalida a aprovação da história, e a rodada traz só os casos para aprovar. O hash dos casos cobre a tabela e os títulos dos cenários, então mudar um cenário (que já invalida o RF) também pede nova aprovação dos casos. Casos não têm status no documento: a aprovação vive no `estado.json` (`registrar` não precisa de `--propagar` para eles) e não aceitam correção mecânica (`recarimbar`). `casos_de_teste.py verificar <modulo>` confere as tabelas fora da auditoria e `casos_de_teste.py sugerir <modulo> [--aplicar]` escreve um rascunho nos RFs sem tabela.

## Ciclo de uma rodada de revisão

1. `revisar` cria `revisoes/AAAA-MM-DD-rNN/revisao.html` e `itens.json` (o hash do conteúdo de cada item no momento da revisão, e `resolvido` quando o item não pede decisão). Itens já aprovados ou decididos não voltam como pendentes (ver abaixo).
2. Sirva a raiz do repositório (`python3 -I -m http.server 8000`) e abra `http://localhost:8000/10-revisoes-de-requisitos/<modulo>/revisoes/<rodada>/revisao.html`. Pelo servidor, os protótipos das telas e as prévias dos componentes aparecem dentro da página. Cada protótipo de tela tem um seletor de **tamanho de tela** (Celular 390, Foldable 673, Tablet 1024, Web 1440): o quadro ganha a largura de referência, é reduzido para caber na página e o protótipo recebe `?size=`; tamanho marcado com ⚠ não está declarado no README da tela.
3. O responsável marca cada item como **Aprovar**, **Rejeitar (retrabalho)** ou **Pendente**, com feedback; **Aprovar pendentes** aprova de uma vez todo item ainda sem decisão, sem mexer nos já aprovados ou rejeitados. As decisões ficam no navegador até clicar em **Exportar decisões** (`decisoes.json`).
4. `registrar` grava o `decisoes.json` na pasta da rodada, atualiza `estado.json` (decisão atual + histórico de cada item) e escreve `resumo.md` (retrabalho, aprovados, comentários).
5. Com a confirmação do responsável, `registrar --propagar --confirmado-por "<quem, onde, quando>"` leva as aprovações às casas de cada artefato:
   - RF aprovado → coluna Status da tabela da capacidade vira `aprovado` (rejeitado depois de aprovado volta a `proposto`);
   - ADR aprovado → `status: aprovado` + `aprovado_em` no ADR e na linha do índice;
   - artefato aprovado → `status: aprovado` + `aprovado_em` no front matter do `README.md` do artefato (rejeitado ou alterado depois de aprovado volta a `proposto`);
   - componente, tela e fluxo aprovados → `05-design/_ferramentas/design_status.py mover … aprovado`, em ordem (componentes, telas, fluxos). O script recusa tela com componente não aprovado e fluxo com tela não aprovada; o erro é mostrado e o item fica para a próxima rodada. Design rejeitado depois de aprovado volta para `2-em-revisao`;
   - perguntas em aberto, capacidades e o módulo ficam como ações **manuais** (ata, registro de perguntas, `decisoes-adiadas.md`), listadas na saída.
6. Rode `auditar` de novo para fechar a rodada com a nova fotografia da prontidão.

## Item já aprovado ou decidido não volta como pendente

A página de revisão só pede decisão do que ainda não tem. Um item **não pede decisão** quando:

| Tipo | Já resolvido quando |
|---|---|
| ADR, componente, artefato | Aprovado numa rodada de **qualquer** módulo (não só deste) e sem alteração desde então, ou aprovado no documento (`status: aprovado`, design em `3-aprovado/`) |
| RF, capacidade, módulo, tela, fluxo | Aprovado numa rodada e sem alteração, ou aprovado no documento / em `3-aprovado/` |
| Pergunta em aberto | Marcada como decidida no README do módulo (`decidido em …`), sugestão aprovada numa rodada, ou rejeitada com a resposta no feedback (a decisão está tomada; falta registrá-la no módulo e ajustar os RFs) |

Esses itens aparecem, em cada seção, numa lista recolhida **"Já aprovados ou decididos"**, com o status e onde foram decididos (rodada e módulo), sem os botões de decisão; não entram no progresso nem no `decisoes.json`. Um item volta a pedir decisão se o conteúdo mudar depois da aprovação (aprovação invalidada, abaixo) ou se foi rejeitado e ainda não foi refeito. Na auditoria, a pergunta decidida no feedback continua bloqueando os RFs que ainda trazem `[sugestão XXX-P-NN]`, com a situação "decidida na rodada …; falta registrar no módulo".

## Requisito mais novo que a tela aprovada

A tela (ou fluxo) aprovada não muda quando muda um RF que ela cita, mas fica **a atualizar**: a auditoria lista o par tela × RF na seção "Telas a atualizar" e na saída do `auditar`. Isso acontece quando:

- **o RF mudou depois da aprovação da tela:** ao registrar uma tela ou um fluxo aprovado, `registrar` grava em `estado.json` (`rfs_hash`) o hash de cada RF citado, como estava na página da rodada;
- **o RF foi aprovado numa rodada posterior à da tela** (aprovações antigas, sem `rfs_hash`).

A regra do responsável é que **o protótipo muda** (DEC-003 em [`decisoes-de-implementacao.md`](../08-governanca/atas-e-decisoes/decisoes-de-implementacao.md)): a skill `/sincronizar-prototipo` atualiza a tela uma vez, para as três plataformas, e a leva à próxima rodada junto com o RF. Origem: atrito A1 da [análise de 2026-12-11](../08-governanca/atas-e-decisoes/2026-12-11-analise-vai-e-volta-modulos-01-e-06.md), BKL-007.

## Item aprovado que muda: a aprovação é invalidada

Cada decisão guarda o hash do conteúdo revisado (sem front matter e sem o nome da pasta de etapa). Mudar o **conteúdo** de um item aprovado (RF, ADR, componente, tela, fluxo, artefato, capacidade, pergunta) **invalida a aprovação**:

1. **A auditoria deixa de contar o item como aprovado**, mesmo com o documento ainda em `aprovado` ou o design em `3-aprovado/`. O RF deixa de estar pronto para desenvolvimento, e o mesmo vale para os RFs que dependem da tela, do componente, do fluxo ou do ADR alterado. O item aparece em "Alterados depois da última decisão" com a marca **aprovação invalidada**.
2. **`reabrir <modulo>`** lista os itens nessa situação e o que volta. Com a confirmação do responsável, **`reabrir <modulo> --propagar`** grava `invalidado` no histórico do item em `estado.json` (a aprovação antiga continua no histórico) e volta o status na casa do artefato:
   - RF `aprovado`/`implementado` → `proposto` na tabela da capacidade;
   - componente, tela ou fluxo em `3-aprovado/` → `2-em-revisao/` (`design_status.py`, regra 4 de `05-design/README.md`);
   - ADR aprovado → ação manual: um ADR aprovado não é editado, então reverta a edição ou abra um ADR que o substitua;
   - artefato aprovado → `status: proposto` no front matter do artefato;
   - item aprovado na revisão de **outro** módulo (ADR, componente, artefato): a invalidação é gravada no `estado.json` do módulo onde foi aprovado;
   - capacidade, módulo e pergunta → ações manuais listadas na saída.
3. O item volta na **próxima rodada** (`revisar`), e a página mostra "aprovação invalidada" como última decisão. A nova aprovação é registrada e propagada como qualquer outra.
4. **Validação:** o **mesmo hash** marca como **⚠ revalidar** os registros de [`06-qualidade/validacoes`](../06-qualidade/validacoes/README.md) que provaram o item. Reaprovar não revalida o código: a revalidação vem dos testes (`validacao.py revalidar`), no PR que implementa a mudança. A ordem é: mudança → `reabrir` → nova rodada → implementação → `revalidar`.

**Depois da aprovação:** com os RFs prontos, o próximo passo é gerar as specs de implementação por componente em [`11-especificacoes`](../11-especificacoes/README.md) (`especificacao.py gerar <modulo>`). A spec só fica `pronta` enquanto a aprovação do RF vale: o mesmo hash que invalida a aprovação bloqueia a spec.

Regras de negócio entram no hash da **capacidade**, não no do RF. Mudar uma RN invalida a aprovação da capacidade e deixa como ⚠ revalidar os RFs que a regra cita. O **mesmo hash** marca como **⚠ revalidar** os registros de [`06-qualidade/validacoes`](../06-qualidade/validacoes/README.md) que provaram aquele item. Reaprovar o item não revalida o código: a revalidação vem dos testes (`validacao.py revalidar`), no PR que implementa a mudança.

## Estrutura

```
10-revisoes-de-requisitos/
├── README.md                          este arquivo
├── _ferramentas/revisao_requisitos.py coleta, auditoria, página de revisão, registro e propagação
└── <modulo>/                          ex.: 01-identidade-e-familia
    ├── README.md                      prontidão atual, auditorias e rodadas (seção gerada)
    ├── estado.json                    decisão atual e histórico por item (RF, PQ, ADR, componente, tela, fluxo…)
    ├── auditorias/AAAA-MM-DD-auditoria.{html,json}   uma por dia (a do mesmo dia é substituída)
    └── revisoes/AAAA-MM-DD-rNN/
        ├── revisao.html               página da rodada (fotografia; não é regerada)
        ├── itens.json                 itens e hashes revisados
        ├── decisoes.json              exportado da página
        └── resumo.md                  resultado e retrabalho
```

Chaves dos itens em `estado.json`: `MOD:<modulo>`, `CAP:<capacidade>`, `RF:<id>`, `PQ:<id>`, `ADR:ADR-NNNN`, `COMP:<Componente>`, `TELA:<modulo>/<Tela>`, `FLUXO:<modulo>/<fluxo>`, `ART:<artefato>` (nome da pasta em `01-requisitos-funcionais/_artefatos/`).

## Módulos

| Módulo | Situação |
|---|---|
| [`01-identidade-e-familia`](01-identidade-e-familia/README.md) | Auditoria inicial e rodada `r01` geradas em 2026-12-07 |
| `02-alimentacao`, `03-saude-e-exercicios`, `04-assistente-ia`, `05-backoffice` | Sem auditoria ainda (a pasta é criada na primeira execução) |
