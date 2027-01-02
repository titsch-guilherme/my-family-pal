# e2e-mobile — testes ponta a ponta dos apps com Maestro

Fluxos [Maestro](https://docs.maestro.dev/) que percorrem os apps Android e iOS de verdade (variante `mock`, `com.myfamilypal.app.mock`, com os adaptadores simulados; ADR-0051) e geram as capturas e os vídeos da [auditoria de desenvolvimento](../../06-qualidade/auditorias-de-desenvolvimento/README.md) ([ADR-0044](../../03-arquitetura/01-sistema/02-decisoes-adr/0044-gate-de-auditoria-e-evidencias-moveis-automatizadas.md)). Rodam **só localmente** (emulador e simulador, como os instrumentados; ADR-0036).

> **Em transição (ADR-0066).** E2E é caixa preta: app `dev` (`com.myfamilypal.app.dev`), API e Cognito de dev, sem variante `mock`, sem argumento `mfp.*` e sem adaptador simulado. As jornadas novas estão em `flows/NN-<modulo>/` e seguem a seção "Jornadas caixa preta" abaixo. Dos fluxos antigos na variante `mock` restam oito: em `flows/identidade-e-familia`, os três do link de convite (`aceitar-convite`, `aceitar-convite-fluxo` e `convite-indisponivel`; o app do iOS de dev não recebe o link, PQ-182); em `flows/saude-e-exercicios`, os cinco de treino, que ainda não têm jornada. Com eles ficam os subfluxos `entrar`, `abrir-treinos` e `abrir-convite`. Saem quando a jornada real ou o teste nativo os substituir; até lá valem só como captura de execução, não como E2E. Não crie fluxo novo na variante `mock`. O par desta pasta no web é [`codigo/e2e-web`](../e2e-web/README.md) (Playwright). Regras: [estratégia de testes §2.7](../../06-qualidade/estrategia-de-testes/README.md).

## Jornadas caixa preta

```
e2e-mobile/
├── flows/<NN-modulo>/NN-<jornada>.yaml   # uma jornada longa por arquivo; o `name` cita os RFs que percorre
├── subflows/                             # abrir-app, entrar-conta-de-teste, abrir-proprio-perfil
└── scripts/
    ├── pre-voo.js                        # cria a conta de teste vazia (CMD-CreateTestAccount)
    ├── limpeza.js                        # apaga as contas que a jornada criou (onFlowComplete)
    ├── check-black-box.mjs               # falha se uma jornada usar mock, mfp.*, credencial fixa ou alvo local
    └── rodar.sh                          # roda as jornadas de um módulo num aparelho, ou só as de MFP_JORNADAS
```

- **Conta vazia:** toda jornada começa com `runScript: scripts/pre-voo.js`, que cria a conta pela API e deixa `output.conta` (`email`, `senha`, `nome`). A senha é sorteada a cada execução. Uma segunda conta na mesma jornada: `env: { CONTA: "outra", NOME: "..." }` e `output.outra`.
- **Várias contas num aparelho:** uma por vez, com `subflows/trocar-de-conta.yaml` (sai pelo próprio perfil e entra com a outra). O link de um convite sai da folha de compartilhamento do sistema, como a pessoa convidada o recebe (`subflows/copiar-link-do-convite.yaml` deixa em `output.link`). No iPhone, só a jornada 01/03 lê o link copiado; nas outras, depois que a folha abre, o mesmo subfluxo pede o link à API (`DEC-2386`). A tela do convite sem sessão só tem o botão do Google: a conta de teste entra antes e abre o link com a sessão aberta.
- **Limpeza:** `onFlowComplete: - runScript: ../../scripts/limpeza.js`, com a jornada passando ou falhando. O que sobrar, o expurgo diário de dev apaga em 24 h.
- **Uma iteração, o máximo de cenários:** a jornada encadeia os cenários na ordem em que uma pessoa os viveria e não volta ao começo entre eles. Cenário novo entra numa jornada que já passa pela tela, não num arquivo novo.
- **Cobertura:** cada cenário que a jornada percorre é marcado na matriz `06-qualidade/auditorias-de-desenvolvimento/<modulo>/cobertura-e2e.json` (`cobertura_e2e.py verificar`); o que não dá para cobrir leva um motivo da lista fechada.
- **Seletores:** textos do catálogo em pt-BR. Campo de texto pelo rótulo acessível; no Android o rótulo visível e o campo têm o mesmo texto e o campo é o segundo (`index: 1`).
- **Vídeos do roteiro:** as jornadas 03 gravam `compartilhar-convite` e `promover-admin` (`startRecording` e `stopRecording`, com o nome do item do roteiro de captura). Mostram dados de uma conta de teste que a própria jornada apaga no fim; ficam só na mídia local da auditoria.
- **Chave de teste:** `MFP_E2E_TEST_KEY` vem do ambiente ou do `.env` da raiz (nunca versionado); o `rodar.sh` a repassa ao Maestro pelo ambiente (`MAESTRO_MFP_E2E_TEST_KEY`), nunca na linha de comando, que qualquer `ps` mostra. Saída de `ps` ou `pgrep -fl` não vai para log, relatório nem PR.
- **Pré-requisitos em dev:** toggle `auth.password-sign-in.enabled` (AppConfig) e parâmetro `auth_password_sign_in_ui_enabled` (Remote Config do projeto Firebase de dev) ligados; app `dev` instalado (`./gradlew :app:installDevDebug`; iOS: esquema `MyFamilyPal-Dev`).
- **Firebase na build:** o formulário de conta de teste só aparece se o app foi compilado com a configuração do Firebase de dev. Antes de compilar, rode `codigo/apps/scripts/firebase-config.sh dev` (os arquivos gerados não são versionados). iOS: `xcodebuild -scheme MyFamilyPal-Dev -configuration Dev`.
- **O que aprendemos rodando contra dev:** no iOS, `abrir-app` limpa as chaves do simulador (a sessão sobrevive a `clearState`), o teclado fecha com a tecla de retorno (o `hideKeyboard` toca na tela) e o sistema oferece guardar a senha depois do login; no Android, o campo de e-mail maior que a tela é mantido numa nova tentativa, porque o toque põe o cursor no meio do texto. Botão de uma confirmação: ache por `below:` o texto dela.
- **Aparelho dividido:** antes de rodar, confira que o aparelho da vez está livre (`pgrep -fl maestro.cli` mostra o `--device` de cada um) e diga o seu em `MFP_ANDROID_DEVICE` ou `MFP_IOS_DEVICE`. Aparelhos diferentes do mesmo Mac rodam juntos (`DEC-2381`); duas execuções no mesmo aparelho derrubam o driver.
- **Antes de rodar (`DEC-2384`):** `node scripts/checar-roteiro.mjs flows/<módulo>/<jornada>.yaml` avisa dos erros que mais derrubam jornada: toque no rótulo em vez do campo, `hideKeyboard` no iPhone, toque no iPhone depois de digitar sem conferir onde está o teclado, aba da barra sem `index: -1`, e toque ou arrasto de alça por posição na tela. Só avisa; o `rodar.sh` e a CI também mostram a lista. As falhas de uma rodada são corrigidas juntas, antes de repetir.
- **Tentativas (`DEC-2384`):** a rodada pelo `auditoria_dev.py testes` grava uma linha por jornada em `my-family-pal-screenshots/tentativas-das-jornadas.jsonl`, ao lado do clone principal: resultado, tempo, motivo da falha, aparelho e carga do Mac. Quem compilou o app exporta `MFP_BUILD_S` com os segundos do build; o `rodada-completa.sh` faz isso sozinho.

```bash
cd codigo/e2e-mobile
sh scripts/rodar.sh and 01-identidade-e-familia     # Android
sh scripts/rodar.sh ios 01-identidade-e-familia     # iOS
MFP_JORNADAS=02-receitas-da-familia,03-diario-alimentar sh scripts/rodar.sh and 02-alimentacao   # só estas jornadas
node scripts/check-black-box.mjs                    # só a verificação de caixa preta
```

**Quais jornadas rodar num PR (`DEC-2020`):** `jornadas_do_pr.py` lista as do que o PR muda, com o comando que as roda e guarda o resultado para a auditoria ([auditorias de desenvolvimento](../../06-qualidade/auditorias-de-desenvolvimento/README.md), passo 1). A escolha segue os `runFlow` e `runScript` de cada fluxo e o `when: platform:`; escreva o caminho do subflow por extenso, sem variável.

**Rodada completa (`DEC-2021`):** `sh scripts/rodada-completa.sh and 02-alimentacao` (ou `ios`; sem o módulo, roda todos) traz a `main` numa worktree só dela, compila e instala o app `dev` e roda as jornadas. O responsável a dispara ao fechar cada módulo; não há agenda. Sem outro build ao mesmo tempo e com a tampa aberta. Com outro Maestro no Mac, ela só começa se os dois disserem aparelhos diferentes (`DEC-2381`). O resumo fica em `06-qualidade/auditorias-de-desenvolvimento/_local/rodada-completa-<plataforma>.md`, com cada jornada que falhou; quem a conserta está em [`ways-of-working`](../../08-governanca/ways-of-working.md) §3.

**Trava de caixa preta (CI, job `caixa-preta` de `ci-e2e.yml`):** todo PR roda `check-black-box.mjs`. Fluxo novo é jornada real (entra por `subflows/entrar-conta-de-teste.yaml`) ou vira teste nativo com dados simulados no app; fluxo na variante Mock não entra. A lista `LEGACY` do verificador é a dívida dos fluxos mock que ainda existem, arquivo por arquivo: só diminui (o PR falha se ela crescer em relação à base, ou se listar arquivo que já saiu).

O emulador e o simulador são divididos com outras threads no Mac: confira que estão livres antes de rodar.

# Fluxos antigos (variante `mock`, em remoção)

## Estrutura

```
e2e-mobile/
├── config.yaml                      # workspace = pasta do módulo (flows/<modulo>)
├── subflows/                        # entrar (persona simulada), abrir a aba Família, abrir o link de convite
└── flows/<modulo>/<id do roteiro>.yaml
```

- **Um fluxo por item** do `roteiro-de-captura.json` do módulo em `06-qualidade/auditorias-de-desenvolvimento/<modulo>/`, com o mesmo `id`.
- O `name` do fluxo cita os RFs (`"[RF-IDF-FAMILIA-002] familia-admin"`): o JUnit do Maestro liga o resultado ao RF na auditoria.
- Captura: `takeScreenshot: ${PLAT}-<id>-compact` (o Maestro 2 só grava dentro de `--test-output-dir`: `<pasta>/<data>/<nome do fluxo>/takeScreenshot/`); itens com vídeo gravam com `startRecording`/`stopRecording` no mesmo nome (`.mp4`). A auditoria importa a pasta inteira pela convenção `<plataforma>-<id>-<tamanho>[-escuro]`.
- Seletores: textos reais do app em pt-BR (os mesmos nos dois apps); campo de texto pelo placeholder (`"Como a família vai ver"`), não pelo rótulo. Feche o teclado (`hideKeyboard`) antes de `takeScreenshot`.
- Tags: o módulo e as plataformas (`and`, `ios`) do item; use `--include-tags` para filtrar.
- Textos em pt-BR: o emulador e o simulador precisam estar em português (Brasil).
- Dados sempre sintéticos: o seed dos adaptadores simulados (família de Guilherme, Marina, Pedro pendente, Ana expirada, Lia dependente). A persona sai do argumento de lançamento `mfp.persona` (`admin`, padrão, ou `nova`: conta sem termos aceitos e sem família), lido só na wiring da variante `mock` (Android: extra do intent; iOS: argumento de lançamento do target `MyFamilyPalMock`). Produção não lê esses argumentos.
- Link de convite: no Android, `openLink` com o App Link `https://dev.my-family-pal.com/invite/<token>` (no emulador o domínio não é verificado; o link é de um app por vez: os comandos antigos da auditoria o dão ao app mock com `pm set-app-links-user-selection`. Antes das jornadas, `rodar.sh` confere com `scripts/link-do-convite.sh` que ele abre só no app dev e, se não abrir, para e mostra o comando para devolvê-lo; a checagem não muda o aparelho). No iOS, o simulador abre o link universal no Safari (o domínio não é verificado), então o app Dev recebe o mesmo link pelo argumento de lançamento `mfp.link` (subfluxo `abrir-convite.yaml`).

## Instalar

```bash
brew tap mobile-dev-inc/tap && brew install mobile-dev-inc/tap/maestro   # ou: curl -fsSL "https://get.maestro.mobile.dev" | bash
maestro --version                                                        # precisa de Java 17+ (testado com 2.13.0)
export MAESTRO_CLI_NO_ANALYTICS=1                                        # sem telemetria do Maestro
```

Aparelhos em português (Brasil):

- **Chrome do emulador:** a jornada 04 abre páginas na aba do navegador dentro do app. Num emulador novo, o Chrome mostra antes a tela de primeira execução, que não é do produto. Pule-a uma vez com a flag de teste do Chrome: `adb shell 'echo "chrome --disable-fre --no-default-browser-check --no-first-run" > /data/local/tmp/chrome-command-line'` e `adb shell am set-debug-app --persistent com.android.chrome`; se aparecer o pedido de notificações do Chrome, responda "Agora não".
- **Som no Android:** a tela não mostra o som do fim do descanso. Com o volume de mídia acima de 0, rode a jornada 03/39 sozinha e, logo depois, `node scripts/som-no-aparelho.mjs <serial> <arquivo>`: ele lê o registro de áudio do Android (`dumpsys audio`), confere um som inteiro (4 s) e um interrompido ao pular, e guarda o registro no arquivo. Prova que o app tocou e parou; ouvir continua sendo de uma pessoa.
- **Tela acesa no Android:** a jornada 04/10 confere que o modo treino não deixa a tela apagar, e só vale num aparelho que a apagaria. Ela diz isso na tag `preparo-tela-que-apaga`: o `auditoria_dev.py testes` (e com ele a fila e a rodada completa) a roda sozinha, depois das outras, por dentro do `scripts/tela-que-apaga.mjs`, que põe a tela para apagar em 60 s, mesmo na tomada, e em 2,5 pixels por ponto, e devolve os ajustes no fim. A densidade fixa serve para medir os botões do painel: o `height` do Maestro é em pixels. Use um aparelho com 1080 pixels de largura ou mais: com 720, a tela ficaria com 288 pontos, abaixo dos 320 que o app pede. À mão: `MFP_JORNADAS=10-tela-acesa-no-modo-treino node scripts/tela-que-apaga.mjs <serial> -- sh scripts/rodar.sh and 04-assistente-ia`. O `rodar.sh` direto na pasta do módulo não faz o preparo, e ela falha no último passo, que espera a tela apagar fora do modo. Outra jornada que precise de um preparo usa a mesma forma: a tag `preparo-<nome>` e o `scripts/<nome>.mjs <serial> -- <comando>`.
- **Foto grande no Android:** a jornada 04/12 usa uma imagem acima de 10 MB que não fica no repositório. A tag `preparo-foto-grande` a monta antes da jornada e a apaga no fim. À mão: `MFP_JORNADAS=12-foto-grande-demais node scripts/foto-grande.mjs <serial> -- sh scripts/rodar.sh and 04-assistente-ia`.
- **Simulador iOS:** `xcrun simctl spawn <udid> defaults write -g AppleLanguages -array pt-BR en-US`, `... defaults write -g AppleLocale pt_BR` e reinicie o simulador.
- **Teclado do simulador iOS:** as jornadas rodam com o teclado físico do Mac desligado para o simulador, como num iPhone, que só tem o teclado de software. Com o teclado físico ligado (o padrão), o teclado de software some enquanto o Maestro digita e volta no toque seguinte: o diálogo sobe com ele e o toque em "Salvar", mirado na posição anterior, cai fora do botão ou no véu, que fecha o diálogo (gravação da jornada 02 em 2026-12-14; nesse dia as jornadas 02 e 03 falharam em todas as execuções assim e passaram 3 de 3 depois do ajuste). Ajuste uma vez por simulador e reinicie só ele: `sh scripts/teclado-ios.sh <udid>`, depois `xcrun simctl shutdown <udid>` e `xcrun simctl boot <udid>`. Para voltar, `sh scripts/teclado-ios.sh <udid> true`. O script muda só a chave `ConnectHardwareKeyboard` desse aparelho em `com.apple.iphonesimulator` (um `defaults write ... -dict-add` trocaria todas as preferências do aparelho). O `rodar.sh` confere isso antes de rodar no iOS e para se não estiver assim; ele não muda o aparelho. **Desde o Xcode 27.3 (2026-12-15) isso não basta:** com a preferência aplicada, o teclado some enquanto o Maestro digita (24 de 30 sondas em 2026-12-16; desligar o teclado simulado no DeviceHub, religar e trocar de simulador não mudaram isso) e volta instantes depois. Por isso há dois contornos, só no iOS: (1) `salvar-dialogo.yaml` toca no rótulo "Nome", que fica dentro do diálogo nas duas posições, antes de tocar em "Salvar", e confere que o diálogo fechou; quem chama confere o nome novo fora dele. (2) `entrar-conta-de-teste-no-safari.yaml` confere que a senha entrou inteira e que o e-mail está certo e, se não, preenche de novo o que faltou, até três vezes, com "CONTORNO DO TECLADO" no log; vale só para entrar com a conta de teste, não para passos que exercitam o app. O pré-voo do `rodar.sh` roda `scripts/sonda-teclado.yaml`, que mede o efeito logo depois de digitar, e só avisa. Não há teste nativo do iOS que toque no botão "Salvar" dos diálogos de nome: lacuna a cobrir. A preferência `AutomaticMinimizationEnabled` de dentro do simulador não resolve: o sistema a devolve ao padrão, e o teclado some com ela em 0 ou em 1. **Medido em 2026-12-28** (seis sondas em dois simuladores do Air, Device Hub fechado): o teclado sumiu nas seis. Quando o Maestro começa a digitar, o registro do sistema mostra "Hardware keyboard attached", como se um teclado físico fosse ligado; o de tela sai em cerca de 0,1 s e volta de 1,2 a 2,0 s depois, quando o app o dá por desligado. É leitura do registro, não um teste de causa. No roteiro: depois de `inputText`, antes de tocar em outro campo ou num botão perto do teclado, chame `subflows/esperar-teclado.yaml` (uns 5 s), ou feche com Enter (`fechar-teclado.yaml`) se o campo aceita. Não precisa se o passo seguinte já espera, confere o campo e tenta de novo, ou toca longe do teclado. Mesmo com a espera, o teclado pode voltar depois de a jornada rolar a tela para fechá-lo, porque rolar não tira o foco do campo: em 2026-12-27 a `02/18` tocou em "Café da manhã" e "Lanches" e acertou as teclas y e v (a porção ficou "1 xícarayv" e o alimento, sem refeição). Antes de tocar na metade de baixo da tela, use `esperar-teclado` e depois `fechar-teclado-da-folha`, e confira o que o toque marcou.
- **Login pelo Safari no iOS:** desde 2026-12-17 o subfluxo vai do e-mail para a senha tocando no campo "Senha" (antes, a tecla "Seguinte", com que a jornada do módulo 00 falhou 3 de 3 vezes nesse login). Desde 2026-12-28, `preencher-campo-no-safari` fecha o teclado antes de cada toque, toca no campo e não no rótulo, e só digita com o teclado na tela: na 01/03 de 2026-12-27 o toque foi dado com a página ainda se movendo, e a senha não entrou em nenhuma das quatro tentativas. Antes de entrar, o subfluxo conta as bolinhas da senha e a digita de novo se faltar alguma: em 2026-12-28 ela entrou cortada, e o botão habilitado não acusou. Com o teclado fechado, ele rola a página até o fim antes de tocar em "Entrar com e-mail", porque a barra do Safari cobre metade do botão e o toque caía em "Endereço". O restante deste item segue valendo: antes de tocar em "Entrar com e-mail", a jornada confere que o teclado fechou; se não fechou, toca em "OK" mais uma única vez, com a linha `CONTORNO DO TECLADO` no log. Em 2026-12-16 o "OK" foi tocado com o teclado ainda subindo, não o fechou, e o toque no botão caiu numa tecla (o log do sistema registra `Keyboard adds a string`): nenhum login foi pedido. A jornada seguinte também falhou, porque o Safari ficou aberto numa página com os mesmos textos da entrada do app. Por isso `abrir-app` fecha o Safari antes de abrir o app.
- **Jornada 03 do iOS religada (2026-12-17):** `03-convites-com-aceite-pelo-web` voltou à suíte por decisão do responsável (DEC-618), depois de três rodadas seguidas no Xcode 27.3 com o login pelo Safari do item acima. O defeito do teclado do simulador continua: em uma das três, a senha não entrou na primeira vez e o contorno a preencheu de novo. Se a segunda tentativa também não entrar, a jornada falha; é esse defeito quando a hierarquia final mostra a senha vazia e o botão "Entrar com e-mail" desabilitado. Não aumente o número de tentativas.
- **Convites no iOS (jornada 03):** o app do iOS de dev não recebe o link do convite, porque ele só chega ao app como link universal (PQ-182, DEC-370); no iPhone o link abre no Safari. Por isso `03-convites-com-aceite-pelo-web` usa o app para quem administra e para quem já entrou na família, e a segunda conta aceita os convites pelo web-app no Safari do mesmo simulador (`entrar-conta-de-teste-no-safari`, `aceitar-convite-no-safari`). Nas outras jornadas do iPhone, a segunda conta aceita pela API pública (`scripts/aceitar-convite.js`, `DEC-2383`) e o link é lido também pela API (`scripts/link-do-convite-pela-api.js`, `DEC-2386`), depois que a folha de compartilhamento abre. Só a jornada 03 toca em "Copiar" e cola o link na barra de endereço do Safari (`ler-link-copiado-no-safari`), porque dois simuladores do mesmo Mac podem dividir a área de transferência: em 2026-12-27 a 01/03 colou o link que a 02/20 tinha copiado no outro. Enquanto ela roda, ninguém copia nada nesse Mac. A jornada fecha o Safari antes de voltar ao app: com ele aberto por trás, o Maestro continua lendo a tela do Safari. O simulador precisa estar em pt-BR, porque a jornada toca nos controles do Safari pelo nome ("Endereço", "Colar", "Seguinte", "OK").
- **Cota do Lambda em dev (jornada do módulo 00 e as de Saúde):** a conta de dev aceita 5 execuções simultâneas de Lambda, e as telas de Saúde leem em paralelo uma medida por vez, por membro. Com mais de um membro visível parte das leituras é recusada e a tela mostra "Não foi possível carregar": é o ambiente, não a jornada. A jornada não espera mais nem tenta de novo por causa disso (PQ-345, DEC-376); `flows/00-compartilhado/01-navegacao-e-dados.yaml` percorre as seções antes de criar o segundo membro.
- **Emulador Android:** imagens Google Play não têm root (`setprop` e `-change-locale` não valem); mude em Configurações → Sistema → Idioma e região → Adicionar idioma → Português (Brasil) e confirme "Mudar" (uma vez por emulador). O idioma por app (`cmd locale set-app-locales`) se perde no `clearState`.
- **Telefone Android:** ponha `sh scripts/telefone-android.sh <serial>` na frente do comando (o `rodar.sh` ou a auditoria). Ele roda o Maestro sem reinstalar o driver e fecha a janela "Salvar senha" do Google; o emulador não passa por ele. Prepare o telefone uma vez: idioma português (Brasil), o driver do Maestro instalado (uma rodada comum o instala) e, na MIUI, "Abrir novas janelas em segundo plano" ligado para `dev.mobile.maestro`. Cada instalação do app pede um toque em "Instalar" na tela. Ninguém toca no telefone durante a rodada.

Apps: Android `./gradlew :app:installMockDebug` (em `codigo/apps/app-android`); iOS esquema `MyFamilyPal-Mock` (`xcodebuild -scheme MyFamilyPal-Mock -configuration Mock -destination 'id=<udid>' build` e `xcrun simctl install <udid> "<...>/My Family Pal Mock.app"`). As variantes `dev` não têm adaptadores simulados nem os argumentos `mfp.*` (ADR-0051).

Com mais de um aparelho ligado (ex.: dois simuladores), defina `MFP_ANDROID_DEVICE` e `MFP_IOS_DEVICE` (serial/UDID): a auditoria passa `--device` ao Maestro.

## Rodar

Pela auditoria (recomendado; grava o JUnit em `_local/`, as capturas e os vídeos na pasta de imagens (`DEC-602`) e registra no manifesto):

```bash
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes 01 --executar --componentes app-android,app-ios
```

Direto, com um emulador Android ligado e o app `mockDebug` instalado:

```bash
cd codigo/e2e-mobile
maestro --platform android test flows/identidade-e-familia --config config.yaml \
  -e APP_ID=com.myfamilypal.app.mock -e PLAT=and --include-tags=and \
  --format JUNIT --output /tmp/maestro-and.xml --test-output-dir /tmp/maestro-and
```

iOS: o mesmo com `--platform ios -e PLAT=ios`, um simulador ligado e o app `Dev` instalado (`xcrun simctl install booted <MyFamilyPal.app>`).
