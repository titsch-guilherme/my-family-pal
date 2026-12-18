---
id: ADR-0082
status: aprovado
deriva_de: [ADR-0070, ADR-0042, RNF-I18N-001, RNF-I18N-003, RNF-I18N-005, RNF-I18N-008, PQ-147, PQ-206, PQ-211, RF-IDF-MEMBRO-011, RF-IDF-MEMBRO-012]
relaciona: [ADR-0038 (armazenamento local), ADR-0018 (contratos em JSON Schema)]
afeta: [servico-identidade-familia, codigo/contratos/family, app-android, app-ios, web-app, api-agente, 04-assistente-ia]
atualizado: 2026-12-17
aprovado_em: 2026-12-17   # revisão holística (01-identidade-e-familia)
---

# ADR-0082 — Idioma e unidades nas preferências do membro

Complementa o [ADR-0070](0070-preferencias-do-membro-no-servidor.md) e **substitui o §5 dele** (assistente): o que a tela de preferências faz, o assistente também faz, a pedido do responsável na r27 ("tudo feito na app pode ser feito pelo assistente", IDF-P-29). O resto do ADR-0070 continua valendo. Rodada r27 do módulo 01 (pedidos `BL-IDF-IDIOMA-01` e `BL-IDF-UNIDADES-01`, CFG-01 e CFG-02 da primeira rodada de feedbacks).

## Contexto

O usuário passa a escolher o **idioma do app** (`RF-IDF-MEMBRO-011`) e as **unidades de medida** (`RF-IDF-MEMBRO-012`). As duas escolhas precisam valer em todos os aparelhos da pessoa e, no caso do idioma, também fora dos apps: o assistente responde no idioma do perfil (`RNF-I18N-005`). A PQ-211 perguntava se essas preferências ficam no servidor ou só no aparelho.

O ADR-0070 já criou o lugar: preferências da **conta** no `servico-identidade-familia`, com `CMD-UpdateMyPreferences`, `QRY-GetMyPreferences` e vale a mais recente por campo. No §5, ele deixou os dois contratos fora do assistente; o responsável pediu o contrário na r27.

Duas diferenças entre as plataformas pesam no idioma:

- **Android 13+** tem idioma por app (`LocaleManager`, `locales_config`): o app troca o próprio idioma e o sistema mostra a mesma escolha em Configurações > Apps.
- **iOS** também tem idioma por app, mas a troca só é feita nos Ajustes do sistema. O app não troca o próprio idioma de forma suportada (gravar `AppleLanguages` exige reiniciar o app e não é API pública para isso).

## Decisão

### 1. Dois campos novos nas preferências do ADR-0070

| Campo | Tipo | Regra |
|---|---|---|
| `language` | `en-US`, `pt-BR` ou `null` | `null` = idioma do sistema (`RN-IDF-MEMBRO-015`) |
| `units` | objeto `{ bodyWeight: "kg"\|"lb", bodyMeasures: "cm"\|"in", trainingLoad: "kg"\|"lb", food: "metric"\|"us" }` ou `null` | `null` = padrão do idioma: Imperial em en-US, Internacional em pt-BR (`RN-IDF-MEMBRO-018`, PQ-206) |

- `units` é **um** campo para o conflito por campo do ADR-0070 §3: o modo simples muda os quatro grupos de uma vez, e dois aparelhos não podem deixar uma mistura que ninguém escolheu.
- O serviço só guarda a escolha. Valores de peso, medida, carga e alimento continuam em SI nos contratos e no banco (`RNF-I18N-008`); nenhum contrato ganha unidade imperial.
- Os campos entram em `CMD-UpdateMyPreferences.v1` e `QRY-GetMyPreferences.v1` como opcionais (mudança compatível, sem v2). `EVT-UserPreferencesUpdated` continua levando só os nomes dos campos.

### 2. Idioma em cada plataforma

| Plataforma | Onde a pessoa escolhe | Como o app aplica | O que envia à conta |
|---|---|---|---|
| web-app | Perfil > Preferências > Idioma | Troca o idioma da página na hora (`<html lang>`, textos, `Intl`) | A escolha |
| Android | Perfil > Preferências > Idioma (ou Configurações > Apps) | `AppCompatDelegate.setApplicationLocales` / `LocaleManager`, com `locales_config` declarando en-US e pt-BR | A escolha, também quando feita nas Configurações |
| iOS | Ajustes > My Family Pal > Idioma (o item do perfil abre os Ajustes) | O sistema reabre o app no idioma escolhido | O idioma que estiver valendo (`Bundle.main.preferredLocalizations`), ao abrir o app |

Ao abrir o app (ou entrar no web) **sem escolha local**, vale o `language` da conta. Com escolha local, vale ela, e ela é enviada. O iPhone nunca aplica o idioma da conta por conta própria (`RN-IDF-MEMBRO-016`).

### 3. Unidades nos apps

- A conversão mora num pacote de cada plataforma (web: `@mfp/units`; Android: `core/units`; iOS: `MFPUnits`), com os fatores exatos de `RN-IDF-MEMBRO-019` e testes de ida e volta (`RNF-I18N-008`).
- O valor convertido para SI é arredondado a duas casas antes de ir ao serviço (a carga já tem duas casas desde a `DEC-525`, EXE-10). A tela mostra até duas casas, sem zeros à direita.
- Cada tela que mostra ou recebe peso corporal, medida do corpo, carga ou porção de alimento lê a preferência do usuário logado, não a do membro mostrado.

### 4. Assistente (substitui o §5 do ADR-0070)

- `CMD-UpdateMyPreferences` e `QRY-GetMyPreferences` passam a ser ferramentas (`x-assistant.exposed: true`): `update_my_preferences` e `get_my_preferences` (`UA-IDF-MEMBRO`). Valem para **todos** os campos do contrato: idioma e unidades aqui; ordem da navegação e atalhos do Início entram nos "uso via assistente" dos módulos 00 e 07, nas próximas rodadas deles.
- Só as preferências de quem conversa, com o token dele, inclusive o dependente com conta vinculada. Nunca as de outro membro, nem por um responsável: preferência é da conta (`RN-IDF-MEMBRO-018`).
- Sem confirmação: a mudança se desfaz do mesmo jeito, e a resposta diz o que mudou e oferece o atalho para a tela Preferências.
- **Idioma no iPhone**: o assistente não grava `language` quando a conversa vem do app do iPhone, porque o app reenviaria o idioma dos Ajustes ao abrir (§2) e a escolha se perderia. Ele oferece o atalho para os Ajustes, como a tela faz. Vindo do web ou do Android, grava normalmente, e o iPhone continua seguindo os Ajustes (`RN-IDF-MEMBRO-016`).
- O `api-agente` também lê `language` e `units` para responder no idioma e nas unidades de quem conversa. Os valores das ferramentas continuam em SI, e a conversão é feita na resposta.

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| **Campos novos nas preferências do ADR-0070** (escolhida) | Reaproveita contrato, fila e conflito por campo; apagar a conta apaga tudo | — |
| Só no aparelho | Nada no servidor | Não vale nos outros aparelhos; o assistente não sabe o idioma nem as unidades |
| Manter as preferências fora do assistente (ADR-0070 §5, proposta da r27) | Menos ferramentas | Rejeitada pelo responsável na r27: o que o app faz, o assistente também faz |
| `units` com um campo por grupo | Conflito mais fino | O modo simples, gravado em dois aparelhos, pode deixar uma mistura que ninguém escolheu |
| Atributo `locale` no Cognito | O e-mail do Cognito já sairia no idioma | Mistura login com preferência de tela; não tem a fila nem o conflito por campo (a mesma razão do ADR-0070). O idioma dos e-mails de login fica como está |
| No iPhone, gravar `AppleLanguages` e pedir para reabrir | Troca feita dentro do app | Não é o caminho suportado pela Apple; o app precisa reiniciar; diverge dos Ajustes |

## Consequências

- `codigo/contratos/family` (UpdateMyPreferences e GetMyPreferences) e o catálogo [`catalogo-identidade-familia.md`](../03-cqrs-e-eventos/catalogo-identidade-familia.md) ganham `language` e `units`.
- Android: `locales_config.xml` e `android:localeConfig` no manifesto; o idioma do app passa a ser o do `AppCompatDelegate`.
- iOS: o item Idioma abre `UIApplication.openSettingsURLString`.
- Módulos 02, 03 e 05 passam a mostrar os valores nas unidades do usuário, cada um no próprio PR, combinado com a thread dona do módulo.
- `codigo/contratos/family`: `x-assistant.exposed: true` em UpdateMyPreferences e GetMyPreferences; o catálogo de ferramentas do módulo 04 ganha as duas. Os "uso via assistente" do Início e da navegação (módulos 00 e 07) trocam "sem contrato CQRS" por estas ferramentas na próxima rodada de cada um.
- Testes: o serviço testa os dois campos novos no conflito por campo; cada pacote de unidades testa a ida e volta; o E2E de `RF-IDF-MEMBRO-011` C04 e `RF-IDF-MEMBRO-012` C02 usa duas plataformas com a mesma conta de teste.
