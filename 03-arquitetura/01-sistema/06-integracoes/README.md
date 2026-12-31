---
id: ARQ-INTEGRACOES
status: aprovado
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos, 01-requisitos-funcionais/04-assistente-ia, 05-design/telas/identidade-e-familia.md, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade]
afeta: [app-android, app-ios, web-app, landing-page, api-agente, servico-identidade-familia, servico-alimentacao, web-admin-app]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# Integrações com sistemas externos

| Sistema | Para quê | Quem integra | Situação |
|---|---|---|---|
| Google (OIDC) | Login | Cognito (não os apps diretamente) | Aprovado (ADR-0015); managed login aceito (PQ-060) |
| Share nativo do OS | Enviar o link de convite | Apps e web-app (Web Share API) | Definido pelo protótipo |
| App Links (Android) / Universal Links (iOS) | Abrir o convite direto no app | Apps + arquivos em `/.well-known/` | Proposto (ADR-0023) |
| Deferred deep link | Convite quando o app não está instalado | Apps + página de fallback | Proposto (ADR-0023) |
| Google Play / App Store | Distribuição, testes, assinatura | Pipelines mobile (`07-devops`) | — |
| Firebase | Crashlytics, analytics, distribuição de testes, push (futuro) | Apps mobile | Critérios em `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles` |
| Google Analytics 4 | Analytics de produto e funil nos frontends web (landing, web-app, web-admin-app) | Frontends web, pela porta de telemetria; só após consentimento | Decidido pelo responsável (ADR-0012, evolução de 2026-12-07); detalhe em `08-observabilidade-e-feature-toggles` |
| Provedor de LLM | Assistente | `api-agente` | Proposto: Amazon Bedrock (ADR-0024, **decisão adiada** até a implementação do `api-agente`); inferência na região primária `us-east-1` (PQ-053) |
| Base de alimentos / código de barras | Composição nutricional, busca por código | `servico-alimentacao` | Direção decidida (PQ-147): catálogo dos EUA primeiro — USDA FoodData Central e Open Food Facts; TACO/TBCA secundária (seção 5) |
| Google Calendar | Ler as agendas que a pessoa escolher | `servico-tarefas-e-calendario` | Aprovado (ADR-0088); o código está no serviço, desligado até o ambiente ter `googleCalendar` em `envs`; pede verificação de escopos sensíveis antes de `prod` |
| Agendas por link (iCalendar: iCloud, Outlook, escola, time, feriados) | Ler agendas publicadas | `servico-tarefas-e-calendario` | Aprovado (ADR-0088); o código está no serviço |
| Firebase Cloud Messaging | Lembretes no Android e no iOS | `servico-notificacoes` | Aprovado (ADR-0089), serviço escrito; falta a federação de acesso no Firebase e, para o iOS, a chave do APNs |

## 1. Google (login via Cognito)

- Os apps **não** usam o SDK de login do Google diretamente: abrem o login gerenciado do Cognito (`auth.my-family-pal.com`), que redireciona ao Google. Isso mantém um único emissor de tokens (Cognito) para `/api` e `/agent`.
- Um projeto/cliente OAuth no Google Cloud por ambiente; escopos `openid email profile`; tela de consentimento com domínio `my-family-pal.com` verificado.
- Trade-off **aceito pelo responsável (PQ-060)**: a experiência é uma aba de navegador (Custom Tabs / `ASWebAuthenticationSession`) com o Cognito managed login, em vez do seletor nativo de conta. A alternativa (login nativo Google + troca do ID token por tokens do Cognito) fica descartada por ora.
- `dev` aceita só contas Google convidadas (PQ-073); mecanismo no [ADR-0015](../02-decisoes-adr/0015-identidade-cognito-com-google-federado.md).
- Backlog (PQ-059): usuários com e-mail e senha no Cognito, vincular conta Google a usuário existente e criar senha para usuário Google — direção arquitetural no ADR-0015 (evolução decidida).
- Detalhes: [`03-arquitetura/01-sistema/05-seguranca-e-autenticacao`](../05-seguranca-e-autenticacao/README.md).

## 2. Convites: share nativo, links universais e deferred deep link

Fluxo do protótipo (`05-design/telas/identidade-e-familia.md`): quem convida informa nome (e se é dependente); o app gera o link e abre a folha de compartilhamento do OS; o usuário escolhe o canal (WhatsApp, SMS, e-mail...). **Não há integração de servidor com provedores de SMS, WhatsApp ou e-mail** para convites.

### Link

`https://my-family-pal.com/invite/{token}` (dev: `https://dev.my-family-pal.com/invite/{token}`). Token opaco de alta entropia; o servidor guarda só o hash.

### Abrir no app (instalado)

| Plataforma | Mecanismo | Arquivo servido no apex |
|---|---|---|
| Android | App Links verificados (`autoVerify`) para `https://my-family-pal.com/invite/*` | `/.well-known/assetlinks.json` com o pacote (proposta `com.myfamilypal.app`; dev `com.myfamilypal.app.dev`) e a impressão SHA-256 da chave de assinatura do Play App Signing |
| iOS | Universal Links (`applinks:my-family-pal.com`) para `/invite/*` | `/.well-known/apple-app-site-association` (JSON, sem extensão, sem redirecionamento, `Content-Type: application/json`) com `TEAMID.<bundle id>`; inclui `webcredentials` se o callback de login HTTPS exigir |

Os arquivos de `/.well-known/` são publicados por ambiente pelo pipeline da `landing-page` (origem S3 do apex) e servidos por comportamento próprio no CloudFront (ver `03-arquitetura/01-sistema/07-infraestrutura`). O caminho de callback de login dos apps (`/app/auth/callback` ou dedicado) também entra nesses arquivos se for usado callback HTTPS.

### App não instalado (deferred deep link)

O Firebase Dynamic Links foi descontinuado (2025), então a proposta não depende de serviço de terceiros:

```mermaid
flowchart TD
  A[Convidado toca no link /invite/token] --> B{App instalado?}
  B -->|sim| C[App abre na tela Aceitar convite]
  B -->|não| D[Página de fallback /invite/token<br/>landing-page, sem terceiros antes do consentimento]
  D --> E{Plataforma}
  E -->|Android| F[Botão Play Store com referrer=invite token<br/>Play Install Referrer API entrega o token ao app no 1º uso]
  E -->|iOS| G[Botão App Store + 'Já instalei, abrir convite'<br/>que reabre o Universal Link]
  E -->|qualquer| H[Aceitar pela web: /app/invite/token<br/>login Google no web-app]
  F --> C
  G --> C
  H --> I[Membro já entra na família;<br/>depois instala o app e faz login]
```

- **Android**: determinístico via **Play Install Referrer API** (sem custo).
- **iOS**: não há mecanismo nativo determinístico; a página orienta a abrir o link de novo após instalar. Copiar o token para a área de transferência só com ação explícita do usuário (evita o aviso de colagem do iOS e problemas de privacidade).
- **Qualquer plataforma**: aceite pela web (`web-app`) sempre funciona; ao instalar o app, o login Google já encontra o usuário na família.
- Alternativa paga (Branch, AppsFlyer, Adjust): melhor taxa de atribuição no iOS, mas adiciona custo, SDK de terceiro e compartilhamento de dados — não recomendada para o MVP.

## 3. Firebase (mobile)

| Produto | Uso proposto | Observação |
|---|---|---|
| Crashlytics | Falhas e ANRs dos apps | Sem PII nos logs customizados |
| Analytics | Eventos de produto | Consentimento e minimização; sem dados de saúde; cuidado com usuários dependentes (pergunta 4). Taxonomia de eventos alinhada com o GA4 da web (mesmo produto Google Analytics) |
| Remote Config | Possível fornecedor de feature toggles mobile | Decisão em `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles` |
| App Distribution | Builds `dev` para testadores | Alternativa: trilha interna do Play e TestFlight |
| Cloud Messaging (FCM) | Push: lembretes (ADR-0089); convite aceito no futuro | Para iOS, FCM entrega via APNs; exige chave APNs |
| App Check | Opcional: atestar que a chamada vem do app genuíno (Play Integrity / App Attest) | Avaliar quando houver abuso; exige verificação no back-end |

Um projeto Firebase por ambiente (`dev`, `prod`), configuração por build variant/scheme. Firebase **não** é usado para autenticação (Cognito é o único emissor) nem para dados de domínio.

## 4. Provedor de LLM

Proposta: **Amazon Bedrock** ([ADR-0024](../02-decisoes-adr/0024-provedor-llm-amazon-bedrock.md)). **Decisão adiada (2026-12-07)** para o início da implementação do `api-agente`; já decidido: inferência na região primária `us-east-1` por enquanto (PQ-053) e metas de custo do LLM (PQ-038: US$ 1,00/família/mês, teto US$ 3,00).

**Atualização de 2026-12-30:** a AWS não libera os modelos do Bedrock para a conta de `dev`. O responsável escolheu a **API direta da Anthropic, só em `dev`** (`DEC-2530`, [ADR-0095](../02-decisoes-adr/0095-modelo-do-assistente-pela-api-da-anthropic.md)), sem chave guardada, com o Bedrock Guardrails chamado à parte e a inferência só nos Estados Unidos (`DEC-1001`). Ligada em `dev` pela configuração `assistant.model`.

| Critério | Amazon Bedrock | API direta de um fornecedor de modelo | Outra nuvem (ex.: Vertex AI) |
|---|---|---|---|
| Acesso | IAM da conta do ambiente; sem chave de API | Chave de API em segredo | Credenciais de outra nuvem |
| Dados | Ficam na conta/região; não usados para treino | Depende do contrato do fornecedor | Idem |
| Escolha de modelos | Vários fornecedores no mesmo serviço | Um fornecedor | Vários |
| Guardrails | Amazon Bedrock Guardrails nativo | A construir | Nativos da plataforma |
| Custo | Por token, sem custo fixo | Por token | Por token |
| Observabilidade | CloudWatch nativo | A integrar | Outra plataforma |
| Ressalva | Disponibilidade de modelos varia por região (`us-east-1` tem o catálogo mais amplo); perfis de inferência entre regiões movem dados entre regiões e não são usados por padrão (PQ-053) | Novo operador de dados (LGPD) | Segunda nuvem para operar |

Regras de integração: o `api-agente` é o único que chama o LLM; o token do usuário nunca é enviado; dados sensíveis só quando a tarefa exige; custo por família medido.

## 5. Base de alimentos e código de barras

**Direção decidida pelo responsável (PQ-147, PQ-001):** mercado primário EUA, Brasil secundário; o catálogo de alimentos considera **o catálogo dos EUA inicialmente**. A escolha detalhada (importação, cache, licenças) ainda não tem ADR — registrar um ao implementar o `servico-alimentacao`.

| Prioridade | Fonte | Conteúdo | Código de barras | Licença / acesso | Prós | Contras |
|---|---|---|---|---|---|---|
| **1 — primária (EUA)** | USDA FoodData Central | Genéricos (Foundation, SR Legacy, FNDDS) e produtos de marca (Branded Foods, EUA) | Sim (GTIN/UPC dos produtos de marca) | Domínio público (CC0); API gratuita com chave (api.data.gov) e download completo | Licença simples; referência oficial dos EUA; nutrientes por 100 g | Pouca cobertura de produtos brasileiros |
| **1 — primária (código de barras)** | Open Food Facts | Produtos industrializados, colaborativo, global | Sim (EAN/GTIN) | Base ODbL (compartilhamento pela mesma licença e atribuição); API gratuita com limites de taxa | Gratuito; cobre lacunas do Branded Foods e produtos fora dos EUA | Qualidade e completude variáveis; obrigações da ODbL sobre bases derivadas |
| 2 — secundária (Brasil) | TACO (NEPA/UNICAMP) | ~600 alimentos genéricos brasileiros | Não | Publicação aberta; uso com citação (confirmar termos) | Referência nacional para alimentos in natura | Sem marcas e sem código de barras; atualização antiga |
| 2 — secundária (Brasil) | TBCA (USP/FoRC) | Milhares de alimentos brasileiros, inclusive preparações | Não | Termos de uso a verificar; sem API pública conhecida | Mais ampla que a TACO | Pode exigir acordo para importação |
| Não recomendada no MVP | APIs comerciais (ex.: FatSecret, Nutritionix, Edamam) | Grandes catálogos | Sim | Pagas, por volume | Cobertura e qualidade | Custo recorrente; termos de cache restritivos |

Proposta de integração (a confirmar em ADR na implementação):
1. **Genéricos (EUA)**: importar os conjuntos genéricos do USDA FoodData Central para o `FoodBase` do `servico-alimentacao` (download periódico, não chamada por requisição), com curadoria pelo backoffice (`01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base`).
2. **Código de barras**: consulta sob demanda pelo `servico-alimentacao` (nunca pelo app direto), primeiro no USDA Branded Foods importado e, se não achar, no Open Food Facts, com cache no `FoodBase` respeitando a ODbL e atribuição na UI.
3. **Brasil (secundário)**: importar TACO (e TBCA, se a licença permitir) quando o mercado brasileiro entrar; o `FoodBase` guarda a fonte (`source`: `usda_fdc`, `open_food_facts`, `taco`, `tbca`, `family`) e o mercado de origem, e a busca prioriza as fontes do mercado do usuário.
4. **Unidades e idioma**: nutrientes guardados por 100 g em unidades do SI (ver [`04-dados` §Unidades e locale](../04-dados/README.md#6-unidades-idioma-e-locale)); a conversão para unidades dos EUA (oz, lb, cups) é só de apresentação. Os nomes vêm no idioma da fonte (USDA em inglês, TACO/TBCA em português); tradução do catálogo base não está no escopo inicial (pergunta 6).
5. **Lacunas**: o usuário completa/corrige criando um `Food` da família.
6. Dados vindos de fontes externas são **não confiáveis** (fronteira TB8): validados e, quando lidos pelo assistente, tratados como dado (nunca como instrução).

## 6. Lojas (Google Play e App Store)

| Tema | Google Play | App Store |
|---|---|---|
| Identificador (proposta) | `com.myfamilypal.app` (dev: `.dev`) | `com.myfamilypal.app` (dev: `.dev`) |
| Assinatura | Play App Signing (impressão vai no `assetlinks.json`) | Certificados do Apple Developer Program |
| Testes | Trilhas interna/fechada | TestFlight |
| Requisitos que afetam a arquitetura | Seção de segurança de dados; exclusão de conta no app **e** por link web; políticas para apps com dependentes (pergunta 4) | Rótulos de privacidade; exclusão de conta no app; diretriz 4.8: app com login exclusivo por conta de terceiro (Google) deve oferecer também uma opção de login equivalente com proteção de privacidade (ex.: Sign in with Apple) — **risco de rejeição**, verificar a regra vigente (pergunta 2) |

A exclusão de conta é atendida por `CMD-DeleteUserAccount` (app) e por uma página web autenticada no `web-app`.

## 7. Outras integrações (fora do MVP, para registro)

- **E-mail transacional** (Amazon SES) e **SMS**: não necessários para convites; avaliar para notificações. O backlog de usuários com e-mail e senha (PQ-059) passa a exigir SES para os e-mails de verificação e recuperação de senha do Cognito (ver ADR-0015, evolução decidida).
- **Calendários:** ver ADR-0088 (aprovado).
- **Finanças etc.** (visão de longo prazo em `00-visao`): cada nova integração entra aqui com ADR.

## Perguntas em aberto

1. ~~A UX de login em aba de navegador é aceitável?~~ — **respondida (PQ-060):** sim, Cognito managed login.
2. A diretriz 4.8 da App Store provavelmente exige uma alternativa ao login só com Google (ex.: Sign in with Apple). **Resposta parcial (PQ-059):** o responsável pediu um item de backlog separado para login com e-mail e senha, vinculação de conta Google a usuário existente e criação de senha para usuário Google (mitigação); Sign in with Apple não foi decidido. Verificar a regra vigente antes de publicar.
3. Fonte da base de alimentos — **direção respondida (PQ-147):** catálogo dos EUA primeiro (USDA FoodData Central + Open Food Facts). Continua aberto: as obrigações da ODbL (Open Food Facts) são aceitáveis para o negócio?
4. Dependentes com conta vinculada usarão o app: isso enquadra o app nas políticas de público infantil do Google Play/App Store e restringe analytics?
5. Provedor de LLM e modelo — **adiado** (ADR-0024) até a implementação do `api-agente`; região respondida (`us-east-1`, PQ-053/PQ-067).
6. O catálogo base deve ser traduzido (nomes de alimentos do USDA em português para usuários pt-BR, e TACO/TBCA em inglês), ou fica no idioma da fonte com busca nos dois idiomas?
