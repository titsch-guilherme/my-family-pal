---
id: ADR-0066
status: aprovado
deriva_de: [ADR-0013, ADR-0015, ADR-0036, ADR-0043, ADR-0044, ADR-0051, 06-qualidade/estrategia-de-testes, 98-prompt/2026-12-13-011-e2e-caixa-preta-e-login-de-teste.md]
afeta: [app-android, app-ios, web-app, servico-identidade-familia, codigo/infra, codigo/e2e-mobile, codigo/e2e-web, codigo/contratos, 06-qualidade/estrategia-de-testes, 06-qualidade/auditorias-de-desenvolvimento, 07-devops/ambientes]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # revisão holística (01-identidade-e-familia)
---

# ADR-0066 — E2E caixa preta contra o ambiente real e login de teste por e-mail e senha

## Contexto

- Os fluxos Maestro (`codigo/e2e-mobile`, 39 fluxos) rodam hoje na variante `mock` dos apps (ADR-0051): login simulado, personas por argumento de lançamento (`mfp.persona`) e a família de exemplo em memória. Eles provam que as telas se encadeiam, mas **não** provam que o app funciona com o Cognito, a API, as projeções e os contratos de verdade. Os bugs achados no teste manual do módulo 01 em dev (403 `not-a-family-member`, papel antigo depois de promover, replay do barramento) passaram por esses fluxos sem serem vistos.
- No web não existe suíte E2E: o Playwright só é usado pelo `capturar-web.cjs`, que tira as capturas da auditoria com os adaptadores simulados (`dev.fakeAdapters`).
- O único login do produto é o Google federado pelo Cognito (ADR-0015). Um teste automático não consegue passar pela tela de login do Google (bloqueio de automação, segundo fator), e uma conta Google real de teste seria uma credencial compartilhada.
- O ADR-0013 já define as fontes de feature toggle (AWS AppConfig para backend e web; Firebase Remote Config para o que é só de mobile), mas nenhuma das duas estava implementada.
- **Decisão do responsável (2026-12-13, [prompt](../../../98-prompt/2026-12-13-011-e2e-caixa-preta-e-login-de-teste.md)):** testes nativos automatizados (JVM/Roborazzi, swift-snapshot-testing) podem usar dados simulados; **Maestro e Playwright são E2E e usam tudo real, sem nenhum mock, 100% caixa preta**; para isso, login por e-mail e senha atrás de um toggle, só na build de dev (AppConfig, e Firebase no mobile), sem verificação de e-mail e sem "esqueci minha senha"; criação de conta só por API, atrás do toggle, usada pelo Maestro como pré-voo; cenários sempre a partir de uma conta vazia; fluxos otimizados para cobrir o máximo de cenários numa única iteração (`DEC-220` a `DEC-224`). Acréscimo no mesmo dia: **a cobertura mais alta possível de todos os casos de uso dos requisitos, de forma E2E, sem mocks** (`DEC-231`).

## Decisão

### 1. Duas famílias de teste, com fronteira fixa

| Família | Ferramentas | O que usa | Para quê |
|---|---|---|---|
| **Testes de estado e de componente** | JVM, Robolectric e Roborazzi (Android); Swift Testing e swift-snapshot-testing (iOS); Vitest (web e serviços); `capturar-web.cjs` (captura de design do web) | Simulados permitidos: adaptadores `Fake*`, personas, dados de exemplo canônicos (`ART-DADOS-EXEMPLO`), variante `mock` | Cada estado de cada tela, regra e erro; aderência ao protótipo |
| **E2E** | **Maestro** (Android e iOS) e a suíte **Playwright** (`codigo/e2e-web`) | **Só o real:** build `dev` dos apps e `web-app` publicado, Cognito de dev, API de dev (`https://dev.my-family-pal.com`), projeções e eventos de verdade | Provar que a jornada funciona de ponta a ponta no produto implantado |

Regras do E2E (valem para Maestro e Playwright; a redação normativa fica na [estratégia de testes](../../../06-qualidade/estrategia-de-testes/README.md#27-fim-a-fim-e2e-caixa-preta)):

1. **Caixa preta:** o teste só usa o que um cliente de fora tem: a interface do app e a API pública. Nada de adaptador simulado, argumento de lançamento de teste (`mfp.*`), flag `dev.fakeAdapters`, interceptação de rede (`page.route`), escrita direta em tabela, token forjado ou `x-dev-actor`.
2. **Variante:** Maestro roda no app `dev` (`com.myfamilypal.app.dev`), nunca no `mock`. Playwright roda contra a URL do ambiente, recebida por variável (`MFP_E2E_BASE_URL`, padrão `https://dev.my-family-pal.com`).
3. **Conta vazia:** toda jornada começa com uma conta de teste recém-criada pelo pré-voo (decisão 4), sem termos aceitos e sem família. O que a jornada precisa (família, convite, dependente) ela mesma cria pela interface. A segunda pessoa de uma jornada (quem convida ou quem é convidado) é outra conta de teste, preparada pela API pública com o token dela.
4. **Máximo de cenários por iteração:** uma jornada é longa e encadeada; cada passo aproveita o estado deixado pelo anterior. Não se cria um fluxo por tela nem por cenário. Um cenário novo entra numa jornada existente sempre que o estado dela servir; jornada nova só quando o ponto de partida é incompatível (outro papel, outra conta).
5. **Sem dependência entre jornadas:** cada jornada cria as próprias contas e as apaga no fim; jornadas rodam em qualquer ordem e em paralelo.
6. **Cobertura máxima, com matriz:** o E2E cobre **todo cenário de RF aprovado que for alcançável** pela interface e pela API pública no ambiente real. Ficar de fora é exceção, com motivo de uma lista fechada (decisão 7). O que fica de fora continua coberto pelos testes de estado.

### 2. Login por e-mail e senha: só para contas de teste, só em dev

> **Revisto pelo [ADR-0071](0071-login-por-email-e-senha-atras-de-toggle.md) (proposto, 2026-12-14):** o login por senha passa a ser do produto, em dev e prod atrás do toggle, e a conta de teste entra pelo mesmo formulário. Continuam valendo desta seção: mesmo pool, mesmos tokens, `USER_PASSWORD_AUTH` e o domínio reservado das contas de teste. Os itens 1, 4 e 5 da seção 3 mudam como diz o ADR-0071, seção 7.

- O login por senha usa o **mesmo pool do Cognito** e emite os **mesmos tokens** do login Google (o gatilho de pré-geração de token inclui `mfp:uid` e `mfp:memberships` do mesmo jeito). Depois do login, nada no app nem nos serviços sabe a diferença: é isso que mantém o E2E real.
- Os clientes chamam `InitiateAuth` do Cognito com o fluxo `USER_PASSWORD_AUTH` (uma chamada HTTPS, sem SDK). Não há tela de cadastro, verificação de e-mail, troca de senha nem "esqueci minha senha".
- Só existem como usuários com senha as **contas de teste**: e-mail gerado pelo servidor no domínio reservado `e2e.my-family-pal.test` (o TLD `.test` não existe na internet, RFC 2606; nenhuma mensagem é enviada). Conta Google e conta de teste nunca colidem.
- O backlog de e-mail e senha **do produto** (PQ-059, Diretriz 4.8) continua aberto e não é resolvido por esta decisão.

### 3. O toggle vale no servidor

Uma flag por fonte (ADR-0013), no catálogo `codigo/contratos/flags/flags.json`:

| Flag | Fonte | Quem lê | Efeito |
|---|---|---|---|
| `auth.password-sign-in.enabled` | AWS AppConfig (perfil de feature flags do ambiente) | Gatilhos do Cognito e `servico-identidade-familia`; o `web-app` recebe o valor por `QRY-GetFeatureFlags` | Liga o login por senha e a API de contas de teste |
| `auth_password_sign_in_ui_enabled` | Firebase Remote Config (projeto `my-family-pal-dev`) | Só a build `dev` dos apps nativos | Mostra o formulário de e-mail e senha na tela de entrada |

Camadas de recusa, da mais dura para a mais flexível:

1. **Infra de prod não tem o caminho:** em `prod` os app clients do Cognito continuam sem fluxo de senha (`authFlows` vazio), o serviço não recebe permissão de administrar usuários do pool, as rotas `CreateTestAccount`/`DeleteTestAccount` e a rotina de expurgo não são criadas, e a validação do `codigo/infra/envs` falha o `synth` se alguém ligar `testAccounts` em prod.
2. **Código recusa prod:** os gatilhos e os handlers negam conta de teste quando `SERVICE_ENV=prod`, antes de ler a flag.
3. **Flag do AppConfig:** em dev, desligar `auth.password-sign-in.enabled` recusa a criação de conta, o login por senha e a renovação de token das contas de teste (o gatilho de pré-geração de token roda a cada emissão), sem deploy.
4. **Pré-cadastro:** `PreSignUp` só aceita usuário criado pelo servidor (`PreSignUp_AdminCreateUser`) com e-mail no domínio de teste e a flag ligada; autocadastro continua desligado no pool.
5. **Interface:** a build `prod` dos apps não tem o adaptador de senha nem lê o Remote Config; o `web-app` só mostra o formulário se `QRY-GetFeatureFlags` devolver a flag ligada. Esconder a interface é conforto, não segurança: as camadas 1 a 4 é que recusam.

A lista de convidados de dev (`/mfp/dev/auth/allowed-emails`) continua valendo para contas Google; conta de teste passa pelo domínio reservado mais a flag, não pela lista.

### 4. Criação e limpeza de contas: só por API, com chave

- `CMD-CreateTestAccount` (`POST /api/family/v1/commands/CreateTestAccount`, sem JWT): cria o usuário no pool com e-mail gerado pelo servidor e a senha enviada por quem chama, já confirmado, e devolve o e-mail. `CMD-DeleteTestAccount`: apaga os dados da conta no serviço (mesma regra de `DeleteUserAccount`, sem a janela de reautenticação) e o usuário no pool.
- As duas rotas exigem o cabeçalho `x-mfp-test-key`, comparado em tempo constante com um segredo do Secrets Manager de dev (`mfp/dev/identity/test-account-key`). Sem a chave, qualquer pessoa na internet criaria contas e furaria a lista de convidados de dev. A chave fica no Secrets Manager e no `.env` local de quem roda o E2E (`MFP_E2E_TEST_KEY`); **nunca no repositório**. A senha de cada conta é sorteada a cada execução e não é guardada.
- Limites: o limite de requisições do estágio da API e teto de contas de teste vivas (200); acima disso `CreateTestAccount` responde 429 até o expurgo rodar.
- **Limpeza em duas camadas:** (a) cada jornada apaga as contas que criou (`DeleteTestAccount` no fim, inclusive quando falha); uma jornada do módulo 01 termina em "Excluir conta" pela interface, que é cenário do produto; (b) rotina de expurgo diária em dev (EventBridge → Lambda) apaga contas de teste com mais de 24 h. As duas só tocam usuários do domínio `e2e.my-family-pal.test`; conta Google nenhuma é alcançada.

### 5. Onde mora o código E2E, pré-voo e estrutura

Todo o código E2E fica em **dois lugares** e em nenhum outro:

| Lugar | Ferramenta | Alvo |
|---|---|---|
| `codigo/e2e-mobile/` | Maestro | apps Android e iOS, build `dev` (`com.myfamilypal.app.dev`) |
| `codigo/e2e-web/` | Playwright | `web-app` publicado em dev (`https://dev.my-family-pal.com`) |

E2E não é criado dentro de `codigo/apps/*`, de `codigo/servicos/*` nem das pastas de documentação. O que vive nos projetos dos apps e do web são os testes nativos e de componente (família 1 da decisão 1), que podem usar dados simulados. Scripts que abrem o app com adaptadores simulados para capturar telas (`capturar-web.cjs`, Roborazzi, swift-snapshot-testing) são captura de design, não E2E, e continuam onde estão.

Estrutura de cada pasta:

```text
codigo/e2e-mobile/
  README.md            como rodar e as regras desta decisão
  config.yaml          configuração do Maestro
  flows/<modulo>/NN-<jornada>.yaml     jornadas, uma por arquivo, numeradas na ordem de execução
  subflows/            trechos reutilizados (entrar, aceitar termos, criar família)
  scripts/             pré-voo e limpeza (JavaScript do Maestro) e check-black-box.mjs

codigo/e2e-web/
  README.md
  package.json         pacote @mfp/e2e-web
  playwright.config.mjs
  journeys/<modulo>/NN-<jornada>.spec.mjs   as mesmas jornadas no web
  support/             pré-voo, limpeza e login (mesmo contrato HTTP do mobile)
  scripts/check-black-box.mjs
```

`<modulo>` é a pasta do módulo em `01-requisitos-funcionais` (por exemplo `01-identidade-e-familia`). Cada jornada cita no cabeçalho os RFs e cenários que percorre; é desse cabeçalho que a matriz da decisão 7 confere a cobertura.

- **Maestro:** `runScript` (JavaScript do próprio Maestro) chama `CreateTestAccount` e entrega e-mail e senha ao fluxo; o subfluxo de entrada digita os dois na tela de entrada do app `dev`. A URL e a chave chegam por `-e` (`MFP_E2E_BASE_URL`, `MFP_E2E_TEST_KEY`), lidas do `.env` pelo comando da auditoria.
- **Playwright:** o pré-voo é o mesmo contrato HTTP, em `support/`.
- Os verificadores `check-black-box.mjs` falham se uma jornada usar argumento `mfp.*`, variante `mock`, `page.route`, `x-dev-actor` ou adaptador simulado.

### 6. Auditoria de desenvolvimento e comparação de design

- **Aderência ao protótipo sai do E2E.** Os protótipos são desenhados com os dados de exemplo canônicos; um E2E que parte de conta vazia tem nomes, datas e listas próprios. A comparação de design passa a usar **só capturas de estado**: Roborazzi (Android), swift-snapshot-testing (iOS) e `capturar-web.cjs` (web, com adaptadores simulados). O `capturar-web.cjs` é ferramenta de **captura de design**, não E2E: usa o Playwright só como navegador que tira a foto e não afirma comportamento.
- **Capturas e vídeos do E2E são evidência de execução** (`origem: maestro` e `origem: playwright-e2e`): entram no relatório da auditoria ao lado do RF, com o resultado do JUnit, e não são comparadas com o protótipo.
- A regra "um fluxo Maestro por item do roteiro de captura" (ADR-0044) deixa de valer. O roteiro de captura continua sendo a lista de estados para as capturas de estado; itens que só o Maestro cobria no nativo (13 do módulo 00) passam a exigir captura nativa de estado.
- O gate G0 cobra as duas coisas, separadas: capturas de estado aderentes ao protótipo **e** jornadas E2E do módulo passando contra dev no SHA do PR.

### 7. Matriz de cobertura E2E por RF e cenário

- Cada módulo ganha `06-qualidade/auditorias-de-desenvolvimento/<modulo>/cobertura-e2e.json`: uma linha por **cenário Gherkin** de cada RF aprovado do módulo (mais os RFs de `00-compartilhado` que o módulo exercita), por plataforma (`and`, `ios`, `web`), com `situacao: coberto` e a jornada que o percorre, ou `situacao: nao-coberto` com um **motivo da lista fechada** e uma frase:

  | Motivo | Quando vale | Exemplo |
  |---|---|---|
  | `login-google` | O cenário é a própria tela ou o erro do provedor externo | "Conta Google não convidada", cancelar o login no Google |
  | `tempo` | Depende de prazo que o teste não espera nem pode adiantar | Convite expirado depois de 7 dias; sessão expirada depois de 30 dias |
  | `falha-induzida` | Exige erro de servidor ou de rede que só um simulado produz | Erro 5xx ao salvar; sem conexão no iOS (o simulador não desliga a rede por app) |
  | `sistema-operacional` | O passo acontece fora do app, em interface do sistema que a ferramenta não alcança de modo estável | Escolher o app na folha de compartilhamento; splash do sistema |
  | `segundo-aparelho` | Exige dois aparelhos ao mesmo tempo na mesma jornada | Atualização em tempo real vista em outro aparelho |
  | `modulo-escondido` | A variante `dev` ainda esconde o módulo (ADR-0051, decisão 6) | Alimentação e Assistente sem serviço em dev |
  | `plataforma` | O cenário não existe naquela plataforma | Tela só do web (`DEC-019`); Live Activity só no iOS |
  | `so-visual` | O critério é só de aparência, coberto pela captura de estado | Tema escuro, tamanhos de tela |

- **Dois atores não são motivo de exclusão:** convite e aceite, administrador e membro, responsável e dependente com conta usam duas contas de teste do pré-voo. A segunda conta age pela interface (a jornada sai e entra com ela) ou, quando o passo é só preparação, pela API pública com o token dela.
- `cobertura_e2e.py` (em `06-qualidade/auditorias-de-desenvolvimento/_ferramentas/`) confere a matriz: todo cenário dos RFs aprovados tem linha; toda jornada citada existe e cita o RF no nome; todo `nao-coberto` tem motivo da lista e texto; nenhuma linha órfã. Ele calcula a **cobertura E2E** por módulo e plataforma: cenários cobertos ÷ cenários alcançáveis (os `nao-coberto` por `plataforma` saem do denominador; os demais contam contra).
- **Na auditoria de desenvolvimento:** o relatório mostra, em cada RF, os cenários com a jornada que os cobre e o resultado da última execução, e os não cobertos com o motivo; o resumo do módulo traz o percentual por plataforma. O **G0 bloqueia** quando há cenário sem linha na matriz, jornada citada que falhou ou não rodou no SHA, ou motivo fora da lista. Baixar a cobertura (trocar `coberto` por `nao-coberto`) aparece no diff da matriz e pede `DEC` quando o motivo não é dos objetivos (`tempo`, `plataforma`, `modulo-escondido`).
- A matriz é a mesma entrada da "matriz cenário → estado → item do roteiro" do `pronto` (regra 20 do `AGENTS.md`), agora com uma segunda coluna: o cenário tem a captura de estado (aparência) **e** a jornada E2E (comportamento real).

## Alternativas consideradas

| Opção | Prós | Contras | Motivo |
|---|---|---|---|
| Conta de teste com senha no mesmo pool, criada por API com chave (escolhida) | Tokens idênticos aos do Google; nada simulado depois do login; sem credencial fixa | Novo caminho de entrada a proteger | Protegido por infra, código, flag e chave |
| Conta Google real de teste | Nenhuma mudança no backend | Login do Google bloqueia automação e pede segundo fator; credencial compartilhada; não parte de conta vazia | Rejeitada |
| Emissor OIDC de teste federado ao pool de dev | Sem senha no pool | Mais um provedor para manter; a tela do provedor entra no teste | Rejeitada |
| Token forjado ou `x-dev-actor` em dev | Simples | Não é caixa preta; abre um desvio de autenticação num ambiente implantado | Rejeitada |
| Login por senha mediado por um endpoint nosso (`AdminInitiateAuth`) | Flag checada no nosso código | Reimplementa bloqueio de força bruta e renovação; o gatilho de pré-geração de token já checa a flag a cada emissão | Rejeitada |
| Manter Maestro no `mock` e criar uma segunda suíte real | Capturas de design continuam vindo do Maestro | Duas suítes para manter; o responsável decidiu que Maestro é só real | Rejeitada |
| E2E construir os dados de exemplo canônicos pelo fluxo e continuar comparando com o protótipo | Uma captura serve às duas coisas | Datas, convites expirados e fotos não são reproduzíveis; jornada longa e frágil só para acertar pixels | Rejeitada |

## Consequências

- **Positivas:** a cobertura E2E vira número por módulo e plataforma, com cada lacuna justificada; o E2E passa a pegar erro de integração real (Cognito, autorização, projeção atrasada, contrato); nenhuma credencial fixa; AppConfig e Remote Config ganham a primeira implementação (catálogo de flags, `QRY-GetFeatureFlags`, `FlagClient` no `service-kit` e nos apps), reaproveitada pelas próximas flags; o `/api/flags` provisório do ADR-0013 ganha rota e dono (`servico-identidade-familia`).
- **Negativas:** o E2E depende de rede, de dev estar no ar e do SHA implantado (um PR que muda o serviço só é coberto depois do deploy em dev ou apontando o app para o ambiente local); jornadas mais lentas que no `mock`; existe um caminho de login por senha em dev para vigiar; os 39 fluxos por tela são reescritos em poucas jornadas; os 13 itens do módulo 00 que só tinham captura do Maestro precisam de captura nativa de estado.
- **Neutras:** a variante `mock` continua existindo para testes de estado, capturas e trabalho sem rede; o ADR-0044 segue válido, com a origem das capturas comparadas restrita às de estado; ADR-0051 ganha a linha "Maestro: variante `dev`".

## Transição

A mudança chega em mais de um PR, por decisão do responsável (2026-12-13):

1. **PR do login de teste:** backend, infraestrutura, login por e-mail e senha nos três clientes, toggles, esta decisão, requisitos e regras. Depois do merge, a esteira publica em dev.
2. **Um PR por jornada completa do usuário:** a jornada em Maestro e em Playwright, executada contra dev, com a matriz de cobertura e a evidência.

Até a jornada de um módulo ser migrada, os fluxos antigos desse módulo em `codigo/e2e-mobile/flows` continuam rodando na variante `mock` e valem só como captura de execução, não como E2E. Cada PR de jornada remove os fluxos antigos que ela substitui; nenhum fluxo novo nasce na variante `mock`.

## Perguntas em aberto

1. Módulos que a variante `dev` ainda esconde por não terem serviço (ADR-0051, decisão 6) não têm E2E até aparecerem; ficam só com testes de estado. Confirmar que isso é aceito no fechamento desses módulos.
2. Rodar a suíte Playwright no `deploy-dev.yml` (G2) exige a chave de teste como segredo do ambiente `dev` no GitHub. Fica para depois da primeira rodada local estável.
3. iOS no simulador com a build `dev`: o Remote Config precisa do `GoogleService-Info.plist` de dev no build local (`codigo/apps/scripts/firebase-config.sh dev`).
