---
id: GOV-PERGUNTAS-EM-ABERTO
status: rascunho
deriva_de: [00-visao/roadmap/README.md, 01-requisitos-funcionais, 02-requisitos-nao-funcionais, 03-arquitetura, 05-design, 07-devops, 03-arquitetura/01-sistema/02-decisoes-adr/0031-apps-mobile-multi-modulares.md, 03-arquitetura/01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md, 03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md, 03-arquitetura/01-sistema/02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md]
afeta: [08-governanca/backlog, todas as pastas 00 a 07]
atualizado: 2026-12-07
---

# Registro consolidado de perguntas em aberto

Consolida **todas** as perguntas em aberto encontradas nas pastas `00` a `07` em 2026-12-07 (iteração 5; a iteração 6 acrescentou PQ-148 a PQ-197), com IDs `PQ-NNN` e referência aos IDs originais (`VIS-PQ-`, `IDF-P-`, `IA-P-`, `ALI-P-`, `SAU-P-`, `BKO-P-`) ou à posição na lista do documento de origem. Perguntas equivalentes de agentes diferentes foram **deduplicadas** em uma única linha, com todas as origens listadas.

**Este arquivo é o registro mestre.** Cada documento de origem continua com sua seção "Perguntas em aberto" (a pergunta nasce junto do contexto), mas a decisão é registrada aqui e na [ata](../atas-e-decisoes/README.md); depois, o documento de origem é atualizado e a linha é marcada `respondida`. Sem datas: a fase a que a pergunta bloqueia vem do [roadmap](../../00-visao/roadmap/README.md).

## Convenções

- **Prioridade:** **Alta** = bloqueia a Fase 0 (`VIS-FASE-0`, MVP): sem resposta não se começa ou não se pode lançar a parte afetada. **Média** = precisa de resposta antes do lançamento da Fase 0, mas não impede começar. **Baixa** = pode esperar uma fase posterior.
- **Bloqueia:** primeira fase que depende da resposta (`VIS-FASE-0` a `VIS-FASE-6`).
- **Sugestão registrada:** muitas perguntas de identidade e assistente já têm sugestão nos RF (marcadas `[sugestão ...]`). Responder "aceito a sugestão" basta; ela passa a ser decisão.
- **Estado:** `aberta` (padrão, sem marcação); **`encaminhada`** = já existe resposta **proposta** em um RNF ou ADR (status `proposto`), que aguarda aprovação do responsável; aprovar o RNF/ADR fecha a pergunta, rejeitar a reabre. Marcada no texto da pergunta como **[encaminhada — proposta em ..., aguarda aprovação]**. `respondida` = decisão registrada em [atas](../atas-e-decisoes/README.md) (nenhuma ainda). Ver a [lista de encaminhadas](#perguntas-encaminhadas).

### Notação das origens

| Abreviação | Significa |
|---|---|
| `VIS-PQ-NN`, `IDF-P-NN`, `IA-P-NN` | ID original no próprio documento (`00-visao/**`; `01-requisitos-funcionais/01-identidade-e-familia/README.md`; `01-requisitos-funcionais/04-assistente-ia/README.md`) |
| `ALI-P-NN`, `SAU-P-NN`, `BKO-P-NN` | ID original no README do módulo (`01-requisitos-funcionais/02-alimentacao/README.md`; `01-requisitos-funcionais/03-saude-e-exercicios/README.md`; `01-requisitos-funcionais/05-backoffice/README.md`); as capacidades apontam para essas listas |
| `RNF-S/<atributo> #n` | `02-requisitos-nao-funcionais/01-sistema/<atributo>/README.md`, n-ésima pergunta |
| `RNF-C/<componente> #n` | `02-requisitos-nao-funcionais/02-por-componente/<componente>/README.md` (ou `.../api-agente/seguranca-do-agente/`) |
| `ARQ-S/<pasta> #n` | `03-arquitetura/01-sistema/<pasta>/` (README ou o arquivo indicado) |
| `ARQ-C/<componente> #n` | `03-arquitetura/02-por-componente/<componente>/README.md` |
| `CAT #n` | `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md` |
| `PROTO #n` | "Pontos em aberto" de `05-design/prototipos/1-auth-e-convite/README.md` |
| `DES/<doc> #n` | `05-design/...` (`ds` = design-system/README, `plat` = design-system/plataformas, `adapt` = design-system/adaptatividade, `marca`, `fluxos` = fluxos-e-wireframes, `conversa` = conversa-com-assistente) |
| `OPS/<pasta> #n` | `07-devops/<pasta>/README.md` |

## As 10 mais urgentes

Critério: bloqueiam o início da Fase 0 ou têm risco de retrabalho/rejeição alto. Detalhes nas linhas indicadas.

| # | PQ | Pergunta (resumo) | Por que é urgente |
|---|---|---|---|
| 1 | [PQ-067](#pq-067) | Região AWS primária: `sa-east-1` ou `us-east-1`? **Encaminhada**: ADR-0002 propõe `sa-east-1` | Define contas, IaC, latência, custo e LGPD; muda cada pilha. Basta aprovar ou rejeitar o ADR-0002 |
| 2 | [PQ-148](#pq-148) | Runtime `nodejs26.x` do Lambda disponível em `sa-east-1`? Se não, imagem de container (plano B do ADR-0033) | **Bloqueia o primeiro deploy** de qualquer serviço: a stack inteira (Node 26) assume o runtime; a checagem é barata e depende da região (PQ-067) |
| 3 | [PQ-059](#pq-059) | Sign in with Apple (ou login equivalente) por exigência da Diretriz 4.8 da App Store, em conflito com "login só Google" | Risco de rejeição na loja; muda Cognito, RF de autenticação e design |
| 4 | [PQ-053](#pq-053) | Bedrock: inferência em outra região é aceitável com dados de saúde/menores? | Define a região do modelo e a base legal (transferência internacional) |
| 5 | [PQ-038](#pq-038) | Provedor/modelo de LLM e orçamento/cota por família. **Encaminhada em parte**: ADR-0024 (Bedrock) e RNF-CUSTOS-006 (teto) | Sem isso não há custo previsível nem PoC de AgentCore comparável |
| 6 | [PQ-068](#pq-068) | Orçamento mensal por ambiente (`dev`, `prod`) | Budgets, alarmes e `RNF-CUSTOS-*` precisam do número; define custos fixos aceitos |
| 7 | [PQ-021](#pq-021) | Convite com app não instalado: deferred deep link vs página web de fallback. **Encaminhada**: ADR-0023 (a landing já implementa a página de fallback; faltam ids de lojas e `.well-known`, PQ-178 e PQ-182) | Decide a arquitetura de `/invite/{token}` e o risco do fluxo principal da Fase 0 |
| 8 | [PQ-022](#pq-022) | Quem entra com Google sem convite cria a própria família? E várias famílias por pessoa (PQ-023)? | Modelo de dados, claims do token e primeira experiência |
| 9 | [PQ-024](#pq-024) | Quem pode convidar e como alguém vira administrador? Quem é responsável por um menor (PQ-025)? | Matriz de permissões do serviço e do assistente |
| 10 | [PQ-050](#pq-050) | Validação jurídica de LGPD para dados de saúde e de menores (e DPO) | Condiciona consentimento, retenção e exclusão; risco regulatório |

Mudanças em relação à iteração 5: entra PQ-148 (nova, bloqueante técnica); sai PQ-020 (validade do convite), já refletida em RF e contratos como sugestão, que segue de perto.

Seguem de perto (também Alta): PQ-020 (validade do convite), PQ-180 (página pública de exclusão de conta, exigida pelas lojas), PQ-182 (`.well-known` reais), PQ-188 (Cognito real nos frontends web), PQ-026 (menor com conta e assistente), PQ-028 (dados de saúde entre adultos), PQ-040 (confirmação por botão), PQ-041 (lista de ações sensíveis), PQ-073/PQ-063 (ambiente `dev` e administradores do backoffice), PQ-061 (Cognito: plano e token handler).

## Registro completo

### 1. Produto e visão

| PQ | Pergunta | Origem | Bloqueia | Prioridade |
|---|---|---|---|---|
| PQ-001 <a id="pq-001"></a> | Quem é a família-alvo inicial (tamanho, perfil, faixas etárias, país)? Só Brasil no início? | VIS-PQ-01; ARQ-S/07-infraestrutura (README #2) | VIS-FASE-0 | Alta |
| PQ-002 | Metas numéricas dos critérios de sucesso de cada fase | VIS-PQ-02 (README, roadmap) | VIS-FASE-0 | Média |
| PQ-003 | Modelo de negócio (gratuito, assinatura por família, módulos pagos) e, em consequência, teto de custo de LLM por família | VIS-PQ-03; RNF-S/custos #2; RNF-C/api-agente #4 | VIS-FASE-0 | Média |
| PQ-004 | Idiomas e países da primeira fase; próximo idioma previsto; idioma da landing; nome "My Family Pal" em outros mercados | VIS-PQ-04; IA-P-09; RNF-S/internacionalizacao #1; ARQ-C/landing-page #3; DES/marca #3 | VIS-FASE-0 | Média |
| PQ-005 | O hub **traz** dados de fora (agendas, bancos, escola) ou **substitui** as fontes com registro manual/assistido? | VIS-PQ-05 | VIS-FASE-3 | Baixa |
| PQ-006 | As quatro personas cobrem o público inicial? Faltam avós, cuidadores, pais separados? | VIS-PQ-17 | VIS-FASE-0 | Baixa |
| PQ-007 | Ordem dos módulos depois da fase 2 (organização da casa primeiro é hipótese) | VIS-PQ-09 (README, roadmap) | VIS-FASE-3 | Baixa |
| PQ-008 | As fases 1 e 2 podem ser lançadas juntas ou precisam ser sequenciais? | VIS-PQ-21 | VIS-FASE-1 | Baixa |
| PQ-009 | A página comercial entra na fase 0 (lançamento) ou antes, como lista de espera? | VIS-PQ-22 | VIS-FASE-0 | Média |
| PQ-144 | **Decidido (2026-12-07, responsável pelo produto):** resolvida por PQ-028: adultos gerenciam a família como um todo. Sem fluxo de consentimento entre adultos. _(antes: Gestão entre adultos: como um adulto autoriza outro a gerenciar sua dieta e treinos (consentimento, escopo, revogação, acesso a peso e medidas)? Caso: Guilherme e Jessica)_ | VIS-PQ-23 (personas); VIS-PQ-06 | VIS-FASE-1 | Alta |
| PQ-145 | **Decidido (2026-12-07, responsável pelo produto):** copiar ou replicar uma refeição/cardápio anterior entra como **feature no backlog** (ex.: a janta de ontem como almoço de hoje). Sem tipo especial "sobra" e sem lista de compras na fase 1 por esta decisão. _(antes: Sobras e preparo em lote: como o cardápio representa "janta de hoje = almoço de amanhã" e duas preparações por dia? A lista de compras entra na fase 1?)_ | VIS-PQ-24 (personas) | VIS-FASE-1 | Alta |
| PQ-146 | **Decidido (2026-12-07, responsável pelo produto):** resolvida por PQ-112: avisos, não restrições formais, e sem atributo de restrição por membro na geração. _(antes: Restrições alimentares por membro (ultraprocessados, frituras, açúcar adicionado para a Maya): atributo do membro, etiqueta em receitas e alimentos, ou ambos?)_ | VIS-PQ-25 (personas) | VIS-FASE-1 | Média |
| PQ-147 | **Decidido (2026-12-07, responsável pelo produto):** a unidade de medida é uma **configuração do aplicativo**; internamente tudo é armazenado em unidades internacionais (SI) e convertido só na camada de apresentação. O foco de mercado inicial é o **americano**: catálogo de alimentos, cardápios e **lei de dados de menores dos EUA** (ex.: COPPA e leis estaduais). Idioma segue português. _(antes: App em português com dados dos EUA (catálogo, códigos de barras, unidades, enquadramento legal de menores) desde a fase 1?)_ | VIS-PQ-26 (personas); VIS-PQ-04 | VIS-FASE-1 | Alta |
| PQ-010 | A frase de proposta de valor e a versão curta refletem o posicionamento desejado? | VIS-PQ-10 | VIS-FASE-0 | Média |
| PQ-011 | Escopo de finanças: só orçamento e acompanhamento ou também contas a pagar com integração bancária? | VIS-PQ-11 (e VIS-PQ-05) | VIS-FASE-6 | Baixa |
| PQ-012 | Medicação: só horários e registro de tomadas ou também receitas médicas e estoque? | VIS-PQ-12 | VIS-FASE-4 | Baixa |
| PQ-013 | Plano de estudo: filhos em idade escolar, adultos ou ambos? | VIS-PQ-13 | VIS-FASE-5 | Baixa |
| PQ-014 | Lembrete é módulo próprio ou recurso comum a todos os módulos? | VIS-PQ-16 | VIS-FASE-3 | Baixa |
| PQ-015 | Novos módulos (calendário, tarefas, finanças) viram novos serviços ou cabem nos existentes? (proposta: um serviço por módulo de `01`) | ARQ-C/servicos-cqrs #1 | VIS-FASE-3 | Baixa |
| PQ-016 | Nome do papel na interface: "Administrador" ou outro ("Organizador")? | VIS-PQ-15 | VIS-FASE-0 | Baixa |
| PQ-017 | Volume-alvo em 12 e 24 meses (famílias, usuários ativos) | RNF-S/escalabilidade #1 | VIS-FASE-0 | Média |
| PQ-018 | O planejamento do cardápio semanal usa otimização determinística, LLM ou ambos (LLM fora do `api-agente` exigiria ADR) | ARQ-C/servicos-cqrs #2 | VIS-FASE-1 | Baixa |
| PQ-019 | Base de alimentos pré-cadastrados (catálogo base) e código de barras: qual fonte (TACO/TBCA/Open Food Facts, licenciada), quem mantém (sugestão: backoffice), obrigações da ODbL aceitáveis, cobertura por país; há importação em lote? | ARQ-S/06-integracoes #3; RNF-S/internacionalizacao #2; ALI-P-12; BKO-P-02 (importação em lote por CSV com prévia, fonte registrada por item) | VIS-FASE-1 | Baixa |

### 2. Identidade e família (`01-identidade-e-familia`)

| PQ | Pergunta | Origem | Sugestão registrada | Bloqueia | Prioridade |
|---|---|---|---|---|---|
| PQ-020 <a id="pq-020"></a> | Validade e usos do link de convite. O nome digitado por quem convida aparece ao convidado e ele pode alterar? | IDF-P-01; CAT #3; PROTO #1 | 7 dias, uso único; convidado vê "Você aparecerá como {nome}" e altera depois no perfil | VIS-FASE-0 | Alta |
| PQ-021 <a id="pq-021"></a> | Link aberto sem o app instalado: deferred deep link ou página web de fallback? **[encaminhada — proposta em ADR-0023, aguarda aprovação]** | IDF-P-02; PROTO #2; ARQ-C/landing-page; RNF-C/landing-page #2 (rota `/invite/{token}` na landing ou página mínima própria) | Os dois: página `my-family-pal.com/invite/{token}` com lojas e "Continuar no navegador"; recuperar o convite após a instalação se a plataforma permitir (ADR-0023) | VIS-FASE-0 | Alta |
| PQ-022 <a id="pq-022"></a> | Quem entra com Google sem convite cria a própria família? Qual a tela e o fluxo? | IDF-P-06; VIS-PQ-19; CAT #1; PROTO #6; DES/fluxos #3 (tela 1.4 não desenhada) | Sim, tela "Criar sua família"; não criar automaticamente no login | VIS-FASE-0 | Alta |
| PQ-023 | Uma pessoa pode pertencer a mais de uma família (pais separados, avós)? Convidado já em outra família entra nas duas ou precisa sair antes? | VIS-PQ-07; IDF-P-05; CAT #1; PROTO #5 | Uma família por conta nesta fase; tela de aceite oferece sair da atual | VIS-FASE-0 | Alta |
| PQ-024 <a id="pq-024"></a> | Quem pode convidar adultos/adicionar menores (só administrador?) e como alguém vira administrador? Um administrador pode rebaixar/remover outro? | IDF-P-03; IDF-P-08; CAT #2; PROTO #3 | Só administradores; promover depois no perfil; rebaixar/remover permitido enquanto restar um | VIS-FASE-0 | Alta |
| PQ-025 | Quem é responsável por um menor: quem o adicionou, todos os administradores ou escolha explícita? | VIS-PQ-14; IDF-P-07 | Todos os administradores são responsáveis por todos os menores | VIS-FASE-0 | Alta |
| PQ-026 <a id="pq-026"></a> | O que um menor com conta vinculada pode fazer sozinho? Usa o assistente? Pode sair da família? | VIS-PQ-18; IDF-P-09; IA-P-03; ARQ-S/05-seguranca #3; RNF-C/api-agente (seguranca-do-agente) #1; DES/conversa #2 | Ver os próprios dados e o cardápio, registrar o próprio progresso; não altera metas, não convida, não sai; assistente com as mesmas restrições | VIS-FASE-0 | Alta |
| PQ-027 | O responsável pode desfazer o vínculo da conta Google do menor? O que acontece na maioridade (migração do perfil)? | VIS-PQ-08; IDF-P-04; CAT #4; RNF-S/privacidade-e-conformidade #5 | Desvincular a qualquer momento; sem data de nascimento, conversão manual pelo responsável | VIS-FASE-0 | Média |
| PQ-028 <a id="pq-028"></a> | **Decidido (2026-12-07, responsável pelo produto):** todos os membros adultos podem gerenciar a família como um todo e ver e registrar informações uns dos outros (ex.: a Jessica registra dados do Guilherme e vice-versa). Menores continuam com o responsável. Anula, para adultos, a sugestão "não por padrão"; revisar `RN-IDF-MEMBRO-*`, `privacidade-e-conformidade` e a autorização no assistente. _(antes: Um adulto (inclusive administrador) vê peso, medidas, medicação e gastos de outro adulto? Padrão e quem muda)_ | VIS-PQ-06; IDF-P-12; IA-P-06; SAU-P-01; ARQ-S/05-seguranca #4 | Não por padrão (só o próprio e, para menor, os responsáveis); o cardápio usa só metas de macros e outros adultos veem só a cobertura em % (PQ-123); assistente também não lê | VIS-FASE-0 (autorização em `servico-saude`: VIS-FASE-2) | Alta |
| PQ-029 | O que acontece com os dados de quem sai ou é removido (metas, progresso, receitas) e de um menor removido? | IDF-P-11; ARQ-S/04-dados #5; CAT #5 | Dados de saúde saem com a pessoa (exclusão/exportação); receitas ficam; menor removido: tudo excluído | VIS-FASE-0 | Média |
| PQ-030 | Como funciona a exclusão de conta (direito do titular LGPD), inclusive com reautenticação? O backoffice executa pedidos de privacidade (exportar e excluir dados)? Hoje há `CMD-DeleteUserAccount`/`EVT-UserAccountDeleted` no catálogo sem RF correspondente | IDF-P-13; BKO-P-06; RNF-S/privacidade-e-conformidade (RNF-PRIV-005, RNF-PRIV-006) | Sair da família é etapa obrigatória antes; fluxo em privacidade; no backoffice, só o administrador da plataforma, com confirmação reforçada e prazo registrado | VIS-FASE-0 | Alta |
| PQ-031 | Contas Google de menores (Family Link) podem entrar como adultos? Idade mínima para aceitar convite de adulto? | IDF-P-16 | Só como vínculo de perfil de menor; idade mínima definida em privacidade | VIS-FASE-0 | Média |
| PQ-032 | A família tem nome próprio? | IDF-P-10 | Padrão "Família de {primeiro nome}", editável por administrador | VIS-FASE-0 | Baixa |
| PQ-033 | Existe limite de membros por família? | IDF-P-14 | Sem limite funcional; limites técnicos em RNF | VIS-FASE-0 | Baixa |
| PQ-034 | O convidado pode recusar o convite explicitamente? | IDF-P-15 | Não; simplesmente não aceita e o convite expira | VIS-FASE-0 | Baixa |
| PQ-035 | No web-app, como compartilhar o convite sem folha nativa? | IDF-P-17 | Share do navegador quando houver; senão "Copiar link" | VIS-FASE-0 | Baixa |
| PQ-036 | Pelo assistente, convidar devolve o link ou abre o compartilhamento direto? | VIS-PQ-20 | Devolve o link com botão de compartilhar (catálogo de ferramentas) | VIS-FASE-0 | Baixa |
| PQ-037 | Texto da mensagem que acompanha o link e pré-visualização (Open Graph) da página `/invite/{token}` sem vazar dados além do nome | DES/fluxos #1, #2 | Proposta de texto no documento | VIS-FASE-0 | Média |
| PQ-137 | A mensagem de convite indisponível pode citar quem convidou? Citar o nome contradiz a regra de mensagem idêntica para todos os casos (token inexistente não pode revelar nomes) | IDF-P-18; protótipo `1-auth-e-convite` (telas 10 e 11); revisão de consistência | Mensagem única sem nomes: "Peça a quem enviou o link para compartilhar um novo convite" (`RN-IDF-CONVITE-015`, `RF-IDF-CONVITE-011`) | VIS-FASE-0 | Média |
| PQ-138 | "Compartilhar de novo" reutiliza o mesmo link (`RN-IDF-CONVITE-010`), mas o token é guardado só como hash. Guardar também o token cifrado (CMK do serviço) para `QRY-GetInviteShareLink`, manter o link só no dispositivo, ou gerar link novo a cada compartilhamento? | Catálogo `servico-identidade-familia`; `03-arquitetura/01-sistema/04-dados` (`Invite`); revisão de consistência | Token cifrado com a CMK, lido só por `QRY-GetInviteShareLink` (proposta do catálogo) | VIS-FASE-0 | Média |
| PQ-139 | Texto do menor na lista para quem não é responsável: só "Menor de idade" (como no protótipo) | Coordenação (protótipo 1); `RN-IDF-MEMBRO-002` | Responsável vê "Menor de idade · gerenciado por você"; demais, "Menor de idade". Depende de PQ sobre quem é responsável (IDF-P-07) | VIS-FASE-0 | Baixa |

### 3. Assistente

| PQ | Pergunta | Origem | Sugestão registrada | Bloqueia | Prioridade |
|---|---|---|---|---|---|
| PQ-038 <a id="pq-038"></a> | Provedor e modelo(s) de LLM (Bedrock proposto) e limites reais de tokens por turno/mês; orçamento e cota por usuário/família **[encaminhada — proposta em ADR-0024 (provedor Bedrock; o modelo fica como configuração validada pela avaliação) e RNF-CUSTOS-006 (meta/teto por família); limites de tokens em RNF-AGENTE-CUSTOS-001, aguarda aprovação]** | ARQ-S/06-integracoes #5; RNF-C/api-agente #1, #4; ARQ-C/api-agente #2; ARQ-S/05-seguranca (assistente) #4; ARQ-S/07-infraestrutura (escalabilidade-e-custos) #2; RNF-S/custos #2; ADR-0024 | RNF-CUSTOS-006: meta USD 1,00/família/mês, teto USD 3,00 | VIS-FASE-0 | Alta |
| PQ-039 | O histórico de conversa é guardado? Por quanto tempo, quem vê, pode desativar? **[encaminhada — proposta em RNF-PRIV-007 e RNF-AGENTE-PRIV-001 (retenção padrão de 90 dias, a validar; também em `03-arquitetura/01-sistema/04-dados`), aguarda aprovação]** | IA-P-01; ARQ-C/api-agente #3; DES/conversa #3; RNF-S/privacidade-e-conformidade #3 | Por usuário, só ele vê, pode apagar; 90 dias (RNF-PRIV-007) | VIS-FASE-0 | Alta |
| PQ-040 <a id="pq-040"></a> | A confirmação é dada por texto ("sim"), por voz ou só por botão/evento estruturado da UI? Quanto tempo vale uma confirmação pendente? | IA-P-02; IA-P-10; ARQ-S/05-seguranca (assistente) #2 | Só por botão; vale até 5 min ou até novo pedido | VIS-FASE-0 | Alta |
| PQ-041 | Lista oficial de ações sensíveis e tabela final de níveis de risco por ferramenta; limite para pedido "em lote" e se excluir a família/apagar em massa pode ser feito pelo assistente | IA-P-04; IA-P-05; RNF-C/api-agente #2; ARQ-S/05-seguranca (assistente) #1; DES/conversa #1 | Lote > 5 alterações pede confirmação com lista; exclusão em massa só pela interface | VIS-FASE-0 | Alta |
| PQ-042 | Quem vê o registro de ações do assistente? O backoffice pode ver conversas (e com que anonimização)? | IA-P-11; BKO-P-08; ARQ-S/04-dados #3; ARQ-C/web-admin-app #1 | Usuário vê as suas; responsáveis veem as de seus menores; backoffice vê só auditoria minimizada, sem ler conversas (revisão de conteúdo só com consentimento, fase futura) | VIS-FASE-0 | Média |
| PQ-043 | O assistente inicia conversas ou executa ações agendadas/assíncronas (lembretes, rotinas)? (muda opção B de token derivado) | IA-P-07; ARQ-S/05-seguranca (assistente) #3 | Fora da Fase 0 | VIS-FASE-3 | Baixa |
| PQ-044 | Operadores do backoffice usam o assistente? Haverá assistente próprio do backoffice (outro perfil de confiança, outro ADR)? | IA-P-12; ARQ-S/05-seguranca #6 | Não; assistente só do app da família | VIS-FASE-0 | Baixa |
| PQ-045 | Voz, foto e código de barras no assistente? Botão de voz próprio ou só ditado do teclado? Siri/App Intents e widgets no roadmap? | IA-P-08; ARQ-S/07-infraestrutura (analise-compute) #3; RNF-S/usabilidade-e-acessibilidade #2; DES/conversa #4; ARQ-C/app-ios #2 | Código de barras pelo leitor do app; voz/foto a decidir | VIS-FASE-1 | Baixa |
| PQ-046 | Laço de agente próprio sobre a API Converse ou framework de agentes (se Python, exceção ao ADR-0016)? | ARQ-C/api-agente #1 | — | VIS-FASE-0 | Alta |
| PQ-047 | Bedrock Guardrails entram como controle adicional? Limites numéricos de rate limit e de iterações **[encaminhada — proposta em ADR-0024 (Bedrock Guardrails) e RNF-AGENTE-CUSTOS-001 (limites iniciais, a calibrar), aguarda aprovação]** | RNF-C/api-agente (seguranca-do-agente) #2, #3 | Calibrar com dados reais | VIS-FASE-0 | Média |
| PQ-048 | Aceita-se o lock-in moderado do AgentCore em troca de isolamento por sessão e WebSocket (decisão após a PoC)? **[encaminhada — proposta em ADR-0007 (AgentCore condicionado a PoC; plano B Lambda com streaming), aguarda aprovação]** | ARQ-S/07-infraestrutura (analise-compute) #2; ADR-0007 | PoC em `08-governanca/pesquisas` | VIS-FASE-0 | Alta |
| PQ-049 | Painel de apoio do assistente em telas grandes (`expanded`+) ou sempre destino próprio? | DES/adapt #3; DES/conversa #5 | Proposta nos documentos de design | VIS-FASE-0 | Baixa |
| PQ-140 | `list_my_assistant_actions` (`RF-IA-LIMITES-008`): confirmar que é uma query publicada pelo próprio `api-agente` (`GET /agent/v1/queries/ListMyAssistantActions`, proposta), já que a auditoria é dado do agente; e quem, além do usuário, a vê (responsáveis sobre ações em menores?) | Catálogo `servico-identidade-familia` (nota); IA-P-11 | Query do `api-agente`; o usuário vê as próprias ações e os responsáveis veem as ações sobre seus menores | VIS-FASE-0 | Baixa |
| PQ-141 | Como o nível de confirmação condicional é decidido (ex.: `generate_weekly_menu` só confirma se substitui cardápio; `delete_goal` reforçada se há registros)? O `api-agente` consulta o estado por query antes, ou o command responde "confirmação necessária"? Substituir o booleano `x-assistant.requiresConfirmation` por `x-assistant.confirmation` (`none`/`simple`/`reinforced`/`conditional`) | `03-arquitetura/01-sistema/03-cqrs-e-eventos/README.md`; `assistente-com-capacidades-do-usuario.md` | `api-agente` consulta o estado pela query do serviço; schema com `x-assistant.confirmation` (proposta) | VIS-FASE-1 | Média |

### 4. Privacidade, LGPD e segurança

| PQ | Pergunta | Origem | Bloqueia | Prioridade |
|---|---|---|---|---|
| PQ-050 <a id="pq-050"></a> | Validação jurídica das interpretações de LGPD (consentimento de menores 12 a 18 anos, base legal para dados de saúde, termos, política); quem é o encarregado (DPO) e o canal do titular | RNF-S/privacidade-e-conformidade #1, #4 | VIS-FASE-0 | Alta |
| PQ-051 | Como e quando registrar o consentimento do responsável (menores) e o consentimento para dados de saúde (texto, versão, revogação)? | ARQ-S/04-dados #1 | VIS-FASE-0 | Alta |
| PQ-052 | Prazos de retenção (conversas 90 dias, logs 30 dias, convites 30 dias após expirar, auditoria do assistente e dos operadores (sugestão 12 meses), eventos 30/90 dias, cardápios de semanas passadas, versões de metas de macros): aceitáveis juridicamente? Obrigação de guarda mínima? **[encaminhada — proposta em RNF-PRIV-007 (logs 30 dias; conversas 90 dias), ADR-0014 (auditoria 1 ano) e `03-arquitetura/01-sistema/04-dados` §5; a validação jurídica continua aberta, aguarda aprovação]** | ARQ-S/04-dados #2; RNF-S/privacidade-e-conformidade #3; ARQ-S/03-cqrs-e-eventos #4; ARQ-S/08-observabilidade #4; BKO-P-10; ALI-P-20; ALI-P-16 (retenção do histórico) | VIS-FASE-0 | Média |
| PQ-053 <a id="pq-053"></a> | **Residência dos dados de saúde/menores e inferência do Bedrock entre regiões**: os modelos precisam rodar na região primária ou é aceitável inferência fora (transferência internacional)? Disponibilidade dos modelos na região escolhida | ARQ-S/07-infraestrutura #3; ARQ-S/04-dados #4; ARQ-S/01-contexto #1; ARQ-S/06-integracoes #5; RNF-S/privacidade-e-conformidade #2; ADR-0002, ADR-0024 | VIS-FASE-0 | Alta |
| PQ-054 | Menores com conta vinculada enquadram o app nas políticas de público infantil do Google Play/App Store e restringem analytics/SDKs? | ARQ-S/06-integracoes #4 | VIS-FASE-0 | Alta |
| PQ-055 | Firebase Analytics é aceitável em apps com dados de saúde (mesmo sem enviar esses dados) ou só Crashlytics + Performance? Analytics e consentimento de cookies na landing | ARQ-S/08-observabilidade #2; RNF-C/landing-page #1; ARQ-C/landing-page #1 | VIS-FASE-0 | Média |
| PQ-056 | CMK dedicada por ambiente para dados de saúde (custo do KMS vs proteção) | RNF-S/seguranca #1 | VIS-FASE-0 | Média |
| PQ-057 | Teste de intrusão externo antes do lançamento? Tempo de vida dos tokens e política de sessão do backoffice **[encaminhada — proposta em ADR-0015 (access token 15 min, refresh 30 dias; pool do backoffice com MFA) para os tokens; o teste de intrusão continua aberto, aguarda aprovação]** | RNF-S/seguranca #3, #2 | VIS-FASE-0 | Média |
| PQ-058 | Quais identificadores podem aparecer em log (ID interno opaco da família: sim?) | RNF-S/observabilidade #1 | VIS-FASE-0 | Média |

### 5. Identidade técnica e autenticação (Cognito)

| PQ | Pergunta | Origem | Bloqueia | Prioridade |
|---|---|---|---|---|
| PQ-059 <a id="pq-059"></a> | **Diretriz 4.8 da App Store**: app que oferece só login de terceiro (Google) provavelmente precisa oferecer também Sign in with Apple ou login equivalente com proteção de privacidade. Aceitar Apple como segundo IdP federado no Cognito? Só no iOS ou em todas as plataformas? Verificar a regra vigente antes da submissão. **Conflita com "login só Google"** (invariante de produto, `RF-IDF-AUTH-003`) | ARQ-S/06-integracoes #2; ARQ-C/app-ios #1; ADR (índice, "decisões ainda sem ADR") | VIS-FASE-0 | Alta |
| PQ-060 | A UX de login em aba de navegador (Cognito managed login → Google) é aceitável ou o seletor nativo de contas Google é requisito? | ARQ-S/06-integracoes #1 | VIS-FASE-0 | Alta |
| PQ-061 <a id="pq-061"></a> | Plano do Cognito (Essentials) e custo por MAU aceitos? (sem ele, claims de família só no ID token) | ARQ-S/05-seguranca #1 | VIS-FASE-0 | Alta |
| PQ-062 | web-app: token handler (cookie HttpOnly para refresh) já no MVP ou novo login a cada recarga? PWA instalável/offline? Paridade total com os apps ou subconjunto no MVP? | ARQ-S/05-seguranca #2; ARQ-C/web-app #1, #2; RNF-C/web-app #1, #2 | VIS-FASE-0 | Média |
| PQ-063 <a id="pq-063"></a> | Quem são os administradores iniciais do backoffice e qual IdP (usuário/senha + MFA no pool, ou Google corporativo federado)? Pool separado (`auth.admin.<ambiente>`) ou único com app clients separados? Quais papéis de operador existem e falta uma capacidade `gestao-de-operadores`? (ADR-0015 já propõe pool separado com MFA) | BKO-P-01 (sugestão: pool próprio, MFA, quatro papéis de operador); RNF-C/web-admin-app #1; ARQ-S/05-seguranca #5; ARQ-S/07-infraestrutura (dominio-e-roteamento) #1 | VIS-FASE-0 | Alta |
| PQ-064 | Restrição de IP/geografia (allowlist/VPN) para `admin.` já no MVP? | RNF-C/web-admin-app #2; ARQ-C/web-admin-app #2; ARQ-S/07-infraestrutura (dominio-e-roteamento) #2 | VIS-FASE-0 | Média |
| PQ-065 | Quais dados de famílias o backoffice vê e com que anonimização (saúde, menores, conversas)? | ARQ-C/web-admin-app #1; BKO-P-07 (sugestão: só metadados; menores como "Menor" + identificador; nada de saúde; alinhado a RNF-PRIV-013) | VIS-FASE-0 | Média |
| PQ-066 | Play Integrity (Android) e App Attest (iOS) entram no MVP? | RNF-C/app-android #2 | VIS-FASE-0 | Baixa |

### 6. Infraestrutura AWS e custos

| PQ | Pergunta | Origem | Bloqueia | Prioridade |
|---|---|---|---|---|
| PQ-067 <a id="pq-067"></a> | **Região AWS primária**: `sa-east-1` (dados no Brasil/LGPD, latência) ou `us-east-1` (custo, serviços)? CloudFront/ACM do edge ficam em `us-east-1`. Impacta latência, custo de CloudWatch/RUM, disponibilidade de Lambda Web Functions/AgentCore/Application Signals, e multi-região futura **[encaminhada — proposta em ADR-0002 (`sa-east-1` primária; `us-east-1` só para edge/globais), aguarda aprovação]** | ARQ-S/07-infraestrutura (README #1; contas-e-isolamento #1; analise-compute #4); ARQ-S/08-observabilidade #1; ARQ-S/01-contexto #1; RNF-S/(escalabilidade, desempenho, disponibilidade #2, privacidade #2); RNF-README; ADR-0002 | VIS-FASE-0 | Alta |
| PQ-068 <a id="pq-068"></a> | Orçamento mensal total por ambiente (`dev` e `prod`) para Budgets e `RNF-CUSTOS-003` | RNF-S/custos #1; ARQ-S/07-infraestrutura (README #5; escalabilidade-e-custos #1); OPS/infra-como-codigo #3; OPS/ambientes #3 | VIS-FASE-0 | Alta |
| PQ-069 | Quais custos fixos são aceitos (WAF, zona hospedada, KMS, Secrets Manager)? Aceitar provisioned concurrency em caminhos críticos (conflita com `RNF-CUSTOS-001`)? | RNF-S/custos #3; RNF-S/desempenho #2 | VIS-FASE-0 | Alta |
| PQ-070 | AWS Control Tower agora ou só Organizations + IaC próprio (recomendado: depois)? Security Hub e Config em `dev`? **[encaminhada — proposta em ADR-0001 (sem Control Tower no início; Security Hub e Config pelo menos em `prod`), aguarda aprovação]** | ARQ-S/07-infraestrutura (README #6; contas-e-isolamento #2, #3); ADR-0001 | VIS-FASE-0 | Média |
| PQ-071 | Algum provedor externo (ex.: base de alimentos) exige IP de origem fixo (NAT)? Convites não usam SMS/WhatsApp/e-mail do servidor (share nativo, ADR-0023) | ARQ-S/07-infraestrutura (contas-e-isolamento) #4 | VIS-FASE-0 | Baixa |
| PQ-072 | Quem além do responsável terá acesso a `prod` e com qual permission set? | ARQ-S/07-infraestrutura (contas-e-isolamento) #5 | VIS-FASE-0 | Média |
| PQ-073 <a id="pq-073"></a> | `dev` aberto à internet ou restrito (WAF/allowlist de IP, só contas Google convidadas)? | ARQ-S/07-infraestrutura (dominio-e-roteamento #3; README #4); OPS/ambientes #1 | VIS-FASE-0 | Alta |
| PQ-074 | Haverá `test` antes do lançamento ou `dev` + aprovação manual basta? | OPS/ambientes #2 | VIS-FASE-0 | Média |
| PQ-075 | HSTS preload e DNSSEC: quando ligar? Host `api.` separado (pinning)? Transferir registro do domínio para Route 53 Domains? E-mails raiz das contas AWS e quem os recebe | ARQ-S/07-infraestrutura (dominio-e-roteamento #4, #6); OPS/infra-como-codigo #1, #2 | VIS-FASE-0 | Média |
| PQ-076 | Synthetics em prod desde o primeiro dia ou só após o lançamento público? **[encaminhada — proposta em ADR-0011 (Synthetics só em `prod`), aguarda aprovação]** | ARQ-S/07-infraestrutura (escalabilidade-e-custos) #3 | VIS-FASE-0 | Baixa |
| PQ-077 | Landing: conteúdo em CMS ou versionado no repositório (proposta: repositório)? Retenção de assets antigos após deploy (proposta 30 dias) | ARQ-C/landing-page #2; ARQ-S/07-infraestrutura (frontends-s3-cloudfront) #1, #2 | VIS-FASE-0 | Baixa |
| PQ-078 | Linguagem/runtime dos serviços e do `api-agente` (afeta cold start/SnapStart e bibliotecas Powertools/OpenFeature) **[encaminhada — proposta em ADR-0016 (TypeScript em Node.js, arm64), aguarda aprovação]** | ARQ-S/07-infraestrutura (analise-compute) #1; ARQ-S/08-observabilidade (feature-toggles) #3 | VIS-FASE-0 | Alta |

### 7. Dados, CQRS e contratos

| PQ | Pergunta | Origem | Bloqueia | Prioridade |
|---|---|---|---|---|
| PQ-079 | Atraso máximo aceitável entre command e visibilidade na query (proposta p95 <= 2 s, já em `RNF-CQRS-CONS-001`); read-your-writes sempre ou só em fluxos específicos? **[encaminhada — proposta em RNF-CQRS-CONS-001 (p95 <= 2 s, p99 <= 10 s); read-your-writes segue aberto, aguarda aprovação]** | ARQ-S/03-cqrs-e-eventos #1; RNF-C/servicos-cqrs #1 | VIS-FASE-0 | Média |
| PQ-080 | Por quanto tempo uma versão major de command/query fica disponível para apps desatualizados? Política formal de suporte a versões antigas de app (quantas)? | ARQ-S/03-cqrs-e-eventos #2; RNF-S/compatibilidade #1 | VIS-FASE-0 | Média |
| PQ-081 | Schemas publicados em URL pública (`my-family-pal.com/contracts/...`) ou só no repositório? | ARQ-S/03-cqrs-e-eventos #3 | VIS-FASE-0 | Baixa |
| PQ-082 | Retenção da idempotência (24 h) e do event store/arquivo de eventos **[encaminhada — proposta em RNF-CQRS-DISP-001 (idempotência 24 h) e `03-arquitetura/01-sistema/04-dados` §5 (outbox 90 dias, archive 30 dias), aguarda aprovação]** | RNF-C/servicos-cqrs #2; ARQ-S/03-cqrs-e-eventos #4 | VIS-FASE-0 | Baixa |
| PQ-083 | Push notifications (FCM/APNs) e e-mail transacional (SES) entram no MVP? | ARQ-S/01-contexto #2; ARQ-C/app-android #2 | VIS-FASE-0 | Média |
| PQ-084 | Registro de progresso/refeições offline (com sincronização) é requisito? Quais funções devem funcionar offline? | ARQ-C/app-android #1; RNF-S/disponibilidade-e-resiliencia #3 | VIS-FASE-1 | Baixa |
| PQ-142 | O slug `health` do `servico-saude` (`/api/health/v1/...`) convive com o endpoint de verificação `GET /api/health` (`07-devops/ci-cd`, `alertas-e-slos.md`)? Renomear o slug (ex.: `wellness`) ou mover a verificação (ex.: `/api/_health`)? | `03-arquitetura/01-sistema/03-cqrs-e-eventos/README.md` #3; revisão de consistência | VIS-FASE-0 | Baixa |

### 8. Observabilidade, operação e DevOps

| PQ | Pergunta | Origem | Bloqueia | Prioridade |
|---|---|---|---|---|
| PQ-085 | Canal de alerta (e-mail, SNS, chat, WhatsApp) e quem fica de plantão; horário | RNF-S/observabilidade #2; ARQ-S/08-observabilidade #3; OPS/operacao #1 | VIS-FASE-0 | Média |
| PQ-086 | Página de status público para usuários? | OPS/operacao #2 | VIS-FASE-0 | Baixa |
| PQ-087 | Maturidade dos providers OpenFeature (AppConfig, Remote Config) por linguagem; aceitar camada própria `FlagClient`; experimentos A/B (quem decide, base legal) **[encaminhada — proposta em ADR-0013 (AppConfig + Remote Config, `FlagClient` sobre OpenFeature validado em PoC); A/B segue aberto, aguarda aprovação]** | ARQ-S/08-observabilidade #5; ARQ-S/08-observabilidade (feature-toggles) #1, #2 | VIS-FASE-0 | Baixa |
| PQ-088 | Quem administra os projetos Firebase (`dev` e `prod` separados; faturamento Blaze só se necessário)? Crashlytics também no iOS ou MetricKit/Xcode Organizer? HealthKit/Health Connect no roadmap? | ARQ-S/08-observabilidade #6; RNF-C/app-ios #1, #2; SAU-P-13 (integração com Apple Saúde/Health Connect e balanças: sugestão fora desta fase) | VIS-FASE-0 | Média |
| PQ-089 | Plano do GitHub (minutos de macOS para iOS no custo); ferramenta de assinatura/distribuição iOS (fastlane ou outra); janela de deploy em prod | OPS/ci-cd #1, #2, #3 | VIS-FASE-0 | Média |
| PQ-090 | Distribuição das variantes dev dos apps (Firebase App Distribution, faixa interna da Play Console, TestFlight) | OPS/ambientes #4 | VIS-FASE-0 | Média |

### 9. Apps, design e marca

| PQ | Pergunta | Origem | Bloqueia | Prioridade |
|---|---|---|---|---|
| PQ-091 | Cor dinâmica (Material You) no Android: confirmar que **não** haverá (nem como opção). Aprovar rosé como cor de ação primária, sálvia escura como marca, cereja como vermelho de erro **[encaminhada — proposta em ADR-0027 (sem cor dinâmica, nem como opção); `RNF-ANDROID-USAB-002` alinhado, aguarda aprovação]** | DES/plat #1; DES/ds; RNF-C/app-android #3; ADR-0027 | VIS-FASE-0 | Média |
| PQ-092 | App iOS universal (iPhone + iPad) já no lançamento? "Designed for iPad" no Mac liberar ou bloquear? | DES/plat #2; DES/adapt #2; DES/ds | VIS-FASE-0 | Média |
| PQ-093 | Seletor de tema no app (Sistema/Claro/Escuro) ou só seguir o sistema? | DES/ds; DES/adapt #1 | VIS-FASE-0 | Baixa |
| PQ-094 | Aprovar Lucide como iconografia (alternativa Material Symbols); ChromeOS e Android XR/TV fora de escopo; onde fica o Style Dictionary em `codigo/` **[encaminhada — proposta em ADR-0029 (Lucide; fontes empacotadas) e ADR-0025 (Style Dictionary), aguarda aprovação]** | DES/plat #3, #4, #5; ADR-0025, ADR-0029 | VIS-FASE-0 | Baixa |
| PQ-095 | Dispositivos de referência (Android, iPhone/iPad) para benchmarks; tamanho-alvo do app (30 MB realista?); aparelhos-alvo de foldable/tablet (físicos ou nuvem) | RNF-C/app-android #1; RNF-S/desempenho #1; DES/adapt #4 | VIS-FASE-0 | Média |
| PQ-096 | Densidade/escala tipográfica do web-admin (telas de tabela) | DES/ds; DES/adapt #5 | VIS-FASE-0 | Baixa |
| PQ-097 | iOS: "É menor de idade" como checkbox (protótipo) ou `Toggle` (padrão da plataforma)? | DES/ds | VIS-FASE-0 | Baixa |
| PQ-098 | Logotipo e ícone definitivos (manter "casa com coração" ou encomendar), variante em fundo escuro e monocromática, registro de marca e disponibilidade do nome nas lojas, foto da cozinha (referência interna) | DES/marca #1, #2, #4, #5; DES/ds | VIS-FASE-0 | Média |
| PQ-099 | Fluxos de Alimentação/Saúde/Assistente ainda não documentados nem prototipados com o novo design system ("Criar sua família" e perfil de membro adulto já foram prototipados no `1-auth-e-convite`) | DES/fluxos #3, #4 | VIS-FASE-0 | Média |
| PQ-100 | `referencia-visual.html` usar o `tokens.css` externo (hoje com cópia embutida desatualizada) | DES/ds | VIS-FASE-0 | Baixa |

### 10. Qualidade e requisitos não funcionais

| PQ | Pergunta | Origem | Bloqueia | Prioridade |
|---|---|---|---|---|
| PQ-101 | 99,5% de disponibilidade mensal é aceitável ou deve ser 99,9%? Multi-região (DR) no futuro? **[encaminhada — proposta em RNF-DISP-001 (99,5%) e RNF-DISP-003 (RPO/RTO, sem multi-região no início), aguarda aprovação]** | RNF-S/disponibilidade-e-resiliencia #1, #2 | VIS-FASE-0 | Média |
| PQ-102 | Cobertura de 70% adequada ao estágio? **[encaminhada — proposta em RNF-MANUT-005 (>= 70% no domínio dos serviços), aguarda aprovação]** | RNF-S/manutenibilidade #1 | VIS-FASE-0 | Baixa |
| PQ-103 | Auditoria externa de acessibilidade? Conformidade a EAA/outras normas? | RNF-S/usabilidade-e-acessibilidade #1, #3 | VIS-FASE-0 | Baixa |
| PQ-104 | Suporte a Android sem Google Play Services (Crashlytics/login) fora de escopo? Navegadores desktop: só N e N-1 ou também ESR do Firefox? | RNF-S/compatibilidade #2, #3 | VIS-FASE-0 | Baixa |
| PQ-105 | Formato de medidas (g, ml, xícara; kg/cm vs lb/in) e fuso por família | RNF-S/internacionalizacao #3; ALI-P-09 (sugestão: só g e ml, sem medidas caseiras); SAU-P-09 (sugestão: só métrico) | VIS-FASE-1 | Baixa |
| PQ-106 | Ferramenta de IaC: AWS CDK, Terraform/OpenTofu ou SST? **[encaminhada — proposta em ADR-0008 (AWS CDK v2 em TypeScript), aguarda aprovação]** | RNF-S/manutenibilidade #2; ADR-0008 | VIS-FASE-0 | Alta |

### 11. Alimentação (`02-alimentacao`)

Perguntas do módulo ainda sem linha própria. Já consolidadas em outras linhas: `ALI-P-09` (PQ-105), `ALI-P-12` (PQ-019), `ALI-P-20` e a retenção de `ALI-P-16` (PQ-052). A prioridade segue a convenção (relativa à Fase 0); dentro da Fase 1, as centrais são PQ-107 a PQ-111 e PQ-123.

| PQ | Pergunta | Origem | Sugestão registrada | Bloqueia | Prioridade |
|---|---|---|---|---|---|
| PQ-107 <a id="pq-107"></a> | Quais refeições do dia entram no cardápio e como tratar sobras (jantar que vira almoço)? | ALI-P-01 | Café da manhã, almoço, lanche e jantar; refeição pode ser marcada como "sobra" de outra (mesmas receita e porções, sem recálculo) | VIS-FASE-1 | Baixa |
| PQ-108 | A meta é em gramas de macros, em calorias ou ambos? | ALI-P-02 | Gramas/dia de proteína, carboidrato e gordura, cada um opcional (ao menos um); calorias derivadas (4/4/9) só com os três definidos | VIS-FASE-1 | Baixa |
| PQ-109 | O que significa "meta atendida" (cobertura)? | ALI-P-03 | Cada macro do dia entre 90% e 110% do alvo; faixa é parâmetro do produto | VIS-FASE-1 | Baixa |
| PQ-110 | Como são definidas as porções por membro? | ALI-P-04 | App calcula em passos de 0,25 entre 0,5 e 3 por refeição; membro sem meta come 1 porção e fica fora do cálculo | VIS-FASE-1 | Baixa |
| PQ-111 | Quem gera, ajusta e aprova o cardápio? Editar um aprovado o devolve a rascunho? Quais confirmações o assistente pede (gerar, ajustar, aprovar)? | ALI-P-05; PQ-041 | Qualquer membro adulto; menor com conta só vê; editar um aprovado o mantém "Aprovado" com registro; pelo assistente, gerar sem confirmação em semana vazia e simples se substitui, ajustar sem confirmação em Rascunho e simples em Aprovado, aprovar com confirmação simples | VIS-FASE-1 | Baixa |
| PQ-112 | **Decidido (2026-12-07, responsável pelo produto):** sem restrições formais na geração do cardápio; o produto apenas emite **avisos** (warnings) quando um alimento viola regras de boa alimentação (ex.: ultraprocessados, fritura, açúcar adicionado). Pedidos pontuais por geração continuam valendo. _(antes: Preferências: pedidos pontuais ("sem peixe") valem só para uma geração? Haverá restrições permanentes por membro (alergias, ultraprocessados, açúcar adicionado)?)_ | ALI-P-06 | Só pedidos pontuais por geração; restrições permanentes em fase futura | VIS-FASE-1 | Baixa |
| PQ-113 | O que fazer quando o catálogo de receitas não permite atingir as metas? | ALI-P-07 | Gerar o melhor possível com cobertura e aviso; nunca inventar receitas | VIS-FASE-1 | Baixa |
| PQ-114 | Quantas vezes uma receita pode repetir na semana? | ALI-P-08 | No máximo 2, havendo receitas suficientes | VIS-FASE-1 | Baixa |
| PQ-115 | Quem edita e exclui receitas? A exclusão afeta cardápios já planejados? | ALI-P-10 | Qualquer adulto; exclusão com confirmação simples; cardápios guardam cópia dos macros | VIS-FASE-1 | Baixa |
| PQ-116 | Existe catálogo de receitas pré-cadastradas pela plataforma? | ALI-P-11 | Não nesta fase | VIS-FASE-1 | Baixa |
| PQ-117 | Alimento do catálogo base pode ser alterado pela família? Correções no base afetam receitas e cardápios existentes? Precisam de aprovação de um segundo operador? | ALI-P-13; BKO-P-03 | Família não altera o base; "adicionar ao catálogo da família" cria cópia vinculada que não muda com o base; receitas que usam o item base diretamente são recalculadas; cardápios guardam instantâneo; sem dupla aprovação, com histórico | VIS-FASE-1 | Baixa |
| PQ-118 | Outros nutrientes (fibras, sódio, açúcar adicionado) entram? | ALI-P-14 | Fora desta fase; só kcal, proteína, carboidrato e gordura | VIS-FASE-1 | Baixa |
| PQ-119 | O app (ou o assistente) sugere metas, limites ou planos (ex.: para crianças, planos de treino)? | ALI-P-15; SAU-P-14 | Não: só guarda o que o usuário informa, com aviso de que não substitui profissional de saúde; assistente só registra o que o usuário define | VIS-FASE-1 | Baixa |
| PQ-120 | A meta varia por dia da semana (treino/descanso)? Guarda-se histórico de alterações? | ALI-P-16 | Meta diária única; alterações guardadas como versões com data e autor (retenção em PQ-052) | VIS-FASE-1 | Baixa |
| PQ-121 | Lista de compras semanal derivada do cardápio entra no módulo? | ALI-P-18 | Fora desta fase; candidata à próxima | VIS-FASE-1 | Baixa |
| PQ-122 <a id="pq-122"></a> | **Decidido (2026-12-07, responsável pelo produto):** não há delegação: a permissão entre adultos é geral (ver PQ-028). Mecanismo de delegação por escopo fica fora de escopo; reavaliar se surgir necessidade de privacidade entre adultos. _(antes: Um adulto pode gerir a meta de macros, os treinos e os objetivos de outro adulto por **delegação** explícita e revogável?)_ | ALI-P-19; SAU-P-02; ligada a PQ-028 | Sim, delegação concedida pelo próprio adulto, revogável, registrada com o autor; enquanto não decidida, nenhuma delegação existe (sem ferramenta no assistente) | VIS-FASE-1 | Baixa |
| PQ-123 <a id="pq-123"></a> | **Decidido (2026-12-07, responsável pelo produto):** segue a decisão de PQ-028: adultos veem a meta de macros de outros adultos. A restrição de visibilidade vale só para o backoffice e para quem não é membro da família. _(antes: Quem vê o valor da meta de macros de outro membro?)_ | ALI-P-17; ligada a PQ-028 | Valor da meta só o próprio e o responsável (menor); demais adultos veem só a cobertura em % no cardápio; vale para tela, assistente (`get_member_macro_targets`) e backoffice | VIS-FASE-1 | Baixa |
| PQ-143 | Menor com conta vinculada pode buscar alimentos? `RF-ALI-ALIMENTO-001` diz "membro adulto", mas a matriz do módulo e o catálogo de ferramentas deixam qualquer membro consultar (`search_foods`); a busca por código de barras ficou só para adulto (`RF-ALI-ALIMENTO-002`) | Revisão de consistência (catálogo de ferramentas) | Qualquer membro consulta; menor só consulta (sem código de barras); alinhar o ator do `RF-ALI-ALIMENTO-001` | VIS-FASE-1 | Baixa |

### 12. Saúde e exercícios (`03-saude-e-exercicios`)

Já consolidadas em outras linhas: `SAU-P-01` (PQ-028), `SAU-P-02` (PQ-122), `SAU-P-09` (PQ-105), `SAU-P-13` (PQ-088), `SAU-P-14` (PQ-119).

| PQ | Pergunta | Origem | Sugestão registrada | Bloqueia | Prioridade |
|---|---|---|---|---|---|
| PQ-124 | O plano semanal de treino tem horário? Há lembretes? | SAU-P-03; ligada a PQ-014 | Dia da semana com horário opcional; lembretes só com o módulo de lembretes (VIS-FASE-3) | VIS-FASE-2 | Baixa |
| PQ-125 | "Iniciar treino" guia a execução ou só registra a sessão? | SAU-P-04 | Só registra (data, treino, duração, cargas opcionais); sem cronômetro guiado | VIS-FASE-2 | Baixa |
| PQ-126 | Biblioteca de exercícios pré-cadastrados (gerida no backoffice) ou nome livre? | SAU-P-05 | Nome livre nesta fase | VIS-FASE-2 | Baixa |
| PQ-127 | Quais tipos de objetivo existem? | SAU-P-06 | Peso corporal (kg), medida corporal (cm, nome livre) e outro/desempenho (nome e unidade livres) | VIS-FASE-2 | Baixa |
| PQ-128 | Dá para registrar peso/medida sem objetivo? Mais de um registro por dia no mesmo objetivo? | SAU-P-07; SAU-P-08 | Não, todo registro pertence a um objetivo (app oferece criar); vários por dia permitidos, vale o mais recente | VIS-FASE-2 | Baixa |
| PQ-129 | O objetivo é concluído automaticamente ao atingir o alvo? | SAU-P-10 | Não; o app avisa e oferece concluir | VIS-FASE-2 | Baixa |
| PQ-130 | Há restrições para objetivos de peso de menores (ex.: perder peso)? | SAU-P-11; ligada a PQ-050 | Sem restrição técnica; o responsável decide, com aviso de que não substitui profissional de saúde; depende de validação de privacidade | VIS-FASE-2 | Baixa |
| PQ-131 | Excluir um objetivo apaga o histórico de progresso? Qual o nível de confirmação? | SAU-P-12; PQ-041 | Apaga, informa quantos registros e oferece "Arquivar"; confirmação simples se só houver o registro inicial, reforçada se houver outros (`RN-SAU-OBJETIVO-007`) | VIS-FASE-2 | Baixa |

### 13. Backoffice (`05-backoffice`)

Já consolidadas em outras linhas: `BKO-P-01` (PQ-063), `BKO-P-02` (PQ-019), `BKO-P-03` (PQ-117), `BKO-P-06` (PQ-030), `BKO-P-07` (PQ-065), `BKO-P-08` (PQ-042), `BKO-P-10` (PQ-052).

| PQ | Pergunta | Origem | Sugestão registrada | Bloqueia | Prioridade |
|---|---|---|---|---|---|
| PQ-132 | Sugestões de produtos das famílias (código de barras não encontrado) chegam à curadoria do catálogo base? | BKO-P-04; ALI-P-12 | Sim, em fila "Sugestões de produtos", sem identificar a família | VIS-FASE-1 | Baixa |
| PQ-133 | Quais ações de suporte os operadores podem fazer? | BKO-P-05 | Bloquear/desbloquear usuário, revogar sessões, cancelar convite pendente; sem impersonation e sem editar dados da família | VIS-FASE-0 | Média |
| PQ-134 | Bloquear uma família é necessário? O que acontece com os membros? | BKO-P-09 | Sim, para abuso; adultos perdem acesso, dados e papéis preservados; sempre com motivo | VIS-FASE-0 | Média |
| PQ-135 | Quais indicadores de qualidade do assistente o backoffice mostra? | BKO-P-11; ligada a `06-qualidade/avaliacao-do-assistente` | Volume, sucesso/recusa/erro por ferramenta, confirmações (apresentadas, aceitas, recusadas, expiradas), latência e custo estimado | VIS-FASE-0 | Baixa |
| PQ-136 | O usuário é avisado quando é bloqueado? Como contesta (canal e prazo)? | BKO-P-12; ligada a RNF-PRIV-012 (canal do titular) | Mensagem de conta bloqueada com contato do suporte; canal e prazo a definir | VIS-FASE-0 | Média |

### 14. Iteração 06: arquitetura dos apps, frontends e microsserviços

Perguntas locais dos ADRs 0031 a 0034, do catálogo de módulos e dos READMEs de componente (`03-arquitetura/02-por-componente/*`, `codigo/apps/*`), consolidadas em 2026-12-07 (iteração 6). Onde já havia pergunta equivalente, a linha nova aponta a existente em vez de duplicá-la: PQ-059 (Sign in with Apple), PQ-062 (PWA e token handler do web-app), PQ-064 e PQ-065 (allowlist de IP e dados de famílias no backoffice), PQ-063 (administradores e papéis), PQ-030 (exclusão de conta), PQ-083 (push), PQ-084 (offline), PQ-094 (tokens, Style Dictionary e fontes), PQ-004 e PQ-077 (idiomas e CMS da landing), PQ-046 e PQ-078 (linguagem do agente), PQ-020, PQ-021 e PQ-138 (convite). Origens novas: `ADR-0031` a `ADR-0034`, `MOD #n` = `03-arquitetura/01-sistema/09-modulos-e-camadas/README.md`, `ARQ-C/<componente> #n`, `COD/<app> #n` = `codigo/apps/<app>/README.md`.

| PQ | Pergunta | Origem | Bloqueia | Prioridade |
|---|---|---|---|---|
| PQ-148 <a id="pq-148"></a> | **O runtime gerenciado `nodejs26.x` do Lambda existe em `sa-east-1`** (anunciado em 20/11/2026, regiões não listadas) e com que patch? Decidir entre runtime gerenciado (patch automático) e imagem de container (versão exata, plano B do ADR-0033). Verificar na conta `dev` **antes do primeiro deploy** (ver RISCO-021) | ADR-0033 #1; ARQ-C/servicos-cqrs #3 | VIS-FASE-0 | Alta |
| PQ-149 | Dois bundlers (webpack/Module Federation no `web-app`; Vite no `web-admin-app` e na `landing-page`): aceitar o custo ou convergir (Rspack em tudo, ou MF com Vite)? (ver RISCO-022) | ADR-0032 #1 | VIS-FASE-1 | Média |
| PQ-150 | Granularidade dos remotes do `web-app`: 1 por domínio (9, proposto, espelha o mobile) ou agrupar por serviço (`family`+`account`, `foods`+`recipes`+`menu`, `workouts`+`goals`, `home`, `assistant`)? | ADR-0032 #2; MOD #1 | VIS-FASE-0 | Média |
| PQ-151 | Versionamento e compatibilidade shell ↔ remote: "versão atual + anterior" do contrato de entrada ou `config.json` fixando versões por caminho versionado (`/app/remotes/<id>/<versão>/`, rollback atômico do conjunto)? Hoje os remotes usam caminho fixo (`/app/remotes/<id>/`) | ADR-0032 #3; MOD #2; ARQ-C/web-app #4 | VIS-FASE-0 | Média |
| PQ-152 | Os remotes ficam no bucket do `web-app` (proposto) ou cada um ganha prefixo e permissão de deploy próprios no IaC? | ADR-0032 #4 | VIS-FASE-0 | Baixa |
| PQ-153 | iOS: `swift-tools-version` 6.2 (limite do toolchain local, Swift 6.2/Xcode 26.0.1) × toolchain 6.4.3 (`.swift-version`): o CI compila também com 6.2 ou só com 6.4.3? Quando atualizar as máquinas e subir os manifestos para 6.4? (ver RISCO-024) | ADR-0031 #3; MOD #5; ARQ-C/app-ios #3 | VIS-FASE-0 | Média |
| PQ-154 | JDK do toolchain Gradle: 17 (mínimo do AGP) ou 21? A máquina local tem JDK 18 (e funcionou) | ADR-0031 #4 | VIS-FASE-0 | Baixa |
| PQ-155 | Teste de arquitetura do Android: Konsist ou task Gradle própria? **[encaminhada — resposta adotada na fundação: task `verifyArchitecture` (Konsist 0.18 não suporta Kotlin 2.5); aguarda o ADR-0031 registrá-la e ser aprovado; migrar quando o Konsist suportar]** | ADR-0031 #1; ARQ-C/app-android #0 | VIS-FASE-0 | Baixa |
| PQ-156 | Gatilho para dividir um domínio mobile em módulos por camada (ex.: `assistant`): proposta > ~15 mil linhas ou build do módulo > 60 s | ADR-0031 #2 | VIS-FASE-2 | Baixa |
| PQ-157 | Validação de entrada nos serviços: Ajv + JSON Schema ou zod? **[encaminhada — resposta adotada no template: schema de rota do Fastify (Ajv) a partir dos JSON Schema dos contratos; aguarda o ADR-0033 registrá-la e ser aprovado]** | ADR-0033 #2 | VIS-FASE-0 | Baixa |
| PQ-158 | O `api-agente` adota Fastify (recomendação do ADR-0033) ou segue aberto à exceção em Python (ADR-0016)? Depende da PoC do AgentCore (ver PQ-046, PQ-078, PQ-048) | ADR-0033 #3 | VIS-FASE-0 | Média |
| PQ-159 | Formato de log da Lambda (texto × JSON nos *logging controls*) para não reembrulhar as linhas JSON do pino: confirmar no template com uma implantação real | ADR-0033 #4 | VIS-FASE-0 | Média |
| PQ-160 | Atualização automática de dependências: Renovate (agrupa por ecossistema, cobre Gradle e SwiftPM) ou Dependabot? Defasagem máxima aceitável (RNF-MANUT-012 propõe 30 dias), idade mínima de publicação do pnpm e as exceções por versão publicada no mesmo dia do pedido (ver RISCO-025) | ADR-0034 #1 | VIS-FASE-0 | Média |
| PQ-161 | Turborepo/Nx agora ou só quando o CI passar de um limite (ex.: 10 min por PR)? | ADR-0034 #2 | VIS-FASE-1 | Baixa |
| PQ-162 | A IaC (`codigo/infra`, CDK) entra no mesmo workspace pnpm (hoje não está em `pnpm-workspace.yaml`)? | ADR-0034 #3 | VIS-FASE-0 | Média |
| PQ-163 | `home` (painel do dia) lê de vários serviços por portas próprias (proposto) ou por uma query de composição no back-end (ex.: `QRY-GetTodayDashboard`)? | MOD #3 | VIS-FASE-0 | Média |
| PQ-164 | API do `assistant-monitoring` do backoffice (rota administrativa do `api-agente` ou serviço próprio de auditoria) e convenção das rotas administrativas: o esqueleto do `web-admin-app` usa `/api/<serviço>/v1/queries\|commands/Admin<Nome>` no host `admin.` (proposta do agente de implementação); conferir com ADR-0003, `servicos-cqrs` e o catálogo CQRS; publicar os contratos admin em `codigo/contratos` | MOD #4; ARQ-C/web-admin-app #5 | VIS-FASE-0 | Média |
| PQ-165 | iOS: o `.xcodeproj` não é versionado (XcodeGen); confirmar que o CI roda `scripts/generate-project.sh` antes do build; alinhar nomes de pacote `MFPFeature<Nome>` e diretório `<Nome>` | ARQ-C/app-ios #4, #5 | VIS-FASE-0 | Baixa |
| PQ-166 | Geração de código a partir de `codigo/contratos` (JSON Schema → TS/Kotlin/Swift, ADR-0018) e de tokens (Style Dictionary, ADR-0025; ver PQ-094): hoje Android e iOS têm DTOs manuais, os tokens foram transcritos à mão e o DTO de `ListFamilyMembers` no web é provisório | ARQ-C/app-ios #6; ARQ-C/app-android #0; ARQ-C/servicos-cqrs #4 | VIS-FASE-0 | Média |
| PQ-167 | `@mfp/contracts`: adotar subpath exports e abrir `ServiceSlug` (hoje fechado em `family`/`nutrition`/`health`) para novos serviços | ARQ-C/servicos-cqrs #4 | VIS-FASE-0 | Média |
| PQ-168 | Medir a meta `RNF-CQRS-DESEMP-003` (init da função p95 <= 500 ms com Fastify + Ajv) em Lambda real; minificar o bundle esbuild para reduzir o init | RNF-C/servicos-cqrs (`RNF-CQRS-DESEMP-003`) | VIS-FASE-0 | Média |
| PQ-169 | Política do ator de desenvolvimento (`x-dev-actor`): só nos ambientes `local` e `test`, nunca em `dev`/`prod`; confirmar como regra e como teste de CI | `codigo/pacotes/service-kit` e `_template-servico` (decisão do agente) | VIS-FASE-0 | Média |
| PQ-170 | Powertools Metrics e Tracer (2.37.0) ainda não ligados no template: entram com o primeiro serviço real e a pilha de observabilidade (ADR-0010, ADR-0011)? | ARQ-C/servicos-cqrs #5 | VIS-FASE-0 | Baixa |
| PQ-171 | Android: `compileSdk` 37.1 é exigido pelos AARs atuais (Compose 1.13, hilt-navigation-compose 1.4); confirmar `targetSdk` 37 ou manter menor até a exigência da Play | ARQ-C/app-android #0 | VIS-FASE-0 | Média |
| PQ-172 | Android: workaround do Hilt 2.61 (força `kotlin-metadata-jvm` 2.5.0 porque o Hilt não lê metadados do Kotlin 2.5): aceitar até o Hilt suportar nativamente e definir quem revisa a cada atualização (ver RISCO-023) | ARQ-C/app-android #0 | VIS-FASE-0 | Média |
| PQ-173 | Android: refinar os breakpoints do ADR-0028 no shell (`NavigationSuiteScaffold`, barra x rail) | ARQ-C/app-android (tabela do módulo `:app`); ADR-0028 | VIS-FASE-0 | Baixa |
| PQ-174 | `web-admin-app`: generalizar `NavItem`/`NavIcon`/`FeatureModule` de `@mfp/web-navigation` para ids de qualquer app (`FeatureModule<TId>`) ou manter o `navEntry` local do backoffice | ARQ-C/web-admin-app #3 | VIS-FASE-1 | Baixa |
| PQ-175 | `web-admin-app`: autorização por grupo do Cognito na UI (`cognito:groups`): ler do token de acesso ou de identidade e como esconder rotas por papel enquanto a API administrativa não existe (ver PQ-063) | ARQ-C/web-admin-app #4 | VIS-FASE-0 | Média |
| PQ-176 | Extrair o núcleo comum do check de arquitetura hoje copiado em três lugares (`web-app/tooling`, `web-admin-app/tooling`, `landing-page/scripts`) para um pacote do workspace (ver RISCO-026) | ARQ-C/web-admin-app #6 | VIS-FASE-1 | Baixa |
| PQ-177 | Formato real do token de convite (assumido 16 a 128 caracteres `[A-Za-z0-9_-]`) e como enviá-lo a `QRY-GetInvitePreview`: query string (usada) expõe o token em logs de acesso; alternativas: cabeçalho ou POST (ver PQ-020, PQ-138) | ARQ-C/landing-page #4; COD/landing-page #1 | VIS-FASE-0 | Média |
| PQ-178 | Ids reais da Play Store e da App Store (hoje placeholders em `store-links.ts`) | ARQ-C/landing-page #4; COD/landing-page #2 | VIS-FASE-0 | Média |
| PQ-179 | Textos finais de marketing, privacidade e termos da landing (hoje placeholders coerentes com `00-visao`); analytics de marketing e consentimento de cookies (ver PQ-004, PQ-077, PQ-050) | ARQ-C/landing-page #1; COD/landing-page #4 | VIS-FASE-0 | Média |
| PQ-180 | Página pública de exclusão de conta (exigida pelas lojas; ainda não criada) e seu vínculo com o fluxo de exclusão de PQ-030 | COD/landing-page #4 | VIS-FASE-0 | Alta |
| PQ-181 | Cabeçalhos da CloudFront por ambiente (`Referrer-Policy`, `X-Robots-Tag: noindex` fora de prod, robots) a implementar no IaC | COD/landing-page #5 | VIS-FASE-0 | Média |
| PQ-182 | Arquivos `.well-known` reais (`assetlinks.json`, `apple-app-site-association`) no deploy: hoje só exemplos fora de `public/`; dependem dos ids das lojas e das assinaturas dos apps (ver PQ-021, PQ-178) | COD/landing-page; ADR-0023 | VIS-FASE-0 | Alta |
| PQ-183 | `web-app`: orçamento do shell: ~230 a 260 KB gzip medidos contra 200 KB de `RNF-WEB-DESEMP-002`; aceitar outro limite ou cortar (CSS fora do JS, peso do React Router 8) (ver RISCO-022) | ARQ-C/web-app #5 | VIS-FASE-0 | Média |
| PQ-184 | `web-app`: extrair o CSS para arquivo (mini-css-extract-plugin) para tirar `'unsafe-inline'` de `style-src` na CSP e ~34 KB gzip do JS inicial | ARQ-C/web-app #3 | VIS-FASE-0 | Média |
| PQ-185 | `web-app`: pré-carregar todos os remotes após o primeiro render (atual, para montar a navegação) ou declarar os `navItems` estaticamente em `@mfp/web-navigation` e carregar remotes só por rota | ARQ-C/web-app #6 | VIS-FASE-1 | Baixa |
| PQ-186 | `web-app`: ligar o `aws-rum-web` (CloudWatch RUM, ADR-0012) atrás da porta de telemetria e enviar os sourcemaps ao RUM | ARQ-C/web-app (telemetria); ADR-0012 | VIS-FASE-0 | Média |
| PQ-187 | Fontes DM Sans e Fraunces ainda não empacotadas em nenhuma plataforma (ADR-0029; ver PQ-094) | ADR-0029; fundações dos apps | VIS-FASE-0 | Média |
| PQ-188 | Integração real com o Cognito nos frontends web (hoje porta de sessão com adaptador de desenvolvimento) e troca do DTO provisório de `ListFamilyMembers` pelo contrato gerado (ver PQ-166, PQ-062) | ARQ-C/web-app; `@mfp/web-auth` | VIS-FASE-0 | Alta |
| PQ-189 | Resposta de command padronizada como `CommandAccepted` (`commandId`, `status`, `aggregateId`, `result` com `version`/`eventIds`), como no código; aprovar e definir quando usar `status: "accepted"` (processamento assíncrono, ex.: `CMD-GenerateWeeklyMenu`) | REV-06 #1; `03-cqrs-e-eventos` §2; `@mfp/contracts` | VIS-FASE-0 | Média |
| PQ-190 | Acesso a recurso de outra família: responder 403 ou 404 (não revelar existência)? O `@mfp/service-kit` hoje usa os dois de forma genérica | REV-06 #2; `03-cqrs-e-eventos` §2.1 | VIS-FASE-0 | Média |
| PQ-191 | Entropia mínima do token de convite: a landing aceita 16–128 caracteres, mas o requisito de segurança pede ≥ 128 bits (≥ 22 caracteres base64url); qual mínimo vale? (ver PQ-177, PQ-020) | REV-06 #3; ADR-0023; `codigo/apps/landing-page` | VIS-FASE-0 | Alta |
| PQ-192 | Lint de estilo/formatação compatível com TypeScript 7 nativo (Biome, oxlint, outro) e medição de cobertura nos pacotes JS: `RNF-MANUT-005` hoje não é atendido (ver PQ-102) | REV-06 #4; RNF-MANUT-005 | VIS-FASE-0 | Média |
| PQ-193 | Aprovar a exceção do `RNF-MANUT-011`: faixas de versão permitidas só em `peerDependencies` de pacotes internos (o resto é versão exata) | REV-06 #5; RNF-MANUT-011; ADR-0034 | VIS-FASE-0 | Baixa |
| PQ-194 | Aprovar a revisão do ADR-0031: XcodeGen (`project.yml`, `.xcodeproj` não versionado), alternativa que a primeira versão do ADR havia descartado | REV-06 #6; ADR-0031; PQ-165 | VIS-FASE-0 | Média |
| PQ-195 | Código Kotlin/Swift gerado pelo Style Dictionary: versionado dentro de `:core:designsystem`/`MFPDesignSystem` ou gerado no build a partir de `codigo/pacotes/design-tokens`? (ver PQ-094, PQ-166) | REV-06 #7; ADR-0025 | VIS-FASE-0 | Baixa |
| PQ-196 | Quando Powertools Metrics/Tracer passam a ser dependência do template de serviço (ver PQ-170) | REV-06 #8; ADR-0033 | VIS-FASE-0 | Baixa |
| PQ-197 | `AGENTS.md` e `README.md` da raiz seguem sem front matter (convenção anterior) ou passam a tê-lo, como os demais documentos? | REV-06 #9; AGENTS.md §6 | — | Baixa |

## Perguntas encaminhadas

Perguntas com resposta **proposta** em RNF ou ADR (status `proposto`). Não estão decididas: aprovar o documento indicado fecha a pergunta (ou a parte indicada); rejeitar a reabre.

| PQ | Proposta em | Parte ainda aberta |
|---|---|---|
| PQ-021 | ADR-0023 | — |
| PQ-038 | ADR-0024; RNF-CUSTOS-006; RNF-AGENTE-CUSTOS-001 | Modelo específico e números reais de tokens |
| PQ-039 | RNF-PRIV-007; RNF-AGENTE-PRIV-001 (90 dias, a validar) | Desativar o histórico; validação jurídica (PQ-052) |
| PQ-047 | ADR-0024 (Guardrails); RNF-AGENTE-CUSTOS-001 | Calibração dos limites |
| PQ-048 | ADR-0007 | Resultado da PoC do AgentCore |
| PQ-052 | RNF-PRIV-007; ADR-0014; `03-arquitetura/01-sistema/04-dados` §5 | Validação jurídica; auditoria (RNF diz "a definir", ADR-0014 e dados propõem 1 ano); cardápios passados e versões de metas |
| PQ-057 | ADR-0015 (tempo de vida dos tokens) | Teste de intrusão; política de sessão do backoffice (proposta: access 15 min, refresh 8 h, ociosidade 30 min — `05-seguranca-e-autenticacao` §3, `RNF-ADMIN-SEG-002`) |
| PQ-067 | ADR-0002 | — |
| PQ-070 | ADR-0001 | — |
| PQ-076 | ADR-0011 | — |
| PQ-078 | ADR-0016 | Exceção para Python no agente (PQ-046) |
| PQ-079 | RNF-CQRS-CONS-001 | Read-your-writes |
| PQ-082 | RNF-CQRS-DISP-001; `03-arquitetura/01-sistema/04-dados` §5 | — |
| PQ-087 | ADR-0013 | Experimentos A/B |
| PQ-091 | ADR-0027 | Aprovação da paleta (rosé/sálvia/cereja) |
| PQ-094 | ADR-0029; ADR-0025 | ChromeOS/Android XR/TV fora de escopo; local do Style Dictionary em `codigo/` |
| PQ-101 | RNF-DISP-001; RNF-DISP-003 | — (o sintético de `/` e `/app` em `alertas-e-slos.md` foi alinhado a 99,5%; subir para 99,9% exige mudar o RNF) |
| PQ-102 | RNF-MANUT-005 | — |
| PQ-106 | ADR-0008 | — |
| PQ-155 | ADR-0031 (task Gradle `verifyArchitecture`, registrada na revisão holística) | — |
| PQ-157 | ADR-0033 (Ajv + JSON Schema, registrado na revisão holística) | — |

## Observações sobre este registro

1. **Duplicidades resolvidas:** região AWS (10 origens), validade do convite (3), várias famílias (4), menor na maioridade (4), dados de saúde entre adultos (5), Bedrock entre regiões (5), confirmação por botão (3), histórico de conversa (4), menor com conta e assistente (6), orçamento mensal (5), retenção (8), delegação entre adultos (2), fonte do catálogo base (4), unidades de medida (3), acesso do backoffice a dados e conversas (4).
2. **Perguntas que já têm RNF ou ADR proposto** (decisão a aprovar, não a descobrir) estão na seção [Perguntas encaminhadas](#perguntas-encaminhadas). O repasse do token (ADR-0017) não tinha pergunta própria.
3. **Módulos 02, 03 e 05** (iteração 5, revisão de consistência): perguntas `ALI-P-*`, `SAU-P-*` e `BKO-P-*` incorporadas como PQ-107 a PQ-136 ou fundidas nas linhas existentes indicadas no início de cada seção.
4. **Revisão de consistência (2026-12-07):** PQ-137 a PQ-143 vieram da revisão holística entre documentos (convite indisponível sem nomes, reuso do link de convite, texto do menor para não responsáveis, auditoria do assistente, confirmação condicional, slug `health` × `/api/health`, ator da busca de alimentos).
4. **Fora do registro:** perguntas dos templates (`_template-*`) e de `04-componentes/_template-componente` ("nenhuma"); `00-visao/README.md` e `02-requisitos-nao-funcionais/README.md` apenas apontam para os documentos de origem.
5. **Iteração 06 (2026-12-07):** PQ-148 a PQ-188 (41 perguntas) vêm das perguntas locais dos ADRs 0031 a 0034, do catálogo de módulos e dos READMEs de componente e de `codigo/apps`, na seção 14. Perguntas que já existiam (PQ-059, PQ-062, PQ-063, PQ-064, PQ-065, PQ-030, PQ-083, PQ-084, PQ-094, PQ-004, PQ-077, PQ-046, PQ-078, PQ-020, PQ-021, PQ-138) **não foram duplicadas**: as linhas novas as citam. Duas já têm resposta adotada pelos agentes (PQ-155 e PQ-157, `encaminhadas`), registrada nos ADR-0031 e ADR-0033 pela revisão holística. PWA e token handler do `web-app` permanecem em PQ-062. PQ-189 a PQ-197 vieram da revisão holística de consistência da iteração 06 (origem `REV-06 #n`).
