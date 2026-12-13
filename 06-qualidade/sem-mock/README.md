---
id: QUA-SEM-MOCK
status: proposto
deriva_de: [ADR-0067]
afeta: [codigo/infra/scripts/verificar-sem-mock.ts, .github/workflows]
atualizado: 2026-12-13
---

# Nenhum mock na AWS

Relatórios da garantia de que nenhum código simulado sai da máquina ([ADR-0067](../../03-arquitetura/01-sistema/02-decisoes-adr/0067-nenhum-codigo-simulado-em-artefatos-de-dev-e-prod.md)).

| Arquivo | O que é |
|---|---|
| [`levantamento-2026-12-13.html`](levantamento-2026-12-13.html) | Levantamento por artefato publicado (Lambdas, bundles web, APK/AAB, app iOS, configs), o que mudou, o resultado de `verificar-sem-mock` nos builds locais e as decisões a confirmar. HTML standalone, abre no celular |

A checagem em si roda na CI (`deploy-dev`, `_cdk-deploy`, `android-release`) e no synth; para rodar à mão: `node codigo/infra/scripts/verificar-sem-mock.ts [--env dev|prod] <artefato>`.
