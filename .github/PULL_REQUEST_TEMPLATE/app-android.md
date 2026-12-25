<!-- id: GH-PR-TEMPLATE-APP-ANDROID · status: proposto · deriva_de: ADR-0036, ADR-0031, ADR-0022, ADR-0028, RNF-MANUT-014 · atualizado: 2026-12-07 -->

# app-android

## Resumo

<!-- O que muda no app Android e por quê. Módulos tocados (`:core:*`, `:feature:*`, `app`). -->

## Origem

- RF:
- RNF (sistema e `02-por-componente/app-android`):
- ADR:
- Tela/fluxo aprovado (`05-design/telas/3-aprovado/...` ou `05-design/fluxos/3-aprovado/...`):

## Definition of Done

**Código e arquitetura**
- [ ] `./gradlew assembleMockDebug assembleDevDebug testDebugUnitTest testDevDebugUnitTest testMockDebugUnitTest testProdDebugUnitTest :core:common:test :core:config:test :core:contracts:test lintDebug :app:lintDevDebug verifyArchitecture` verde localmente; `ci-app-android` verde
- [ ] Domínio novo segue a receita de `09-modulos-e-camadas` §6 (nenhum `:feature:*` depende de outro; `domain`/`application` sem Android/Compose/Ktor/Hilt)
- [ ] Dependência ou versão nova: exata no `gradle/libs.versions.toml` e registrada em `09-modulos-e-camadas` §7
- [ ] Testes de unidade (domínio, casos de uso, ViewModel) e, quando há UI, testes do Compose na JVM (Robolectric/Roborazzi)

**Testes com dispositivo (locais, fora da CI)**
- [ ] Instrumentados em emulador (Gradle Managed Devices, um por vez e com o `emulator-5554` desligado, `DEC-672`) em **API 30** e na **API estável atual** (RNF-COMPAT-001)
- [ ] Contra o ambiente local (`pnpm local:up`, ADR-0035) ou `dev`, conforme indicado em "Como testar"
- [ ] App Links do convite verificados em `dev` quando a mudança toca convites (RNF-ANDROID-COMPAT-002) — ou N/A

**UI (marque N/A se não há UI)**
- [ ] Acessibilidade: TalkBack nas telas alteradas, alvos >= 48 dp, fonte em 200%, sem falhas no Accessibility Scanner (RNF-USAB-001/004/005/006, RNF-ANDROID-USAB-002)
- [ ] Dark mode com a paleta da marca, sem cor dinâmica (RNF-USAB-003, ADR-0027)
- [ ] Tablet e dobrável: compact/medium/expanded e dobrar/desdobrar sem perder estado (RNF-USAB-007, RNF-ANDROID-USAB-001, ADR-0028)
- [ ] Textos em recursos en-US e pt-BR, sem texto fixo; datas, números e unidades pelo locale e pela preferência de unidade (RNF-I18N-001/003/008)
- [ ] Componentes do design system (`:core:designsystem`) e tokens de `05-design`

**Rastreabilidade, documentação e segurança**
- [ ] Registro de validação de cada RF/RNF coberto em `06-qualidade/validacoes/` (critério → teste → execução com SHA → este PR/run), `validacao.py verificar` sem erro — ou N/A
- [ ] Mudou história, cenário, regra, contrato, tela, componente ou fluxo de RF já validado? Saída de `validacao.py impacto` colada abaixo e critérios afetados revalidados (`validacao.py revalidar`) — ou N/A
- [ ] Capacidade nova ou alterada tem "uso via assistente" preenchido (AGENTS.md, invariante 5) — ou N/A
- [ ] Documentação afetada atualizada (`04-componentes/app-android`, `03-arquitetura/02-por-componente/app-android`), com front matter e `atualizado`
- [ ] Nenhum segredo (keystore, `google-services.json` de prod, tokens) nem dado real em código, logs ou capturas

**Release de loja (só em PR de release; senão N/A)**
- [ ] `bundleProdRelease` assinado localmente com a chave de upload (fora do repositório); mapeamento enviado ao Crashlytics
- [ ] Enviado à faixa interna da Play Console; versão e build informados abaixo

## Evidências (obrigatória): relatório da auditoria de desenvolvimento

<!-- Portão de código (G0, ADR-0044 e ADR-0081): rode o gate uma vez, antes de abrir o PR. O relatório consolidado substitui capturas, vídeos e
     relatórios de teste avulsos. Só dados sintéticos; nada de token ou e-mail real. -->

```bash
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes <modulo> --executar
node 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/comparar-design.cjs <modulo>
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py gate --base origin/main --capacidades <capacidades> --publicar <pasta>
```

| Campo | Valor |
|---|---|
| Módulo(s) | ex.: `01-identidade-e-familia` |
| Capacidades | ex.: `03/execucao-de-treino`; `compartilhado` para design system e base comum |
| SHA testado | |
| Resultado do `gate` | PASSOU / BLOQUEADO (cole os bloqueios e avisos) |
| Relatório | link do relatório publicado, ou a pasta `--publicar` compactada |
| Dispositivos (perfil, API) | ex.: Pixel 6 API 30; Pixel Tablet API 36 |

- [ ] Release: versão/build e confirmação da faixa interna (sem dados da conta)

## Como testar

<!-- Comandos, persona do seed (ex.: admin-a1) e passos no app. -->
