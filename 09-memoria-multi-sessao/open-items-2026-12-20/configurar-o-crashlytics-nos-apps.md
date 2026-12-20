---
status: ativo
atualizado: 2026-12-20
---

# Configurar o Crashlytics nos apps (OBS-01)

Item novo, fora dos 69 da rodada de feedbacks. Nasceu da rodada própria da observabilidade (2026-12-20, 19:36 UTC), em que o Guilherme mudou a decisão O13: em vez de adiar os adaptadores Firebase, **fazer o setup do Crashlytics no Android e no iOS**, porque já existem projetos Firebase de dev e de prod. Registro em `08-governanca/backlog/revisoes/2026-12-20-observabilidade-o1-o16/` e na ata `08-governanca/atas-e-decisoes/2026-12-13-implementacao-observabilidade.md` (O13).

Thread dona: nenhuma ainda (o coordenador abre quando a rodada retomar).

## Escopo

- Registrar os apps Android e iOS nos projetos Firebase de **dev** e de **prod** (um app por variante e ambiente) e ligar o Crashlytics nos dois apps. No Android, a variante `mock` fica sem Firebase.
- O adaptador entra atrás das portas que já existem: Android `core/telemetry` e iOS `MFPTelemetry`, passando pelo `SanitizingTelemetry` (O12, redação na origem, ADR-0012 e ADR-0014). Nenhum dado pessoal em chave, log ou mensagem de erro.
- O identificador é o UUID aleatório de instalação (O14), nunca o e-mail, o id do Cognito ou o pseudônimo HMAC. Anexar o último `trace_id` das respostas guardado pelo O12, para ligar a falha ao log do serviço.
- Upload dos símbolos: mapping do R8 no Android e dSYM no iOS. No iOS de dev, o Personal Team continua (P03), então conferir se o upload funciona sem a conta paga.
- Arquivos de configuração (`google-services.json`, `GoogleService-Info.plist`) fora do repositório público, como os outros segredos (`.env` e `MFP_DOTENV`).
- Fora do escopo: Firebase Performance (segue adiado) e Analytics. O resto da PQ-088 segue aberto.

## Pronto quando

- Uma falha forçada em dev aparece no console do Crashlytics de dev, com os símbolos resolvidos, no Android e no iOS.
- Os testes da porta de telemetria provam a redação e o identificador de instalação.
- PRs de até ~1.500 linhas (DEC-732), com portão; prod só com o sim do Guilherme.
