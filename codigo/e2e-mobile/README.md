# e2e-mobile — testes ponta a ponta dos apps com Maestro

Fluxos [Maestro](https://docs.maestro.dev/) que percorrem os apps Android e iOS de verdade (variante `dev`, `com.myfamilypal.app.dev`, com adaptadores simulados) e geram as capturas e os vídeos da [auditoria de desenvolvimento](../../06-qualidade/auditorias-de-desenvolvimento/README.md) ([ADR-0044](../../03-arquitetura/01-sistema/02-decisoes-adr/0044-gate-de-auditoria-e-evidencias-moveis-automatizadas.md)). Rodam **só localmente** (emulador e simulador, como os instrumentados; ADR-0036).

## Estrutura

```
e2e-mobile/
├── config.yaml                      # workspace: flows/*/*
├── subflows/                        # entrar (persona simulada), abrir a aba Família…
└── flows/<modulo>/<id do roteiro>.yaml
```

- **Um fluxo por item** do `roteiro-de-captura.json` do módulo em `06-qualidade/auditorias-de-desenvolvimento/<modulo>/`, com o mesmo `id`.
- O `name` do fluxo cita os RFs (`"[RF-IDF-FAMILIA-002] familia-admin"`): o JUnit do Maestro liga o resultado ao RF na auditoria.
- Captura: `takeScreenshot: ${OUT}/${PLAT}-<id>-compact`; itens com `video` gravam com `startRecording`/`stopRecording` no mesmo nome. A auditoria importa pela convenção `<plataforma>-<id>-<tamanho>[-escuro]`.
- Tags: o módulo e as plataformas (`and`, `ios`) do item; use `--include-tags` para filtrar.
- Textos em pt-BR: o emulador e o simulador precisam estar em português (Brasil).
- Dados sempre sintéticos: o seed dos adaptadores simulados (família de Guilherme, Marina, Pedro pendente, Ana expirada, Lia dependente). A persona sai do argumento de lançamento `mfp.persona` (`admin` ou `nova`).

## Instalar

```bash
curl -fsSL "https://get.maestro.mobile.dev" | bash     # ou: brew tap mobile-dev-inc/tap && brew install maestro
maestro --version                                       # precisa de Java 17+
```

## Rodar

Pela auditoria (recomendado; grava JUnit, capturas e vídeos em `_local/` e registra no manifesto):

```bash
python3 -I 06-qualidade/auditorias-de-desenvolvimento/_ferramentas/auditoria_dev.py testes 01 --executar --componentes app-android,app-ios
```

Direto, com um emulador Android ligado e o app `devDebug` instalado:

```bash
cd codigo/e2e-mobile
maestro --platform android test flows/identidade-e-familia --config config.yaml \
  -e APP_ID=com.myfamilypal.app.dev -e PLAT=and -e OUT=/tmp/maestro-and \
  --format JUNIT --output /tmp/maestro-and.xml
```

iOS: o mesmo com `--platform ios -e PLAT=ios`, um simulador ligado e o app `Dev` instalado (`xcrun simctl install booted <MyFamilyPal.app>`).
