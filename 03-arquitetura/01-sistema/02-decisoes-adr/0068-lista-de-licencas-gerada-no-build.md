---
id: ADR-0068
status: aprovado
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/sobre-o-app (RF-IDF-SOBRE-004, RN-IDF-SOBRE-005), 08-governanca/atas-e-decisoes/decisoes-de-implementacao.md (DEC-150), ADR-0029, ADR-0031, ADR-0032, ADR-0034]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # revisão holística (01-identidade-e-familia)
---

# ADR-0068 — Lista de licenças de código aberto gerada no build de cada app

## Contexto

O "Sobre o app" (`RF-IDF-SOBRE-004`) mostra os componentes de terceiros que entram em cada app, com versão, identificador SPDX da licença e texto completo. A regra `RN-IDF-SOBRE-005` pede que a lista seja **gerada no build** a partir do que entra no pacote, que deixe de fora o que é só de teste ou de build, que acrescente os ativos empacotados que não vêm do gerenciador de dependências (fontes DM Sans e Fraunces, OFL-1.1; ícones Lucide, ISC) e que o build **falhe** quando uma dependência não tiver licença identificada.

A pergunta `IDF-P-21` (ferramenta de cada plataforma) foi respondida na r13 do módulo 01 (`DEC-150`): AboutLibraries no Android, LicensePlist no iOS e um plugin de licenças do webpack no web-app, com um ADR antes do código. Este é esse ADR. Conferindo o build real de cada app, duas das três ferramentas não encaixam como estão. A proposta abaixo diz onde e por quê.

O que cada app empacota hoje (2026-12-13):

| App | Terceiros no pacote | Observação |
|---|---|---|
| Android | AndroidX, Compose, Kotlin, Coroutines, Ktor, OkHttp, Hilt, Room, kotlinx.serialization, Firebase (só `dev` e `prod`) | Dezenas de artefatos Maven, com POM que declara a licença |
| iOS | Firebase e as dependências dele (GoogleUtilities, nanopb, abseil, gRPC, leveldb, Promises, SwiftProtobuf e outras), só nos targets Dev e Prod | `swift-snapshot-testing` é só de teste. O target Mock não tem terceiros |
| web-app | React, React DOM, scheduler, React Router, TanStack Query, runtime do Module Federation, `aws-rum-web` | O web-app são vários builds de webpack (shell e um remote por domínio, ADR-0032), cada um com o próprio grafo de módulos |

## Decisão (proposta)

1. **Um formato só nas três plataformas.** Cada build gera um JSON com uma entrada por componente: `name`, `version`, `spdx` (identificador SPDX), `text` (texto completo da licença, com o aviso de copyright quando a licença traz) e `website` (opcional). A tela ordena por nome (ordem alfabética, sem diferenciar maiúsculas) e mostra "versão · SPDX" na linha. O JSON vai dentro do app, então a lista e os textos abrem sem conexão (`RN-IDF-SOBRE-008`).

2. **Lista complementar versionada** com os ativos que não vêm do gerenciador: DM Sans (OFL-1.1), Fraunces (OFL-1.1) e Lucide (ISC). Cada plataforma tem a dela, ao lado das fontes que já empacota (`core/designsystem` no Android, `MFPDesignSystem` no iOS, `@mfp/ui` no web), lendo os arquivos `OFL-*.txt` que já acompanham as fontes. O gerador junta as duas listas.

3. **Android: AboutLibraries** (plugin Gradle `com.mikepenz.aboutlibraries.plugin.android` e a biblioteca `aboutlibraries-core` para ler o JSON), versão exata 15.3.0. O plugin gera o JSON por variante a partir do classpath de runtime (`mock`, `dev`, `prod`), lendo a licença do POM de cada artefato, sem acesso à rede no build (a busca opcional na API do GitHub fica desligada). A tela é do design system do app (`ListItem`, `TopBar`); a interface pronta do AboutLibraries **não** é usada. O build falha (modo estrito) se um artefato não tiver licença identificada.

4. **iOS: gerador próprio em vez do LicensePlist.** Um script do app (`scripts/generate-licenses.sh`, fase de build antes de copiar os recursos) lê o `Package.resolved` do projeto e os `LICENSE` das dependências já baixadas pelo SwiftPM (`SourcePackages/checkouts`), identifica o SPDX pelo texto, junta a lista complementar e grava `licenses.json` no bundle. Uma tabela pequena no próprio script cobre o pacote cuja licença não é um texto SPDX reconhecível (ex.: o SDK de medição do Google); fora dela, o build falha. Só entram os pacotes ligados ao target que está sendo gerado (o Mock não tem Firebase).
   - **Por que não o LicensePlist:** ele gera o formato do `Settings.bundle` (um plist por biblioteca, para o app Ajustes), busca o texto na API do GitHub (limite de requisições, rede no build) e entraria como binário baixado ou como plugin de SwiftPM com artefato binário. Para pouco mais de uma dezena de pacotes, já baixados pelo próprio SwiftPM, um script curto dá o mesmo resultado no formato comum, sem ferramenta nova na máquina.

5. **web-app: plugin de webpack do próprio repositório** (`codigo/apps/web-app/tooling/licenses-plugin.mjs`), ligado pela `create-config.mjs` em todos os builds (shell e remotes). Ao fim da compilação, ele percorre os módulos que entraram no bundle, acha o `package.json` de cada pacote de `node_modules`, lê `license` e o arquivo `LICENSE`/`COPYING`, e emite `third-party-licenses.json` junto do build. Pacotes do workspace (`@mfp/*`) não entram (são do produto). O build falha se um pacote do bundle não tiver licença. Alguns pacotes publicam o `license` no `package.json` mas não põem o arquivo no pacote do npm (hoje `aws-rum-web`, `@aws-rum/web-core`, `@aws-rum/web-slim` e `@rrweb/record`): o texto deles fica versionado em `tooling/license-texts/` (com o `NOTICE`, no caso do Apache-2.0), copiado do repositório do pacote e revisto a cada troca de versão; pacote sem arquivo e fora desse índice continua quebrando o build. A tela "Licenças e atribuições" junta a lista do shell e a de cada remote publicado (endereços do `config.json`), sem repetir nome e versão. A busca começa quando a Família abre, para que a lista já esteja na memória se a conexão cair depois.
   - **Por que não um plugin de licenças do npm (ex.: `license-webpack-plugin`):** ele resolve o caso de um build só; com Module Federation cada remote é um build separado e a junção teria de ser feita do mesmo jeito. O plugin próprio é curto, não acrescenta dependência ao lockfile (ADR-0034) e usa o mesmo formato das outras plataformas.
   - **Por que não `pnpm licenses list --prod`:** ele lista o que o `package.json` declara, não o que entra no bundle (traz, por exemplo, o CLI e o plugin de tipos do Module Federation, que são de build).

6. **Versão e build** mostrados na tela vêm da mesma fonte do build: `versionName`/`versionCode` (Android), `CFBundleShortVersionString`/`CFBundleVersion` (iOS) e a versão do shell publicada (web-app) (`RN-IDF-SOBRE-002`).

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Lista mantida à mão | Proibida por `RN-IDF-SOBRE-005` ("ninguém mantém a lista à mão") |
| LicensePlist no iOS (como em `DEC-150`) | Ver o item 4. Fica como alternativa se o número de pacotes crescer muito |
| `license-webpack-plugin` ou `pnpm licenses` no web | Ver o item 5 |
| Interface pronta do AboutLibraries no Android | Não segue o design system nem o protótipo aprovado (`SobreApp`) |
| Uma lista única para as três plataformas | Cada app empacota coisas diferentes; a regra pede a lista do que foi instalado |

## Consequências

- Nova dependência no Android (plugin e `aboutlibraries-core` 15.3.0), registrada em `09-modulos-e-camadas` §7. Nenhuma dependência nova no iOS e no web.
- O build passa a falhar quando uma dependência nova chega sem licença identificada. A correção é identificar a licença, nunca desligar a checagem.
- Uma dependência nova aparece na lista na versão seguinte do app sem ninguém editar a tela.
- No web, a lista completa depende de cada remote publicado ter o próprio `third-party-licenses.json`; um remote antigo sem o arquivo só deixa de contribuir (a tela mostra o que conseguiu juntar).
- Se o responsável preferir manter a `DEC-150` ao pé da letra no iOS, o gerador do item 4 é trocado pelo LicensePlist sem mudar a tela (o formato comum do item 1 isola as duas coisas).

## Perguntas em aberto

- Aprovar os desvios da `DEC-150` nos itens 4 (iOS) e 5 (web), registrados como `DEC-211` (a confirmar pelo responsável).
