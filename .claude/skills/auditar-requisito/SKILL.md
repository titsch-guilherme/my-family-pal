---
name: auditar-requisito
description: Audita um módulo de requisitos funcionais do My Family Pal (pasta de 01-requisitos-funcionais, ex. 01-identidade-e-familia) e gera um HTML de rastreabilidade com o que falta, por RF e por artefato (histórias e Gherkin, casos de teste e a camada de cada um, aprovação do RF, artefatos anexos como catálogos, perguntas em aberto, uso via assistente, matriz, ADRs, contratos e schemas, telas e seus layouts por tamanho de tela, componentes e fluxos do design system), para o módulo ficar disponível para desenvolvimento. Use quando pedirem auditoria, prontidão, "o que falta", gaps ou status de aprovação de um requisito ou módulo.
---

# Auditar requisito (prontidão para desenvolvimento)

Gera a fotografia de **o que falta** para os RFs de um módulo ficarem prontos para desenvolvimento e guarda a evolução em `10-revisoes-de-requisitos/<modulo>/`. Processo completo, critérios e fontes: `10-revisoes-de-requisitos/README.md`.

## Entrada

O argumento é o módulo: `01-identidade-e-familia`, `identidade-e-familia`, `01`, `IDF` ou o caminho `01-requisitos-funcionais/<modulo>`. Sem argumento, pergunte qual módulo (liste as pastas de `01-requisitos-funcionais/`, sem `_template-modulo`).

## Passos

1. Na raiz do repositório, rode:
   ```sh
   python3 -I 10-revisoes-de-requisitos/_ferramentas/revisao_requisitos.py auditar <modulo>
   ```
   O script lê as fontes (capacidades, histórias, regras, uso via assistente, artefatos anexos em `01-requisitos-funcionais/_artefatos/`, matriz de `06-qualidade/rastreabilidade`, ADRs, catálogo de contratos, `codigo/contratos`, telas/componentes/fluxos de `05-design` por etapa, `decisoes-adiadas.md` e o `estado.json` das revisões **de todos os módulos**) e escreve:
   - `10-revisoes-de-requisitos/<modulo>/auditorias/AAAA-MM-DD-auditoria.html` (e `.json`);
   - a entrada da auditoria em `estado.json` e a seção gerada do `README.md` do módulo.
2. Leia a saída do terminal (prontidão, principais bloqueios, falhas por verificação, decisões adiadas, avisos). Se precisar de detalhe, use `coletar <modulo>` (JSON) em vez de ler o HTML.
3. Confira a verificação **Layouts por tamanho de tela**: toda tela citada por um RF precisa declarar, na linha "Tamanhos de tela" do README, os quatro tamanhos de referência (`compact` celular 390, `medium` foldable 673, `expanded` tablet 1024, `large` web 1440; `05-design/design-system/adaptatividade.md` §3.6) e o protótipo precisa responder a `?size=`. Tamanho que falta é falha: aponte a tela e o tamanho, e a correção é desenhar o layout (não declarar sem desenhar).
4. Confira a verificação **Artefatos anexos aprovados**: cada artefato de `01-requisitos-funcionais/_artefatos/<artefato>/` (ex.: catálogo de exercícios, catálogo de textos) que o RF usa precisa estar `aprovado`, ter o arquivo de dados e JSON válido. O artefato se liga aos RFs pelo `requisitos:` do front matter do README dele (aceita curinga, ex. `RF-SAU-EXERCICIO-*`); RF que cita `_artefatos/<nome>` inexistente é falha (artefato ausente).
4b. Confira a verificação **Casos de teste com camada**: cada RF termina com a tabela **Casos de teste** (um caso por cenário, `C01` + título exato, com os componentes em cada camada: unitário, mockado, screenshot, E2E; `06-qualidade/estrategia-de-testes` §2.9). Incoerência é falha (cenário sem caso, título diferente, linha sem camada, componente fora do RF, screenshot ou E2E em componente sem interface). Na transição (`DEC-262`), RF sem tabela ou com casos não aprovados é aviso. Detalhe por RF: `python3 -I 10-revisoes-de-requisitos/_ferramentas/casos_de_teste.py verificar <modulo>`.
5. Status de ADRs, componentes e artefatos compartilhados: uma aprovação registrada na revisão de **outro** módulo vale aqui (vale a decisão mais recente). Não aponte como pendente o que já foi aprovado em outra rodada; aponte só o que mudou depois (aprovação invalidada). Pergunta em aberto rejeitada com a resposta no feedback está **decidida**: o que falta é registrá-la no README do módulo e tirar a `[sugestão XXX-P-NN]` dos RFs, não decidir de novo.
6. Confira os avisos da coleta e ligações que pareçam erradas (ex.: tela que não cita um RF que desenha, RF sem linha na matriz). O erro está na **fonte**: aponte a correção, sem editar níveis superiores para "passar" na auditoria (`AGENTS.md` §2 e §7).
7. Entregue ao usuário o caminho do HTML (link markdown) e um resumo curto:
   - `X de Y` RFs prontos e a evolução em relação à auditoria anterior, se houver;
   - os 5 a 8 artefatos que mais destravam RFs (tabela "O que falta, por artefato"), separando **ausentes** (precisam ser criados) de **existentes aguardando aprovação**;
   - perguntas a confirmar (e as já decididas que falta registrar) e decisões adiadas que bloqueiam;
   - itens alterados depois da última decisão (precisam de nova revisão). Destaque as **aprovações invalidadas**: itens aprovados cujo conteúdo mudou deixam de contar como aprovados, mesmo com o documento ainda em `aprovado`.
8. Se houver aprovações invalidadas, sugira primeiro `revisao_requisitos.py reabrir <modulo>`, que mostra o que volta para `proposto`/`2-em-revisao`, e o `--propagar` só com o OK do responsável (passos em `10-revisoes-de-requisitos/README.md`, "Item aprovado que muda"). Se algum desses RFs já tem registro em `06-qualidade/validacoes`, cite `validacao.py impacto <modulo>`.
9. Sugira o próximo passo: em geral, uma rodada de revisão holística com `/revisar-requisito <modulo>`, começando pelos componentes (telas só são aprovadas com componentes aprovados; fluxos, com telas aprovadas).

## Regras

- A auditoria não altera documentos fora de `10-revisoes-de-requisitos/`. Não mova designs nem mude status aqui (para isso existe `reabrir --propagar`, com confirmação).
- Uma auditoria por dia por módulo: rodar de novo no mesmo dia substitui a do dia.
- Os HTMLs são gerados: não edite à mão; mude a fonte ou o script.
- Se o pedido envolver mais de um módulo, rode uma auditoria por módulo.
