---
id: MEM-LOG-2026-12-12-35
iteracao: 35
status: ativo
data: 2026-12-12
executado_por: agente (Claude Code, Mac do responsável, worktree sleepy-euler-3b254f)
pedido: thread "Rever a abordagem contra o vai e volta" ([prompt](../../98-prompt/2026-12-12-002-vai-e-volta-modulo-03.md))
atualizado: 2026-12-12
resumo: "Análise de por que o vai e volta continuou no módulo 03 (66 divergências depois de \"pronto\", 4 rodadas durante o código) e proposta do pacote de implementação fechado, conferido por máquina antes do código; quatro decisões aguardam o responsável"
---

# Iteração 35 — Por que o vai e volta continuou no módulo 03, e o pacote de implementação fechado

## Pedido

Analisar o que a thread "Reduzir vai e volta na implementação" fez, por que a implementação do módulo 03 ainda precisou das rodadas r09 a r12, rever a abordagem do zero e propor como deixar os inputs de desenvolvimento prontos antes do código.

## O que foi feito

| Área | Entrega |
|---|---|
| Análise | [`2026-12-12-vai-e-volta-modulo-03-e-pacote-de-implementacao.md`](../../08-governanca/atas-e-decisoes/2026-12-12-vai-e-volta-modulo-03-e-pacote-de-implementacao.md), com a versão de arquivo único em `.html` ao lado |
| Fontes | Quatro threads do projeto, o registro de divergências e os arquivos de decisão das rodadas r09, r11 e r12 na branch `claude/project-thread-22hh4j` (`649931e6`), e as ferramentas da auditoria na `main` (`c9bd8c8b`) |

Só leitura: nenhuma ferramenta, requisito, protótipo ou código foi alterado.

## Achados

- Depois de o módulo 03 ser declarado pronto, 66 divergências foram registradas (DIV-011 a DIV-076); 40 foram achadas pelos apps ao comparar capturas.
- A causa central: o protótipo é o gabarito do portão de 95% e nada o testa antes do código. O `pre-voo` confere quatro relações de referência e texto; pelo menos 51 das 66 estavam em classes que ele não olha.
- 50 das 66 foram resolvidas por regra já vigente, e os 22 itens de decisão foram aceitos como recomendados. As rodadas foram sobretudo espera.
- O módulo 02 está hoje no ponto em que o 03 estava: sem textos no catálogo, sem specs, sem configuração de auditoria.

## Proposta

Pacote de implementação fechado por módulo, conferido por máquina antes do código: auditoria do protótipo, fixture por módulo no formato do contrato, catálogo completo e congelado, matriz cenário → estado → roteiro, tabela do que é nativo, exceção de aderência por regra, um comando `pronto`, o web abrindo caminho e mudanças por classe (mecânica ou decisão).

## Aguardando o responsável

Decisões D1 a D4 da seção 7 da análise. Nada foi registrado como `DEC` nem como item de backlog.

## Não feito

- A medição das conferências de navegador nos protótipos do 03 foi barrada nesta sessão; só a contagem estática foi feita.
- A thread do 00-compartilhado foi lida pelo resumo da memória, não inteira.
- O número 35 pode colidir com logs de branches ainda não mergeadas (módulos 00 e 03); renumere no merge se for o caso.
