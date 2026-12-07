---
id: ARQ-INTEGRACOES
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-alimentos, 01-requisitos-funcionais/04-assistente-ia, 05-design/prototipos/1-auth-e-convite, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade]
afeta: [app-android, app-ios, web-app, landing-page, api-agente, servico-identidade-familia, servico-alimentacao, web-admin-app]
atualizado: 2026-12-07
---

# Integrações com sistemas externos

| Sistema | Para quê | Quem integra | Situação |
|---|---|---|---|
| Google (OIDC) | Login | Cognito (não os apps diretamente) | Proposto (ADR-0015) |
| Share nativo do OS | Enviar o link de convite | Apps e web-app (Web Share API) | Definido pelo protótipo |
| App Links (Android) / Universal Links (iOS) | Abrir o convite direto no app | Apps + arquivos em `/.well-known/` | Proposto (ADR-0023) |
| Deferred deep link | Convite quando o app não está instalado | Apps + página de fallback | Proposto (ADR-0023) |
| Google Play / App Store | Distribuição, testes, assinatura | Pipelines mobile (`07-devops`) | — |
| Firebase | Crashlytics, analytics, distribuição de testes, push (futuro) | Apps mobile | Critérios em `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles` |
| Provedor de LLM | Assistente | `api-agente` | Proposto: Amazon Bedrock (ADR-0024); modelo e região em aberto |
| Base de alimentos / código de barras | Composição nutricional, busca por código | `servico-alimentacao` | Em aberto (opções abaixo) |

## 1. Google (login via Cognito)

- Os apps **não** usam o SDK de login do Google diretamente: abrem o login gerenciado do Cognito (`auth.my-family-pal.com`), que redireciona ao Google. Isso mantém um único emissor de tokens (Cognito) para `/api` e `/agent`.
- Um projeto/cliente OAuth no Google Cloud por ambiente; escopos `openid email profile`; tela de consentimento com domínio `my-family-pal.com` verificado.
- Trade-off aceito: a experiência é uma aba de navegador (Custom Tabs / `ASWebAuthenticationSession`) em vez do seletor nativo de conta. Alternativa (login nativo Google + troca do ID token do Google por tokens do Cognito) exigiria fluxo customizado no Cognito — avaliar só se a UX for rejeitada (pergunta 1).
- Detalhes: [`03-arquitetura/01-sistema/05-seguranca-e-autenticacao`](../05-seguranca-e-autenticacao/README.md).

## 2. Convites: share nativo, links universais e deferred deep link

Fluxo do protótipo (`05-design/prototipos/1-auth-e-convite`): quem convida informa nome (e se é menor); o app gera o link e abre a folha de compartilhamento do OS; o usuário escolhe o canal (WhatsApp, SMS, e-mail...). **Não há integração de servidor com provedores de SMS, WhatsApp ou e-mail** para convites.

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
  B -->|não| D[Página de fallback /invite/token<br/>landing-page, sem scripts de terceiros]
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
| Analytics | Eventos de produto | Consentimento e minimização; sem dados de saúde; cuidado com usuários menores (pergunta 4) |
| Remote Config | Possível fornecedor de feature toggles mobile | Decisão em `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles` |
| App Distribution | Builds `dev` para testadores | Alternativa: trilha interna do Play e TestFlight |
| Cloud Messaging (FCM) | Push (futuro: lembretes, convite aceito) | Para iOS, FCM entrega via APNs; exige chave APNs |
| App Check | Opcional: atestar que a chamada vem do app genuíno (Play Integrity / App Attest) | Avaliar quando houver abuso; exige verificação no back-end |

Um projeto Firebase por ambiente (`dev`, `prod`), configuração por build variant/scheme. Firebase **não** é usado para autenticação (Cognito é o único emissor) nem para dados de domínio.

## 4. Provedor de LLM

Proposta: **Amazon Bedrock** ([ADR-0024](../02-decisoes-adr/0024-provedor-llm-amazon-bedrock.md)).

| Critério | Amazon Bedrock | API direta de um fornecedor de modelo | Outra nuvem (ex.: Vertex AI) |
|---|---|---|---|
| Acesso | IAM da conta do ambiente; sem chave de API | Chave de API em segredo | Credenciais de outra nuvem |
| Dados | Ficam na conta/região; não usados para treino | Depende do contrato do fornecedor | Idem |
| Escolha de modelos | Vários fornecedores no mesmo serviço | Um fornecedor | Vários |
| Guardrails | Amazon Bedrock Guardrails nativo | A construir | Nativos da plataforma |
| Custo | Por token, sem custo fixo | Por token | Por token |
| Observabilidade | CloudWatch nativo | A integrar | Outra plataforma |
| Ressalva | Disponibilidade de modelos varia por região; perfis de inferência entre regiões movem dados entre regiões | Novo operador de dados (LGPD) | Segunda nuvem para operar |

Regras de integração: o `api-agente` é o único que chama o LLM; o token do usuário nunca é enviado; dados sensíveis só quando a tarefa exige; custo por família medido.

## 5. Base de alimentos e código de barras

| Opção | Conteúdo | Código de barras | Licença / acesso | Prós | Contras |
|---|---|---|---|---|---|
| Open Food Facts | Produtos industrializados, colaborativo, global | Sim (EAN/GTIN) | Base ODbL (compartilhamento pela mesma licença e atribuição); API gratuita com limites de taxa | Gratuito, cobertura de produtos brasileiros em crescimento | Qualidade e completude variáveis; obrigações da ODbL sobre bases derivadas |
| TACO (NEPA/UNICAMP) | ~600 alimentos genéricos brasileiros | Não | Publicação aberta; uso com citação (confirmar termos) | Referência nacional para alimentos in natura | Sem marcas e sem código de barras; atualização antiga |
| TBCA (USP/FoRC) | Milhares de alimentos brasileiros, inclusive preparações | Não | Termos de uso a verificar; sem API pública conhecida | Mais ampla que a TACO | Pode exigir acordo para importação |
| USDA FoodData Central | Genéricos e produtos de marca (EUA) | Sim (GTIN/UPC, foco EUA) | Domínio público; API gratuita com chave | Licença simples | Pouca cobertura de produtos brasileiros |
| APIs comerciais (ex.: FatSecret, Nutritionix, Edamam) | Grandes catálogos | Sim | Pagas, por volume | Cobertura e qualidade | Custo recorrente; termos de cache restritivos |

Proposta para discutir (não decidida):
1. **Genéricos**: importar TACO (e TBCA, se a licença permitir) para o `FoodBase` do `servico-alimentacao`, com curadoria pelo backoffice (`01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base`).
2. **Código de barras**: consulta sob demanda ao Open Food Facts pelo `servico-alimentacao` (nunca pelo app direto), com cache no `FoodBase` respeitando a ODbL e atribuição na UI.
3. **Lacunas**: o usuário completa/corrige criando um `Food` da família.
4. Dados vindos de fontes externas são **não confiáveis** (fronteira TB8): validados e, quando lidos pelo assistente, tratados como dado (nunca como instrução).

## 6. Lojas (Google Play e App Store)

| Tema | Google Play | App Store |
|---|---|---|
| Identificador (proposta) | `com.myfamilypal.app` (dev: `.dev`) | `com.myfamilypal.app` (dev: `.dev`) |
| Assinatura | Play App Signing (impressão vai no `assetlinks.json`) | Certificados do Apple Developer Program |
| Testes | Trilhas interna/fechada | TestFlight |
| Requisitos que afetam a arquitetura | Seção de segurança de dados; exclusão de conta no app **e** por link web; políticas para apps com menores (pergunta 4) | Rótulos de privacidade; exclusão de conta no app; diretriz 4.8: app com login exclusivo por conta de terceiro (Google) deve oferecer também uma opção de login equivalente com proteção de privacidade (ex.: Sign in with Apple) — **risco de rejeição**, verificar a regra vigente (pergunta 2) |

A exclusão de conta é atendida por `CMD-DeleteUserAccount` (app) e por uma página web autenticada no `web-app`.

## 7. Outras integrações (fora do MVP, para registro)

- **E-mail transacional** (Amazon SES) e **SMS**: não necessários para convites; avaliar para notificações.
- **Calendários, finanças etc.** (visão de longo prazo em `00-visao`): cada nova integração entra aqui com ADR.

## Perguntas em aberto

1. A UX de login em aba de navegador (Cognito managed login → Google) é aceitável, ou o seletor nativo de contas Google é requisito?
2. A diretriz 4.8 da App Store provavelmente exige uma alternativa ao login só com Google (ex.: Sign in with Apple). Isso conflita com "login só Google" dos requisitos: o responsável aceita Apple como segundo IdP federado no Cognito (só no iOS ou em todas as plataformas)? Verificar a regra vigente antes de publicar.
3. Qual fonte de base de alimentos adotar, e as obrigações da ODbL (Open Food Facts) são aceitáveis para o negócio?
4. Menores com conta vinculada usarão o app: isso enquadra o app nas políticas de público infantil do Google Play/App Store e restringe analytics?
5. Provedor de LLM e modelo: Bedrock aceito? Quais modelos estão disponíveis na região escolhida?
