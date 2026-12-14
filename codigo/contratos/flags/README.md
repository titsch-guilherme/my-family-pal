# flags — feature flag catalog

`flags.json` is the single catalog of feature flags (ADR-0013; `03-arquitetura/01-sistema/08-observabilidade-e-feature-toggles/feature-toggles.md` §3). The ADR names the file `flags.yaml`; it is JSON here so that the services, the IaC and the tests read it with no extra parser, like every other contract in this folder.

| Field | Meaning |
|---|---|
| `key` | `domain.feature.action` for AppConfig flags; `snake_case` for Firebase Remote Config (its keys do not accept dots or hyphens) |
| `type` | `release`, `kill-switch` or `experiment` |
| `source` | `appconfig` (backend and web; the IaC deploys the values to the environment's AppConfig profile) or `remote-config` (mobile only; set in the Firebase project of the environment) |
| `default` | Safe value when the flag cannot be read |
| `environments` | Value deployed per environment |
| `locked` | Value an environment may never change (checked by `codigo/infra`) |
| `exposeToClients` | `true`: returned by `QRY-GetFeatureFlags` to web clients |
| `owner`, `created`, `expires`, `components`, `description` | Life cycle (RNF-MANUT-009) |

In AppConfig the flag id is the key with `.` and `-` replaced by `_` (`auth_password_sign_in_enabled`), because AppConfig flag ids do not accept dots. Use `appConfigFlagId` from `@mfp/service-kit/flags`.
