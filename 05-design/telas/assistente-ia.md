---
id: TELAS-IA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 05-design/conversa-com-assistente, 05-design/design-system, 05-design/design-system/componentes, 03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema, 01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-13
---

# Telas do assistente: conversa, histórico e ações

Protótipo navegável do módulo [`04-assistente-ia`](../../01-requisitos-funcionais/04-assistente-ia/README.md). São três telas: a conversa, a lista de conversas guardadas e a lista do que o assistente fez em nome da pessoa.

Design é nível 4: o protótipo **não cria requisitos**. O que ele desenha de perguntas ainda abertas (`IA-P-NN`) está na seção [Perguntas que o protótipo desenha](#perguntas-que-o-protótipo-desenha) e só vale depois da decisão do responsável na rodada r01 do módulo.

## Os protótipos são gerados

Os três arquivos `.dc.html` são **escritos por um roteiro**, não à mão:

```sh
python3 -I 05-design/_ferramentas/gerar_prototipos_assistente.py              # gera
python3 -I 05-design/_ferramentas/gerar_prototipos_assistente.py --verificar  # confere se estão em dia
```

O roteiro lê duas fontes:

1. **As conversas gravadas** em [`dados-de-exemplo/04-assistente-ia.json`](../../01-requisitos-funcionais/_artefatos/dados-de-exemplo/04-assistente-ia.json), no formato de `QRY-GetConversation` ([ADR-0056](../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md)). Cada parte tipada da mensagem vira o componente correspondente.
2. **O catálogo de textos**, de onde vêm todos os rótulos fixos (`assistant.*`).

Por que assim: a resposta de um modelo de linguagem muda a cada execução, e uma captura de tela não pode depender disso. Com a conversa gravada, o protótipo, as capturas das três plataformas e os testes de interface mostram **a mesma conversa**, e a comparação com o protótipo continua determinística. O comportamento do modelo é provado em outro lugar, a [avaliação do assistente](../../06-qualidade/avaliacao-do-assistente/README.md) ([ADR-0053](../../03-arquitetura/01-sistema/02-decisoes-adr/0053-avaliacao-do-assistente-como-contexto-de-qualidade-proprio.md)).

## Como abrir

```sh
python3 -I -m http.server 8000    # na raiz do repositório
```

Abra `http://localhost:8000/05-design/telas/1-rascunho/assistente-ia/Assistente/Assistente.dc.html`. Parâmetros: `?state=<id>&theme=system|light|dark&size=compact|medium|expanded|large`.

## Telas

| # | Tela | O que mostra | Estados | Requisitos |
|---|---|---|---|---|
| 1 | [Assistente](1-rascunho/assistente-ia/Assistente/README.md) | A conversa: início com sugestões por papel, resposta chegando com "Parar", cartões de resultado, confirmação simples e reforçada, propostas de plano, refeição e receita, escolha por botões, ações do aparelho, erros, limites e aviso de emergência | 54 | RF-IA-CONVERSA-001, -004 a -006, -008 a -013; RF-IA-LIMITES-001, -004, -005, -010, -011, -013, -014; RF-IA-PLANOS-001; RF-IA-REGISTRO-001; RF-IA-RECEITA-001; RF-IA-CARDAPIO-001 |
| 2 | [HistoricoConversas](1-rascunho/assistente-ia/HistoricoConversas/README.md) | Conversas guardadas, apagar uma ou todas, atalho para as ações do assistente | 5 | RF-IA-CONVERSA-009 |
| 3 | [AcoesDoAssistente](1-rascunho/assistente-ia/AcoesDoAssistente/README.md) | O que o assistente fez, tentou ou teve recusado em nome da pessoa (e sobre os dependentes), sem valores de saúde | 3 | RF-IA-LIMITES-013 |

Os outros 16 requisitos do módulo (catálogo de ferramentas, identidade, isolamento, injeção, auditoria) não têm tela: são comportamento do serviço e do modelo, provados por teste de serviço e pela avaliação do assistente.

## Componentes

Aprovados: [ChatBubble](../design-system/componentes/3-aprovado/ChatBubble/README.md), [ConfirmCard](../design-system/componentes/3-aprovado/ConfirmCard/README.md), [Composer](../design-system/componentes/3-aprovado/Composer/README.md), [Chip](../design-system/componentes/3-aprovado/Chip/README.md), [Banner](../design-system/componentes/3-aprovado/Banner/README.md), [Badge](../design-system/componentes/3-aprovado/Badge/README.md), [ListItem](../design-system/componentes/3-aprovado/ListItem/README.md), [EmptyState](../design-system/componentes/3-aprovado/EmptyState/README.md), [Dialog](../design-system/componentes/3-aprovado/Dialog/README.md).

Novo, em rascunho: [ProposalCard](../design-system/componentes/1-rascunho/ProposalCard/README.md), o cartão em que o assistente mostra o que montou antes de salvar.

## Os seis tipos de cartão

Tudo o que não é texto do assistente é montado **pelo sistema** a partir de dados validados. O modelo não escreve rótulo de botão, valor nem nome.

| Cartão | Quando aparece | Componente |
|---|---|---|
| Resultado | Uma ação foi feita. Traz "Abrir" (ou "Revisar") e, quando dá, "Desfazer" | `mfp-chat-result` no ChatBubble |
| Confirmação | Ação sensível (simples) ou que não pode ser desfeita (reforçada) | ConfirmCard |
| Proposta | O assistente montou um plano, uma refeição ou uma receita | ProposalCard |
| Escolha | O pedido é ambíguo e as opções são poucas (dois iogurtes, dois membros) | Chips |
| Ação do aparelho | Só o aparelho pode fazer: compartilhar convite, abrir o leitor, escolher foto | Button |
| Aviso | Erro, limite, indisponibilidade, permissão, emergência | ChatBubble `--error` ou Banner |

## Direção visual

- **Uma coluna em todos os tamanhos.** A conversa fica na largura de leitura mesmo em tablet e web; não há painel lateral de conversas (o histórico é outra tela).
- **O assistente é sálvia, a pessoa é verde escuro.** Vermelho só na confirmação reforçada e nas falhas.
- **Cartão resolvido fica apagado e tracejado**, sem botões de decisão, para que ninguém toque numa pergunta antiga.
- **Avisos de alérgeno e restrição usam a cor de atenção (latão), nunca vermelho**, como no módulo de alimentação.
- **"Em nome de" está sempre à vista** no campo de mensagem.

## Perguntas que o protótipo desenha

O protótipo mostra a proposta de cada pergunta. Nada disso é regra até a decisão.

| Pergunta | O que o protótipo mostra | Estados |
|---|---|---|
| IA-P-08 | Código de barras e foto só por botão do aparelho; sem recurso próprio de voz | `leitor`, `receita-foto` |
| IA-P-11 | Lista "Ações do assistente" para a própria pessoa, com as ações sobre os dependentes dela, por 90 dias | AcoesDoAssistente, `acoes-do-dia` |
| IA-P-13 | Plano de treino só a pedido, em cartão de proposta, salvo de uma vez; sem plano quando há dor ou lesão | `plano` e seguintes, `plano-recusado` |
| IA-P-14 | Refeição descrita em texto, só com itens do catálogo, com medida padrão marcada | `refeicao` e seguintes |
| IA-P-15 | Pedidos para o cardápio da semana (quatro tipos) e recusa do que não cabe neles | `cardapio`, `cardapio-avisos`, `cardapio-recusado` |
| IA-P-16 | Receita a partir de foto ou texto colado, com a foto apagada depois de lida | `receita-foto` e seguintes |
| IA-P-17 | Teto mensal de uso por família, com a data em que volta | `limite` |
| IA-P-18 | Temas de saúde: sem diagnóstico, com aviso de emergência | `saude`, `plano-recusado` |
| IA-P-19 | Proposta vale 30 minutos | `plano-expirado` |

## Pacote de implementação

- Auditoria do protótipo: `node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditar-prototipo.cjs 04-assistente-ia` (62 estados em 4 tamanhos; zero texto fora do catálogo).
- Matriz cenário → estado → captura: [`roteiro-de-captura.json`](../../06-qualidade/auditorias-de-desenvolvimento/04-assistente-ia/roteiro-de-captura.json).
- Prontidão: `python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py pronto 04-assistente-ia`.
