---
id: GOV-PERGUNTAS-EM-ABERTO
status: rascunho
deriva_de: [00-visao/roadmap/README.md, 01-requisitos-funcionais, 01-requisitos-funcionais/00-compartilhado, 02-requisitos-nao-funcionais, 03-arquitetura, 05-design, 07-devops, 03-arquitetura/01-sistema/02-decisoes-adr/0031-apps-mobile-multi-modulares.md, 03-arquitetura/01-sistema/02-decisoes-adr/0032-frontends-web-react-hexagonal-e-microfrontends.md, 03-arquitetura/01-sistema/02-decisoes-adr/0033-microsservicos-fastify-hexagonal.md, 03-arquitetura/01-sistema/02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md]
afeta: [08-governanca/backlog, todas as pastas 00 a 07]
atualizado: 2026-12-24
---

# Registro consolidado de perguntas em aberto

**Cada pergunta fica no arquivo dela, em [`perguntas/`](perguntas)** (`perguntas/PQ-148.md`), desde a `DEC-1360`. Este arquivo guarda as convenções, as mais urgentes e as encaminhadas. Cadastrar: `python3 -I 08-governanca/_ferramentas/registros.py novo PQ PQ-NNN` com assunto, pergunta, origem, sugestão registrada, bloqueia e prioridade. Procurar: `python3 -I 08-governanca/_ferramentas/registros.py listar PQ <texto>`.

Consolida **todas** as perguntas em aberto encontradas nas pastas `00` a `07` em 2026-12-07 (iteração 5; a iteração 6 acrescentou PQ-148 a PQ-197), com IDs `PQ-NNN` e referência aos IDs originais (`VIS-PQ-`, `IDF-P-`, `IA-P-`, `ALI-P-`, `SAU-P-`, `BKO-P-`) ou à posição na lista do documento de origem. Perguntas equivalentes de agentes diferentes foram **deduplicadas** em uma única linha, com todas as origens listadas.

**Este arquivo é o registro mestre.** Cada documento de origem continua com sua seção "Perguntas em aberto" (a pergunta nasce junto do contexto), mas a decisão é registrada aqui e na [ata](../atas-e-decisoes/README.md); depois, o documento de origem é atualizado e a linha é marcada `respondida`. Sem datas: a fase a que a pergunta bloqueia vem do [roadmap](../../00-visao/roadmap/README.md).

## Convenções

- **Prioridade:** **Alta** = bloqueia a Fase 0 (`VIS-FASE-0`, MVP): sem resposta não se começa ou não se pode lançar a parte afetada. **Média** = precisa de resposta antes do lançamento da Fase 0, mas não impede começar. **Baixa** = pode esperar uma fase posterior.
- **Bloqueia:** primeira fase que depende da resposta (`VIS-FASE-0` a `VIS-FASE-6`).
- **Sugestão registrada:** muitas perguntas de identidade e assistente já têm sugestão nos RF (marcadas `[sugestão ...]`). Responder "aceito a sugestão" basta; ela passa a ser decisão.
- **Estado:** `aberta` (padrão, sem marcação); **`encaminhada`** = já existe resposta **proposta** em um RNF ou ADR (status `proposto`), que aguarda aprovação do responsável; aprovar o RNF/ADR fecha a pergunta, rejeitar a reabre. Marcada no texto da pergunta como **[encaminhada — proposta em ..., aguarda aprovação]**. **`respondida`** = decisão registrada na [ata](../atas-e-decisoes/README.md); marcada **[respondida — texto da decisão. Decidido em AAAA-MM-DD pelo responsável.]** (a revisão de 2026-12-07 respondeu 29 perguntas: ver [ata](../atas-e-decisoes/2026-12-07-revisao-do-responsavel.md)). **`adiada`** = o responsável decidiu não decidir agora; marcada **[adiada — retomar: ver `09-memoria-multi-sessao/decisoes-adiadas.md`]**; não bloqueia o que não depende dela e volta ao registro quando o gatilho de retomada ocorrer (PQ-046, PQ-050, PQ-054, PQ-063). Ver a [lista de encaminhadas](#perguntas-encaminhadas).

### Notação das origens

| Abreviação | Significa |
|---|---|
| `VIS-PQ-NN`, `IDF-P-NN`, `IA-P-NN` | ID original no próprio documento (`00-visao/**`; `01-requisitos-funcionais/01-identidade-e-familia/README.md`; `01-requisitos-funcionais/04-assistente-ia/README.md`) |
| `ALI-P-NN`, `SAU-P-NN`, `BKO-P-NN` | ID original no README do módulo (`01-requisitos-funcionais/02-alimentacao/README.md`; `01-requisitos-funcionais/03-saude-e-exercicios/README.md`; `01-requisitos-funcionais/05-backoffice/README.md`); as capacidades apontam para essas listas |
| `LND-P-NN` | ID original no README do módulo `01-requisitos-funcionais/06-landing-page/README.md` |
| `APP-P-NN` | ID original no README de `01-requisitos-funcionais/00-compartilhado/README.md` (requisitos genéricos do app) |
| `INI-P-NN` | ID original no README do módulo `01-requisitos-funcionais/07-inicio/README.md` |
| `TAR-P-NN` | ID original no README do módulo `01-requisitos-funcionais/08-tarefas-e-calendario/README.md` |
| `ONB-P-NN` | ID original no README do módulo `01-requisitos-funcionais/09-onboarding/README.md` |
| `RNF-S/<atributo> #n` | `02-requisitos-nao-funcionais/01-sistema/<atributo>/README.md`, n-ésima pergunta |
| `RNF-C/<componente> #n` | `02-requisitos-nao-funcionais/02-por-componente/<componente>/README.md` (ou `.../api-agente/seguranca-do-agente/`) |
| `ARQ-S/<pasta> #n` | `03-arquitetura/01-sistema/<pasta>/` (README ou o arquivo indicado) |
| `ARQ-C/<componente> #n` | `03-arquitetura/02-por-componente/<componente>/README.md` |
| `CAT #n` | `03-arquitetura/01-sistema/03-cqrs-e-eventos/catalogo-identidade-familia.md` |
| `PROTO #n` | "Pontos em aberto" de `05-design/telas/identidade-e-familia.md` |
| `DES/<doc> #n` | `05-design/...` (`ds` = design-system/README, `plat` = design-system/plataformas, `adapt` = design-system/adaptatividade, `marca`, `fluxos` = fluxos/README e fluxos/<etapa>/<modulo>/<fluxo>, `conversa` = conversa-com-assistente) |
| `OPS/<pasta> #n` | `07-devops/<pasta>/README.md` |

## As 10 mais urgentes

Atualizada em 2026-12-07 (iteração 7): a revisão do responsável respondeu ou adiou todas as 10 anteriores (PQ-067, PQ-148 mantida, PQ-059, PQ-053, PQ-038, PQ-068, PQ-021, PQ-022, PQ-024, PQ-050). A lista abaixo traz as mais urgentes **ainda abertas** (Alta primeiro; depois Média que condiciona a Fase 0 ou o novo escopo EUA/i18n).

| # | PQ | Pergunta (resumo) | Por que é urgente |
|---|---|---|---|
| 1 | [PQ-148](perguntas/PQ-148.md) | Runtime `nodejs26.x` do Lambda disponível em `us-east-1`? Se não, imagem de container (plano B do ADR-0033) | **Bloqueia o primeiro deploy** de qualquer serviço (RISCO-021); a checagem é barata e agora tem região definida |
| 2 | [PQ-191](perguntas/PQ-191.md) | Entropia mínima do token de convite (16–128 caracteres na landing × >= 128 bits) | Segurança do fluxo principal da Fase 0; ajusta contrato, landing e serviço |
| 3 | [PQ-180](perguntas/PQ-180.md) | Página pública de exclusão de conta (exigida pelas lojas) e vínculo com o fluxo de PQ-030 (agora decidido: "Excluir conta" no perfil) | Exigência de publicação nas lojas; PQ-030 já definiu o fluxo |
| 4 | [PQ-182](perguntas/PQ-182.md) | Arquivos `.well-known` reais (`assetlinks.json`, AASA) | Sem eles o convite não abre o app (ADR-0023); depende de PQ-178 |
| 5 | [PQ-188](perguntas/PQ-188.md) | Integração real do Cognito nos frontends web e DTO definitivo de `ListFamilyMembers` | Os frontends web ainda usam adaptador de desenvolvimento; agora inclui e-mail e senha (PQ-059) |
| 6 | [PQ-003](perguntas/PQ-003.md) | Modelo de negócio (gratuito, assinatura, módulos pagos) e teto de LLM por família | O teto de US$ 3/família (PQ-038) e o orçamento de US$ 50 em `prod` (PQ-068) dependem do modelo de receita |
| 7 | [PQ-004](perguntas/PQ-004.md) | Idiomas e países: PQ-147 definiu i18n desde o início e catálogo dos EUA; faltam o próximo idioma, o idioma da landing e o nome em outros mercados | Escopo de i18n, landing e catálogo; PQ-001 fixou EUA como mercado primário |
| 8 | [PQ-055](perguntas/PQ-055.md) | Analytics aceitável em apps com dados de saúde/dependentes (Firebase) e consentimento de cookies; GA4 foi adicionado aos frontends web | Define SDKs, consentimento e a revisão das lojas (PQ-054 adiada) |
| 9 | [PQ-179](perguntas/PQ-179.md) | Textos finais de marketing, privacidade e termos da landing; consentimento de analytics | PQ-051 pediu termos de uso e política de privacidade; sem texto a landing não publica |
| 10 | [PQ-199](perguntas/PQ-199.md) | O custo ocioso previsto de `prod` (até US$ 30 + WAF/KMS/Route 53) cabe no orçamento de US$ 50? | Nova (iteração 07), Alta: o orçamento de PQ-068 e os custos fixos de PQ-069 podem ser incompatíveis; define Budgets e alarmes |

Mudanças em relação à iteração 6: saem as 9 respondidas/adiadas; PQ-148 permanece (agora para `us-east-1`).

Seguem de perto: PQ-204 (excluir conta do único administrador; nova, Alta), PQ-189 (`CommandAccepted`), PQ-190 (403 × 404), PQ-177 (formato do token de convite), PQ-178 (ids das lojas), PQ-160 (Renovate × Dependabot), PQ-159 (formato de log da Lambda), PQ-163 (`home` e composição), PQ-164 (API admin), PQ-175 (autorização por grupo na UI), PQ-186 (RUM), PQ-027/PQ-029 (vínculo e dados de quem sai, agora com "Sair da família" e "Excluir conta"), PQ-083 (push) e PQ-089 (GitHub: minutos de macOS; a CI não usa mais Mac, ver ADR-0036).

## Notas por assunto

### 11. Alimentação (`02-alimentacao`)

Perguntas do módulo ainda sem linha própria. Já consolidadas em outras linhas: `ALI-P-09` (PQ-105), `ALI-P-12` (PQ-019), `ALI-P-20` e a retenção de `ALI-P-16` (PQ-052). `ALI-P-20` (guardar cardápios passados para consulta) foi aceita em 2026-12-12 (revisão r01 do módulo 02); o prazo segue na PQ-052. A prioridade segue a convenção (relativa à Fase 0); dentro da Fase 1, as centrais são PQ-107 a PQ-111 e PQ-123.

### 12. Saúde e exercícios (`03-saude-e-exercicios`)

Já consolidadas em outras linhas: `SAU-P-01` (PQ-028), `SAU-P-02` (PQ-122), `SAU-P-09` (PQ-105), `SAU-P-13` (PQ-088), `SAU-P-14` (PQ-119).

### 13. Backoffice (`05-backoffice`)

**Versão v1 (2026-12-13):** o módulo foi reescrito com nova estratégia (frontend com ações de um clique, API de gestão com lotes, servidor MCP). PQ-132 a PQ-136 ficam como histórico da versão de 2026-12-07; as perguntas vigentes são PQ-300 a PQ-309 (`BKO-P-14` a `BKO-P-23`) e PQ-330 e PQ-331 (`BKO-P-24` e `BKO-P-25`; PQ-310 a PQ-321 ficaram com o módulo 04). PQ-063 foi retomada e é tratada pelo ADR-0060 e pela PQ-302.

Já consolidadas em outras linhas: `BKO-P-01` (PQ-063), `BKO-P-02` (PQ-019), `BKO-P-03` (PQ-117), `BKO-P-06` (PQ-030), `BKO-P-07` (PQ-065), `BKO-P-08` (PQ-042), `BKO-P-10` (PQ-052).

### 14. Iteração 06: arquitetura dos apps, frontends e microsserviços

Perguntas locais dos ADRs 0031 a 0034, do catálogo de módulos e dos READMEs de componente (`03-arquitetura/02-por-componente/*`, `codigo/apps/*`), consolidadas em 2026-12-07 (iteração 6). Onde já havia pergunta equivalente, a linha nova aponta a existente em vez de duplicá-la: PQ-059 (Sign in with Apple), PQ-062 (PWA e token handler do web-app), PQ-064 e PQ-065 (allowlist de IP e dados de famílias no backoffice), PQ-063 (administradores e papéis), PQ-030 (exclusão de conta), PQ-083 (push), PQ-084 (offline), PQ-094 (tokens, Style Dictionary e fontes), PQ-004 e PQ-077 (idiomas e CMS da landing), PQ-046 e PQ-078 (linguagem do agente), PQ-020, PQ-021 e PQ-138 (convite). Origens novas: `ADR-0031` a `ADR-0034`, `MOD #n` = `03-arquitetura/01-sistema/09-modulos-e-camadas/README.md`, `ARQ-C/<componente> #n`, `COD/<app> #n` = `codigo/apps/<app>/README.md`.

### 15. Perguntas novas da iteração 07

Perguntas surgidas ao incorporar a revisão do responsável (origem `REV-07`). Preenchidas pelo coordenador após o relatório dos agentes.

### 16. Landing page (`06-landing-page`)

Perguntas do módulo [`01-requisitos-funcionais/06-landing-page`](../../01-requisitos-funcionais/06-landing-page/README.md) (iteração 2026-12-08, origem `LND-P-NN` no README do módulo). As que já existiam não foram duplicadas e receberam a origem `LND-P-NN`: PQ-003 (preço, LND-P-05), PQ-004 (idioma padrão e nome, LND-P-12), PQ-009 (lista de espera, LND-P-01), PQ-077 (CMS, LND-P-11), PQ-178 (ids das lojas, LND-P-09), PQ-179 e PQ-205 (textos, LND-P-08), PQ-180 (exclusão de conta, LND-P-13), PQ-201 (consentimento, LND-P-10). Todas as LND-P-01 a LND-P-13 foram decididas na revisão r01 de 2026-12-08 ([ata](../atas-e-decisoes/2026-12-08-revisao-r01-landing-page.md)); PQ-238 e PQ-239 nasceram dessa revisão.

### 17. Requisitos genéricos do app (`00-compartilhado`)

Perguntas da área [`01-requisitos-funcionais/00-compartilhado`](../../01-requisitos-funcionais/00-compartilhado/README.md), criada em 2026-12-10 para a navegação principal (origem `APP-P-NN`). Numeração a partir de PQ-251 porque as branches dos módulos 01 e 03 ainda não mergeadas usam até PQ-250.

### 18. Início (`07-inicio`)

Perguntas do módulo [`01-requisitos-funcionais/07-inicio`](../../01-requisitos-funcionais/07-inicio/README.md), criado em 2026-12-10 (origem `INI-P-NN`).

## Perguntas encaminhadas

Perguntas com resposta **proposta** em RNF ou ADR (status `proposto`). Não estão decididas: aprovar o documento indicado fecha a pergunta (ou a parte indicada); rejeitar a reabre. PQ-021, PQ-067 e PQ-106 saíram da lista porque o responsável as respondeu em 2026-12-07 (ADR-0023, ADR-0002 com `us-east-1` e ADR-0008 aprovados).

| PQ | Proposta em | Parte ainda aberta |
|---|---|---|
| PQ-038 | ADR-0024; RNF-CUSTOS-006; RNF-AGENTE-CUSTOS-001 | Responsável aceitou a recomendação de custo (2026-12-07); resta o provedor/modelo (ADR-0024, adiado) e os números reais de tokens |
| PQ-039 | RNF-PRIV-007; RNF-AGENTE-PRIV-001 (90 dias, a validar) | Decisão aceita em 2026-12-07; resta desativar o histórico e a validação jurídica (PQ-052; PQ-050 adiada) |
| PQ-046 | ADR-0052 (laço próprio sobre a API Converse) | — |
| PQ-047 | ADR-0024 (Guardrails); RNF-AGENTE-CUSTOS-001 | Calibração dos limites |
| PQ-048 | ADR-0007 | Aceita em 2026-12-07: a PoC do AgentCore decide o lock-in |
| PQ-052 | RNF-PRIV-007; ADR-0014; `03-arquitetura/01-sistema/04-dados` §5 | Validação jurídica; auditoria (RNF diz "a definir", ADR-0014 e dados propõem 1 ano); cardápios passados e versões de metas |
| PQ-057 | ADR-0015 (tempo de vida dos tokens) | Teste de intrusão; política de sessão do backoffice (proposta: access 15 min, refresh 8 h, ociosidade 30 min — `05-seguranca-e-autenticacao` §3, `RNF-ADMIN-SEG-002`) |
| PQ-070 | ADR-0001 | — |
| PQ-076 | ADR-0011 | — |
| PQ-078 | ADR-0016 | Exceção para Python no agente (PQ-046, adiada) |
| PQ-079 | RNF-CQRS-CONS-001 | Read-your-writes |
| PQ-082 | RNF-CQRS-DISP-001; `03-arquitetura/01-sistema/04-dados` §5 | — |
| PQ-087 | ADR-0013 | Experimentos A/B |
| PQ-091 | ADR-0027 | Aprovação da paleta (abeto/sálvia/rosé/cereja) |
| PQ-094 | ADR-0029; ADR-0025 | ChromeOS/Android XR/TV fora de escopo; local do Style Dictionary em `codigo/` |
| PQ-101 | RNF-DISP-001; RNF-DISP-003 | — (o sintético de `/` e `/app` em `alertas-e-slos.md` foi alinhado a 99,5%; subir para 99,9% exige mudar o RNF) |
| PQ-102 | RNF-MANUT-005 | — |
| PQ-155 | ADR-0031 (task Gradle `verifyArchitecture`, registrada na revisão holística) | — |
| PQ-157 | ADR-0033 (Ajv + JSON Schema, registrado na revisão holística) | — |

## Observações sobre este registro

1. **Duplicidades resolvidas:** região AWS (10 origens), validade do convite (3), várias famílias (4), dependente na maioridade (4), dados de saúde entre adultos (5), Bedrock entre regiões (5), confirmação por botão (3), histórico de conversa (4), dependente com conta e assistente (6), orçamento mensal (5), retenção (8), delegação entre adultos (2), fonte do catálogo base (4), unidades de medida (3), acesso do backoffice a dados e conversas (4).
2. **Perguntas que já têm RNF ou ADR proposto** (decisão a aprovar, não a descobrir) estão na seção [Perguntas encaminhadas](#perguntas-encaminhadas). O repasse do token (ADR-0017) não tinha pergunta própria.
3. **Módulos 02, 03 e 05** (iteração 5, revisão de consistência): perguntas `ALI-P-*`, `SAU-P-*` e `BKO-P-*` incorporadas como PQ-107 a PQ-136 ou fundidas nas linhas existentes indicadas no início de cada seção.
4. **Revisão de consistência (2026-12-07):** PQ-137 a PQ-143 vieram da revisão holística entre documentos (convite indisponível sem nomes, reuso do link de convite, texto do dependente para não responsáveis, auditoria do assistente, confirmação condicional, slug `health` × `/api/health`, ator da busca de alimentos).
4. **Fora do registro:** perguntas dos templates (`_template-*`) e de `04-componentes/_template-componente` ("nenhuma"); `00-visao/README.md` e `02-requisitos-nao-funcionais/README.md` apenas apontam para os documentos de origem.
5. **Iteração 06 (2026-12-07):** PQ-148 a PQ-188 (41 perguntas) vêm das perguntas locais dos ADRs 0031 a 0034, do catálogo de módulos e dos READMEs de componente e de `codigo/apps`, na seção 14. Perguntas que já existiam (PQ-059, PQ-062, PQ-063, PQ-064, PQ-065, PQ-030, PQ-083, PQ-084, PQ-094, PQ-004, PQ-077, PQ-046, PQ-078, PQ-020, PQ-021, PQ-138) **não foram duplicadas**: as linhas novas as citam. Duas já têm resposta adotada pelos agentes (PQ-155 e PQ-157, `encaminhadas`), registrada nos ADR-0031 e ADR-0033 pela revisão holística. PWA e token handler do `web-app` permanecem em PQ-062. PQ-189 a PQ-197 vieram da revisão holística de consistência da iteração 06 (origem `REV-06 #n`).
6. **Iteração 07 (2026-12-07):** o responsável revisou o registro: 29 perguntas respondidas (PQ-001, 020–026, 028, 030, 038–041, 048, 051, 053, 059–061, 067–069, 073, 078, 106, 144, 145, 147) e 4 adiadas (PQ-046, PQ-050, PQ-054, PQ-063). Os textos das decisões estão nas linhas e na [ata](../atas-e-decisoes/2026-12-07-revisao-do-responsavel.md). Perguntas novas (PQ-198 a PQ-209, e as que o coordenador acrescentar) estão na seção 15.
7. **Treinos expandidos (2026-12-09):** PQ-240 a PQ-248 vêm de `SAU-P-15` a `SAU-P-24` (expansão da área de treinos com referência de funcionalidades do JEFIT); PQ-125 e PQ-126 tiveram a sugestão revista (`SAU-P-16`, `SAU-P-17`). Na revisão r01 do módulo 03 (2026-12-09), todas as `SAU-P` foram decididas (PQ-124 a PQ-131, PQ-240 a PQ-248); PQ-249 vem de `IA-P-13`, criada porque `SAU-P-14` passou para o assistente. PQ-250 vem de `SAU-P-25` (2026-12-10, revisão r02 do módulo 03: avaliação corporal com dobras pede estimativa de gordura).
