---
id: DESIGN-CONVERSA-ASSISTENTE
status: proposto
deriva_de: [AGENTS.md (invariante 5 e regra 7), 01-requisitos-funcionais/04-assistente-ia, 03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario, 02-requisitos-nao-funcionais/02-por-componente/api-agente/seguranca-do-agente, 05-design/_arquivo/0-prototipo-inicial/Assistente.dc.html]
afeta: [app-android, app-ios, web-app, api-agente]
atualizado: 2026-12-13
---

# conversa-com-assistente

Princípios de UX conversacional do assistente do My Family Pal. O assistente faz **tudo o que o app faz, por conversa** (AI Native), sempre **com as capacidades da pessoa que está no chat** e nunca mais que isso ([ADR-0017](../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md)).

Este documento é de nível 4 (design): dá forma ao que os requisitos em [`01-requisitos-funcionais/04-assistente-ia`](../../01-requisitos-funcionais/04-assistente-ia/README.md) definem. Se algo aqui parecer regra de negócio nova, ela vale só depois de entrar lá.

Componentes: [ChatBubble](../design-system/componentes/3-aprovado/ChatBubble/README.md), [ConfirmCard](../design-system/componentes/3-aprovado/ConfirmCard/README.md), [Composer](../design-system/componentes/3-aprovado/Composer/README.md), [Chip](../design-system/componentes/3-aprovado/Chip/README.md) (sugestões), [Snackbar](../design-system/componentes/3-aprovado/Snackbar/README.md).

## 1. Princípios

| # | Princípio | Na interface |
|---|---|---|
| 1 | **Confirmar antes de agir** em ações que alteram dados de forma sensível ou destrutiva | O assistente não executa: mostra um [ConfirmCard](../design-system/componentes/3-aprovado/ConfirmCard/README.md) com o que vai acontecer, e só age depois de "Confirmar". |
| 2 | **Mostrar em nome de quem age** | Toda ação mostra o ator: "Em nome de: Guilherme (você)". Quando a ação atinge outra pessoa (ex.: perfil da Lia), o alvo aparece separado do ator: "Para: Lia". |
| 3 | **Nunca mais que a pessoa pode** | Se a pessoa não tem permissão, o assistente diz isso em linguagem simples e não oferece contorno ("Só administradores da família podem remover membros."). |
| 4 | **Visível e interrompível** | Enquanto pensa, consulta ou escreve, o estado aparece; a pessoa pode **parar** a qualquer momento (botão de parar no Composer). |
| 5 | **Resultado vira objeto do app** | O que o assistente cria (cardápio, registro, convite) aparece como cartão com link para a tela correspondente ("Revisar"), não só como texto. |
| 6 | **Linguagem da família** | Mesmo tom do app (ver [`../marca/README.md`](../marca/README.md#tom-de-voz)): frases curtas, "você", números com unidade, nomes que a família usa. Sem emoji. |
| 7 | **Honesto sobre incerteza** | Quando o pedido é ambíguo, pergunta antes ("Para qual semana?"). Nunca inventa dados de saúde ou de nutrição; quando estima, diz que é estimativa. |
| 8 | **Desfazer quando der** | Ações não destrutivas já executadas oferecem "Desfazer" no Snackbar ou no cartão de resultado, quando o serviço permitir. |

## 2. Quando pedir confirmação

A lista definitiva de ferramentas e seus níveis de risco pertence aos requisitos (`01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites`) e ao catálogo `x-assistant.*` dos contratos. A proposta de design para os níveis:

| Nível | Exemplos | Comportamento na conversa |
|---|---|---|
| Leitura | "Qual o jantar de hoje?", "Quanto o Pedro pesou?" | Responde direto. |
| Escrita simples, reversível, só da própria pessoa | Registrar o próprio peso, marcar refeição como feita | Executa e mostra cartão de resultado com "Desfazer". |
| Escrita que afeta outros ou em lote | Gerar/alterar o cardápio da família, mudar metas de outro membro, criar convite | **ConfirmCard** antes de executar; lote > 5 alterações mostra a lista. |
| Destrutiva ou sensível | Remover membro, apagar receita, excluir histórico de saúde, vincular conta | Exclusão **em massa** não é feita pelo assistente (só pela interface). Os demais usam o **ConfirmCard destrutivo** (borda e cabeçalho em `danger-fg`), botão "Remover" na variante perigo, nunca pré-selecionado. |
| Qualquer escrita depois de ler conteúdo de terceiros no mesmo turno (ex.: receita colada de um site) | — | Sempre ConfirmCard (regra do [ADR-0017](../../03-arquitetura/01-sistema/02-decisoes-adr/0017-assistente-com-capacidades-do-usuario.md)). |

Decisões do responsável (PQ-040, PQ-041):

- **Confirmação só por botão.** "Confirmar" e "Cancelar" no ConfirmCard são o único meio de decidir; responder "sim" em texto **não** confirma (o texto pode pedir ajuste: "não, só para a semana que vem").
- **Validade:** a confirmação vale por **5 minutos** ou até um novo pedido da pessoa, o que vier primeiro; depois disso o cartão passa ao estado "resolvido/expirado", sem botões, com a opção de pedir de novo.
- **Lote com mais de 5 alterações** pede confirmação com **lista** do que será alterado (rolável, com contagem: "7 alterações"); até 5 alterações, o ConfirmCard resume.
- **Exclusão em massa só pela interface.** O assistente não executa; responde que isso só pode ser feito na tela correspondente e oferece o atalho ("Abrir Receitas").

O ConfirmCard é a interface de uma **`PendingAction`** do `api-agente`: o conteúdo vem da ação estruturada (não de texto livre do modelo), e "Confirmar" envia a decisão pelo identificador da ação. Ação expirada (5 minutos), substituída por um novo pedido ou já resolvida aparece no estado "resolvido", sem botões.

Anatomia mínima do ConfirmCard: cabeçalho ("Confirmação necessária"), título em verbo ("Remover Pedro da família"), detalhes (o quê, quem é afetado, quando), ator ("Em nome de: Guilherme (você)"), consequência quando irreversível ("Esta ação não pode ser desfeita."), ações "Confirmar"/"Cancelar" (ou o verbo específico).

## 3. Estados da conversa

| Estado | O que a pessoa vê | Componente |
|---|---|---|
| Vazio (primeiro uso) | Explicação curta do que o assistente faz + 3 a 4 sugestões tocáveis | [EmptyState](../design-system/componentes/3-aprovado/EmptyState/README.md) + chips de sugestão |
| Enviando | Mensagem da pessoa aparece na hora (otimista); se falhar, ganha "Não enviada · Tentar de novo" | ChatBubble `--user` |
| Pensando | Indicador de digitação (três pontos) na posição da próxima resposta | `.mfp-typing` |
| Usando ferramenta | Linha de status com o que está fazendo, em linguagem do usuário: "Consultando receitas da família…", "Calculando metas de macros…" (nunca o nome técnico da ferramenta) | `.mfp-chat-status` + spinner |
| Escrevendo (*streaming*) | Texto aparece aos poucos com cursor; Composer troca "Enviar" por "Parar" | ChatBubble `--streaming`, Composer |
| Aguardando confirmação | ConfirmCard; o Composer continua ativo (a pessoa pode responder em texto "não, só para a semana que vem") | ConfirmCard |
| Concluído | Resposta + cartão de resultado com "Revisar" e meta "Feito em nome de Guilherme · 19:42" | `.mfp-chat-result`, `__meta` |
| Parado pela pessoa | Resposta parcial fica marcada "Interrompida"; nenhuma ação pendente é executada | ChatBubble |
| Erro | Bolha de erro com causa simples e ação ("Tentar de novo"); sem detalhes técnicos | ChatBubble `--error` |
| Sem conexão | Banner no topo da conversa; mensagens ficam na fila e mostram "Aguardando conexão" | [Banner](../design-system/componentes/3-aprovado/Banner/README.md) `--warning` |
| Sem permissão | Resposta normal explicando o limite (princípio 3) | ChatBubble `--assistant` |

Regras de *streaming*:
- O leitor de tela não lê token a token: anuncie a resposta quando terminar (região `aria-live="polite"` atualizada no fim, ou por parágrafo). No iOS/Android, `accessibilityLiveRegion`/`UIAccessibility.post(notification: .announcement)` no fim.
- A rolagem acompanha a resposta **só se** a pessoa estiver no fim da conversa; se ela rolou para cima, aparece "Novas mensagens" em vez de puxar a tela.
- Mudança de layout (girar, dobrar, redimensionar) não interrompe nem reinicia a resposta (ver [`../design-system/adaptatividade.md`](../design-system/adaptatividade.md#43-continuidade-de-estado)).

## 3.1 Histórico da conversa (PQ-039)

O histórico é **por usuário**: só a própria pessoa vê as suas conversas (nem administradores). Fica guardado por **90 dias** e a pessoa pode **apagar** (uma conversa ou todas) pela interface, com confirmação simples. Dependentes com conta têm o mesmo comportamento, com as mesmas restrições da interface (PQ-026).

## 4. Composer

- Campo com rótulo acessível "Mensagem para o assistente", placeholder "Peça algo ou pergunte…", 16 px.
- Linha de contexto opcional acima do campo: "Agindo como Guilherme · pede confirmação antes de alterar dados".
- Enter envia na web e com teclado físico; Shift+Enter quebra linha.
- "Enviar" desativado com campo vazio; durante *streaming* vira "Parar".
- Sugestões (chips) contextuais à tela de onde a pessoa veio ("Montar cardápio da semana", "Registrar peso de hoje"); somem quando o teclado está aberto em altura `compact`.
- Entrada por voz: usar o ditado do teclado do sistema; botão próprio de microfone é pergunta em aberto.

## 5. Onde o assistente aparece

| Lugar | Forma |
|---|---|
| Destino "Assistente" da navegação | Conversa em tela cheia (`compact`/`medium`) |
| Início | Atalho `Composer --entry` ("Peça algo ao assistente…") que abre a conversa |
| Telas de módulo em `expanded`+ | Proposta: painel de apoio ao lado da tela (ver [`adaptatividade.md`](../design-system/adaptatividade.md#33-painel-de-apoio-assistente)) |
| Ações rápidas nas telas (ex.: "Gerar o cardápio novamente com o assistente") | Abre a conversa já com o pedido preenchido, sem enviar |

## 6. Exemplos de redação

| Situação | Bom | Evitar |
|---|---|---|
| Ação feita | "Registrado: 54,2 kg para o Pedro, em 6 de dezembro." | "Operação concluída com sucesso!" |
| Confirmação | "Vou remover o Pedro da família. Ele perde acesso ao cardápio e aos treinos. Confirmar?" | "Deseja prosseguir com a operação DELETE member?" |
| Sem permissão | "Só a própria Marina pode mudar a meta de macros dela. Posso mostrar a cobertura do cardápio da semana." (`RN-ALI-MACRO-003`, `RN-ALI-MACRO-006`) | "Erro 403." |
| Incerteza | "Não achei essa receita no catálogo da família. Quer que eu crie uma nova com esses ingredientes?" | Inventar a receita sem avisar. |

## 7. Cartões do sistema e conversas gravadas (2026-12-13)

O módulo 04 fechou a forma da conversa no [ADR-0056](../../03-arquitetura/01-sistema/02-decisoes-adr/0056-protocolo-de-conversa-por-eventos-e-cartoes-do-sistema.md): a mensagem do assistente é uma lista de **partes tipadas**, e tudo o que não é texto é um cartão que o sistema monta com dados validados. São seis: resultado, confirmação, proposta, escolha, ação do aparelho e aviso. A tabela completa e os estados estão em [`telas/assistente-ia.md`](../telas/assistente-ia.md).

Consequências para o design:

- **Rótulo de botão nunca vem do modelo.** Todo rótulo fixo é uma chave `assistant.*` do catálogo de textos.
- **O ator aparece como "Em nome de {nome}"** (chave `assistant.actingAs`), no campo de mensagem e no cartão de confirmação. O exemplo "Em nome de: Guilherme (você)" do princípio 2 fica substituído por essa forma.
- **Proposta não é confirmação.** O [ProposalCard](../design-system/componentes/1-rascunho/ProposalCard/README.md) mostra algo novo, que pode ser ajustado por conversa antes de salvar.
- **Os protótipos mostram conversas gravadas**, geradas dos dados de exemplo por `05-design/_ferramentas/gerar_prototipos_assistente.py`. A qualidade das respostas do modelo não se mede por captura de tela: acompanha-se pela telemetria, na [observação do assistente em uso](../../06-qualidade/avaliacao-do-assistente/README.md).

## Perguntas em aberto

1. Tabela final de níveis de risco por ferramenta (depende de `01-requisitos-funcionais/04-assistente-ia/capacidades/confirmacoes-e-limites`).
2. Dependentes com conta Google vinculada: decidido (PQ-026): usam o assistente com as mesmas restrições da interface (não alteram metas, não convidam, não saem).
3. Histórico de conversas: decidido (PQ-039): por usuário, só ele vê, 90 dias, pode apagar. Falta decidir se o usuário pode também desativar o histórico (privacidade; ver [`02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade`](../../02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade/README.md)).
4. Botão próprio de voz (gravação + transcrição) ou só o ditado do teclado?
5. Painel de apoio do assistente em telas grandes (seção 5).
