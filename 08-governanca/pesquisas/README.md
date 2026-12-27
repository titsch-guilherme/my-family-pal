---
id: GOV-PESQUISAS
status: aprovado
deriva_de: [00-visao/proposta-de-valor/README.md, 03-arquitetura/01-sistema/02-decisoes-adr/0007-compute-api-agente.md, 03-arquitetura/01-sistema/06-integracoes/README.md]
afeta: [08-governanca/backlog, 03-arquitetura, 00-visao]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Pesquisas

Registro de pesquisas e provas de conceito (PoC) que reduzem incerteza antes de uma decisão. Cada uma tem **pergunta**, **método**, **critério de saída** e **o que decide**. O resultado vira ADR, mudança de requisito ou resposta a uma pergunta do [registro](../backlog/perguntas-em-aberto.md). Esta pasta guarda a proposta e, depois, o relatório; ainda não há relatório nenhum.

## Pesquisas sugeridas

| ID | Pesquisa | Tipo | Decide | Fase |
|---|---|---|---|---|
| PES-01 | Validação das hipóteses de produto `VIS-HIP-*` | Pesquisa com usuários | Metas de sucesso, ordem dos módulos, escopo | VIS-FASE-0 em diante |
| PES-02 | PoC do Bedrock AgentCore Runtime | PoC técnica | ADR-0007 (alvo ou plano B), PQ-048 | VIS-FASE-0 |
| PES-03 | Base de alimentos: USDA FoodData Central e Open Food Facts (EUA, prioridade); TACO e TBCA (Brasil, secundária) | Análise de dados e licenças | Fonte do catálogo base (PQ-019, PQ-132) | VIS-FASE-1 |
| PES-04 | Viabilidade do deferred deep link e fluxo de convite sem app | PoC técnica | ADR-0023, `RF-IDF-CONVITE-004` | VIS-FASE-0 |
| PES-05 | Modelos do Bedrock: disponibilidade por região, qualidade em pt-BR e custo | Benchmark | ADR-0024, ADR-0002, PQ-053 (residência) | VIS-FASE-0 |
| PES-06 | UX do login Cognito (managed login) e Sign in with Apple | Protótipo e leitura de diretrizes | PQ-059 (Diretriz 4.8), PQ-060, ADR-0015 | VIS-FASE-0 |
| PES-07 | Custos fixos reais de uma conta AWS ociosa (5 contas) | Medição | `RNF-CUSTOS-001`, orçamento por ambiente | VIS-FASE-0 |
| PES-08 | Maturidade do OpenFeature com AppConfig e Remote Config | PoC curta | ADR-0013 | VIS-FASE-0 |
| PES-09 | Políticas de público infantil (Google Play Families, App Store) | Pesquisa documental | PQ-054 (dependentes com conta) | VIS-FASE-0 |
| PES-10 | LGPD: dados de saúde e de dependentes | Consulta jurídica | Consentimento, retenção, DPO (PQ-051, PQ-052); não é mais condição para nada (`DEC-2356`) | VIS-FASE-0 |

## PES-01 — Validação das hipóteses `VIS-HIP-*`

Fonte: [`00-visao/proposta-de-valor/README.md`](../../00-visao/proposta-de-valor/README.md). Métodos já indicados nas hipóteses; resumo do plano:

| Hipótese | Afirmação (resumo) | Fase | Método sugerido |
|---|---|---|---|
| VIS-HIP-01 | Quem organiza a casa sente a dor de várias fontes e trocaria por um lugar único | 0 | Entrevistas com organizadores(as); inventário de ferramentas usadas |
| VIS-HIP-02 | Cardápio semanal único com metas de vários membros é valioso | 1 | Uso semanal nas primeiras famílias |
| VIS-HIP-03 | A família aceita cadastrar suas receitas | 1 | Receitas por família nas primeiras semanas |
| VIS-HIP-04 | Adultos registram progresso se for rápido (assistente) | 2 | Registros via assistente vs telas |
| VIS-HIP-05 | O assistente serve para ações, não só perguntas | 0 a 2 | Proporção de ações concluídas via assistente |
| VIS-HIP-06 | Convite por link compartilhado pelo celular gera mais adesão que canal fixo | 0 | Taxa de aceite dos convites |
| VIS-HIP-07 | Perfis gerenciados de dependentes atendem famílias com crianças | 0 | Proporção de famílias com perfil gerenciado; suporte |
| VIS-HIP-08 | Calendário/tarefas/lembretes/domésticas são os próximos módulos de maior valor | pós-fase 2 | Pesquisa com famílias ativas |
| VIS-HIP-09 | Famílias confiam no produto para saúde, medicação e finanças | 2 em diante | Pesquisa de confiança; adesão aos módulos sensíveis |

Antes de medir: definir a família-alvo e as metas numéricas (perguntas `VIS-PQ-01` e `VIS-PQ-02`), recrutamento e consentimento dos participantes (LGPD), e **instrumentação sem dados sensíveis** (`RNF-PRIV-008`).

Critério de saída (proposta): para cada hipótese da Fase 0, decisão registrada na ata como "confirmada", "refutada" ou "inconclusiva" com a evidência.

## PES-02 — PoC do AgentCore

Condiciona o ADR-0007 ("adoção condicionada a PoC com critérios de saída").

| Critério de saída | Como medir |
|---|---|
| Integração com o CloudFront por path (`/agent/*`) | Requisição de ponta a ponta do app/web em `dev` |
| Repasse do token do usuário (Cognito) ao agente e do agente às APIs CQRS, sem credencial ampla (ADR-0017) | Teste de autorização: o serviço recusa o que o usuário não pode |
| Latência de início de sessão e primeiro token (`RNF-DESEMP-004`: <= 2,5 s p95) | Medição repetida, com e sem sessão quente |
| Streaming nos três clientes (Android, iOS, web) | Demo com resposta parcial |
| Custo por turno e custo ocioso ~zero (`RNF-CUSTOS-001/006`) | Fatura da conta `dev` |
| Provisionamento por IaC (CDK) e disponibilidade na região escolhida | Pilha reproduzível |
| Comparação com o plano B (Lambda com response streaming atrás de API Gateway REST API, ADR-0007) usando o mesmo contrato HTTP | Mesma suíte de [`avaliacao-do-assistente`](../../06-qualidade/avaliacao-do-assistente/README.md) nos dois |

Saída: aprovar ADR-0007 (alvo) ou ativar o plano B; responder "aceita-se o lock-in moderado do AgentCore?".

## PES-03 — Base de alimentos (USDA FoodData Central, Open Food Facts; TACO e TBCA secundárias)

Pergunta: qual fonte (ou combinação) forma o catálogo base de alimentos e de códigos de barras? **Prioridade (2026-12-07, PQ-147 e PQ-001): catálogo dos EUA primeiro** (USDA FoodData Central e Open Food Facts, que tem cobertura global e de produtos vendidos nos EUA); TACO e TBCA entram como fonte secundária quando o Brasil virar foco. Origem: `03-arquitetura/01-sistema/06-integracoes/README.md`; `ALI-P-12` e `BKO-P-02` (registro: PQ-019).

| Critério | O que levantar |
|---|---|
| Cobertura | Quantidade de alimentos e de produtos com código de barras vendidos nos EUA (e, em segundo plano, no Brasil); unidades de medida (porções americanas, oz, cup) e conversão para SI (PQ-147); qualidade dos nutrientes (macros) |
| Licença | USDA FoodData Central (domínio público, CC0); TACO (uso e atribuição); TBCA (termos de uso); Open Food Facts (ODbL: atribuição e *share-alike* para bases derivadas) |
| Atualização | Frequência e forma de obtenção (dump, API) |
| Qualidade | Amostra manual de produtos comuns; itens duplicados/incompletos |
| Operação | Custo de hospedar a cópia local vs. consultar API externa; limites de uso |
| Modelo | Separação entre catálogo base (somente leitura, gerido pelo backoffice) e catálogo da família |

Saída: ADR de fonte de alimentos; resposta à pergunta de obrigações da ODbL; escopo de `05-backoffice/capacidades/gestao-de-catalogo-base`.

## Como propor uma nova pesquisa

1. Escrever pergunta, método, critério de saída e o que decide, no formato acima.
2. Ligar a perguntas do registro e a riscos.
3. Ao concluir, anexar o relatório (sem dados pessoais) e atualizar a pergunta/ADR de origem.
