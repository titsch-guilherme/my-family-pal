---
id: GOV-ATAS
status: rascunho
deriva_de: [AGENTS.md, 09-memoria-multi-sessao, 98-prompt/2026-12-07-003-apps-arch.md]
afeta: [08-governanca]
atualizado: 2026-12-16
---

# Atas e decisões

Uma ata por iteração de trabalho, no formato `AAAA-MM-DD-iteracao-NN.md` (ou `AAAA-MM-DD-<tema>.md`, como a ata da revisão do responsável). Registra **o que o responsável decidiu**, **o que os agentes propuseram** (aguardando aprovação) e **os próximos passos**. Não substitui os ADRs (que guardam o raciocínio de cada decisão estrutural) nem o log da memória multi-sessão (`09-memoria-multi-sessao/`, que registra o que foi feito); a ata é o ponto de entrada para ambos.

## Estrutura de uma ata

1. **Decisões do responsável** (valem; documentos devem refleti-las).
2. **Decisões propostas** (status `proposto`; lista de ADRs e outros itens).
3. **Pontos de atenção** (inconsistências encontradas, riscos novos).
4. **Próximos passos**.

Decisões tomadas **durante a implementação** (qual protótipo vale, como medir, onde trabalhar) ficam no [registro de decisões de implementação](decisoes-de-implementacao.md) (`DEC-NNN`), escrito pela thread que recebe a decisão, no mesmo turno.

O **log de cada code review** fica em [`revisoes-de-pr/`](revisoes-de-pr/README.md), um arquivo por PR, escrito pela skill `/revisar-pr` na branch do próprio PR.

## Índice

| Ata | Iteração | Resumo |
|---|---|---|
| [`2026-12-07-iteracao-05.md`](2026-12-07-iteracao-05.md) | 5 (prompt `98-prompt/2026-12-07-001-initial-review.md`) | Domínio `my-family-pal.com`, ambientes, AWS multi-conta, Cognito, mobile (minSdk 30, iOS 26), dark mode/foldable/tablet, código em `codigo/`; 30 ADRs propostos |
| [`2026-12-07-iteracao-06.md`](2026-12-07-iteracao-06.md) | 6 (prompt `98-prompt/2026-12-07-003-apps-arch.md`) | Arquitetura modular dos apps (`core`/`feature`), frontends React hexagonais com microfrontends no `web-app`, microsserviços Fastify com template, monorepo pnpm e fundação de código; ADRs 0031 a 0034 propostos; 20 decisões técnicas dos agentes a aprovar |
| [`2026-12-07-revisao-do-responsavel.md`](2026-12-07-revisao-do-responsavel.md) | 7 (revisão do responsável; `99-temp/brief-iteracao-7.md`) | ADRs 0001, 0003–0023 e 0025–0030 aprovados; ADR-0002 com região `us-east-1`; 29 PQs respondidas; testes de dispositivo só locais com evidência no PR; ambiente local completo e workflows (ADR-0035 e ADR-0036 propostos); adiados: ADR-0024, módulos de RF 01–05, PQ-046/050/054/063 |
| [`2026-12-08-revisao-r01-landing-page.md`](2026-12-08-revisao-r01-landing-page.md) | Revisão r01 de `06-landing-page` | Módulo aprovado; LND-P-01 a LND-P-13 decididas (landing lançada antes do app em modo lista de espera, inscrição sem vencimento, contato `support@my-family-pal.com`); `conteudo-legal` e `RF-LND-LEGAL-004` rejeitados: URLs em inglês e regra HARD de código em inglês |
| [`2026-12-10-revisao-r01-compartilhado-e-inicio.md`](2026-12-10-revisao-r01-compartilhado-e-inicio.md) | Revisão r01 de `00-compartilhado` e `07-inicio` | Navegação com ordem configurável e "Mais"; voltar entre seções; Início com pilha de avisos, janelas de refeição e passo de treino; ADR-0042 (offline first para exibir, online first para agir) |
| [`2026-12-12-revisao-r01-alimentacao.md`](2026-12-12-revisao-r01-alimentacao.md) | Revisão r01 de `02-alimentacao` | Qualquer adulto gerencia os dependentes; 25 perguntas aceitas; meta sugerida com ritmo de 0,5% a 1% do peso; diário mostra o planejado nos dias futuros; offline só leitura (ADR-0049 rejeitado); Open Food Facts como banco separado (ADR-0046); registro por descrição livre adiado |
| [`2026-12-13-revisao-r13-identidade-e-familia.md`](2026-12-13-revisao-r13-identidade-e-familia.md) | Revisão r13 de `01-identidade-e-familia` | "Sobre o app" aprovado (`RF-IDF-SOBRE-001` a `-006`, tela SobreApp); IDF-P-19 a -21 aceitas |
| [`2026-12-12-revisao-r02-alimentacao.md`](2026-12-12-revisao-r02-alimentacao.md) | Revisão r02 de `02-alimentacao` | 101 itens aprovados; o que depende de LLM saiu do módulo (assistente, pedidos pontuais, foto da receita); refeições em que a receita se aplica; resumo compacto ao adicionar; carga única do catálogo inicial de alimentos |
| [`2026-12-11-analise-vai-e-volta-modulos-01-e-06.md`](2026-12-11-analise-vai-e-volta-modulos-01-e-06.md) | 28 (prompt `98-prompt/2026-12-11-002-analise-vai-e-volta.md`) | Análise do vai e volta na implementação dos módulos 01 e 06 (14 atritos com evidência); propostas de skills, ajustes de requisitos e design, templates de spec por stack e regras de operação, no backlog como EP-22 (BKL-002 a BKL-017, `proposto`) |
| [`2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md`](2026-12-11-revisao-critica-ep-22-e-fechamento-modulo-01.md) | 31 (prompt `98-prompt/2026-12-11-003-revisao-critica-ep-22.md`) | Revisão crítica do EP-22 depois da rodada final do módulo 01: o que funcionou, sete lacunas (capturas sem prova de origem, G0 verde com módulo incompleto, divergências descobertas no fim, integração longa) e dez recomendações, aceitas pelo responsável (`DEC-021`) |
| [`2026-12-12-revisao-modulo-02-com-o-pacote-de-implementacao.md`](2026-12-12-revisao-modulo-02-com-o-pacote-de-implementacao.md) | 36 (prompt `98-prompt/2026-12-12-003-implementar-pacote-e-revisar-modulo-02.md`) | Revisão do módulo 02 com as ferramentas do pacote de implementação: protótipos sem bloqueio em 324 renderizações; faltam catálogo (448 textos), dados de exemplo (11 consultas), roteiro com a matriz (186 cenários, 81 estados), specs, configuração e 4 divergências. Versão para abrir no navegador: [`.html`](2026-12-12-revisao-modulo-02-com-o-pacote-de-implementacao.html) |
| [`2026-12-13-code-review-retroativo.md`](2026-12-13-code-review-retroativo.md) | 37 (prompt `98-prompt/2026-12-13-002-code-review-retroativo.md`) | Code review retroativo dos 53 PRs mergeados: 10 achados corrigidos num PR (segredo de pseudonimização ausente que derrubaria o serviço em prod, DLQ do outbox, config da landing inválida em prod, papel de DNS de prod amplo demais, deploy de dev fora da main, injeção no input `stacks`, entre outros) e 7 registrados sem correção (código em português, logs de iteração faltando) |
| [`2026-12-13-correcao-bugs-teste-modulo-01.md`](2026-12-13-correcao-bugs-teste-modulo-01.md) | 39 (prompt `98-prompt/2026-12-13-004-corrigir-bugs-teste-modulo-01.md`) | Correção dos bugs do teste manual do módulo 01 no web-app de dev: Família voltando ao Início, link de convite indisponível na landing de dev, atalhos do dependente recarregando a página, nome próprio que não atualizava (também no Android e no iOS) e textos pt-BR na interface en-US; três escolhas a confirmar |
| [`2026-12-12-vai-e-volta-modulo-03-e-pacote-de-implementacao.md`](2026-12-12-vai-e-volta-modulo-03-e-pacote-de-implementacao.md) | 35 (prompt `98-prompt/2026-12-12-002-vai-e-volta-modulo-03.md`) | Por que o vai e volta continuou no módulo 03 (66 divergências depois de "pronto", 40 achadas pelos apps) e proposta do pacote de implementação fechado; decisões D1 a D4 aguardam o responsável |
| [`2026-12-16-defeito-teclado-simulador-ios.md`](2026-12-16-defeito-teclado-simulador-ios.md) | Thread do E2E | Defeito do teclado do simulador iOS: ele some enquanto o Maestro digita. Medidas, o que está provado e o que é suposição, contornos testados e próximos passos. Origem da DEC-613 |

## Regras

- Uma decisão só entra na seção 1 se o responsável a tomou explicitamente.
- Decisão estrutural gera ADR; a ata só aponta para ele.
- Atas aprovadas não são editadas; correção entra na ata seguinte.
