---
id: COMP-WEB-APP-DOCS-RUNBOOK
status: rascunho
deriva_de: [04-componentes/web-app, 03-arquitetura/02-por-componente/web-app]
afeta: [web-app]
atualizado: 2026-12-07
---

# runbook — web-app

Comandos a partir de `codigo/`, com Node 26.14.0 (`.nvmrc`) e pnpm 12.26.0. Arquitetura: `03-arquitetura/02-por-componente/web-app`.

## Rodar local

```sh
pnpm install
pnpm --filter @mfp/web-app-shell dev                    # shell em http://localhost:3000/app/
pnpm --filter @mfp/web-app-family dev                   # um remote (manifest em http://localhost:3102/app/remotes/family/mf-manifest.json)
pnpm --filter "./apps/web-app/modules/*" --parallel dev # todos os remotes
```

| Remote | Porta | Standalone |
|---|---|---|
| account | 3101 | http://localhost:3101/app/account |
| family | 3102 | http://localhost:3102/app/family |
| home | 3103 | http://localhost:3103/app/home |
| foods | 3104 | http://localhost:3104/app/foods |
| recipes | 3105 | http://localhost:3105/app/recipes |
| menu | 3106 | http://localhost:3106/app/menu |
| workouts | 3107 | http://localhost:3107/app/workouts |
| goals | 3108 | http://localhost:3108/app/goals |
| assistant | 3109 | http://localhost:3109/app/assistant |

- O `config.json` de dev é `codigo/apps/web-app/shell/public/config.json` (servido em `/app/config.json` pelo shell e pelos remotes): sessão falsa (`auth.mode = "dev"`), adaptadores fake (`dev.fakeAdapters`) e telemetria no console.
- Para apontar um remote para outro lugar (ex.: o de `dev.my-family-pal.com`), edite só a URL dele em `remotes`.
- Remotes que não estiverem rodando aparecem como "indisponível" — o resto funciona.
- Checagem rápida: `curl -s http://localhost:3102/app/remotes/family/mf-manifest.json | head`.

## Build

```sh
pnpm --filter "./apps/web-app/**" build   # shell → shell/dist; remotes → modules/<id>/dist
pnpm -r typecheck && pnpm -r test
pnpm --filter @mfp/web-app-shell lint     # regras de dependência entre módulos/camadas
```

Saídas: `shell/dist/{index.html, assets/*}` (publicPath `/app/`); `modules/<id>/dist/{remoteEntry.js, mf-manifest.json, mf-stats.json, assets/*}` (publicPath `/app/remotes/<id>/`). Arquivos `.map` são *hidden* — não publicar no bucket. O `config.json` de produção **não** está no build: é gerado pelo IaC por ambiente.

## Deploy

Pipeline por peça (shell ou um remote), build único promovido de dev para prod (ADR-0004).

### Um remote (ex.: `family`)

1. `pnpm --filter @mfp/web-app-family build` (testes e `lint` verdes antes).
2. Upload de `modules/family/dist/assets/` para `s3://<bucket-web-app>/app/remotes/family/assets/` com `Cache-Control: public, max-age=31536000, immutable`. **Não** apagar assets antigos (manter ≥ 24 h).
3. Upload de `remoteEntry.js` e `mf-manifest.json` para `s3://<bucket-web-app>/app/remotes/family/` com `Cache-Control: no-cache` — **por último**.
4. Invalidar no CloudFront só `/app/remotes/family/remoteEntry.js` e `/app/remotes/family/mf-manifest.json`.
5. Verificar: `curl -sI https://dev.my-family-pal.com/app/remotes/family/mf-manifest.json` (200, `application/json`, `no-cache`) e abrir `/app/family`.

### Shell

Mesmo padrão: `assets/` primeiro (imutável), `index.html` por último (`no-cache`), invalidar `/app/index.html`. Mudança de contrato/compartilhados segue a tabela de versionamento da arquitetura (seção 7).

### config.json

Gerado e publicado pelo IaC (`/app/config.json`, `no-cache`). Alterar a URL de um remote ou flags iniciais não exige build.

## Rollback

- Remote: republicar `remoteEntry.js` + `mf-manifest.json` da versão anterior (os assets dela ainda estão no bucket) e invalidar os dois arquivos.
- Shell: republicar o `index.html` anterior e invalidar.
- Desligar um módulo: remover `remotes.<id>` do `config.json` (a área mostra "indisponível").

## Alarmes

| Alarme | Condição | Severidade | Ação |
|---|---|---|---|
| Falha de carga de remote (erros RUM `RemoteLoadError` com `moduleId` e `reason` = `load`/`timeout`/`contract`) | > 1% das sessões em 15 min para um mesmo `moduleId` | alta | Verificar manifest/remoteEntry publicados e cache; rollback do remote |
| Erros de JS (RUM) | acima da linha de base | média | Ver `moduleId`/rota no RUM; rollback da peça afetada |
| Synthetics `/app/` e um manifest por remote | falha em 2 execuções | alta | Ver CloudFront/S3; troubleshooting abaixo |

(Alarmes a criar com o RUM/Synthetics — ADR-0012.)

## Ambiente local e evidências de teste

- Para mudanças que atravessam serviços, rode o ambiente local completo ([`codigo/ambiente-local`](../../../../codigo/ambiente-local/README.md), ADR-0035) em vez de depender do `dev`; anexe screenshots ao PR quando a tela mudar (ADR-0036).

## Troubleshooting

| Sintoma | Causa provável | Diagnóstico | Correção |
|---|---|---|---|
| "<Módulo> indisponível" para todos | `mf-manifest.json` 404/HTML (fallback de SPA aplicado ao manifest) ou URL errada no `config.json` | `curl -i <url do manifest>`: deve ser JSON | Corrigir a CloudFront Function (não reescrever `/app/remotes/*`) ou o `config.json` |
| Remote carrega versão antiga | manifest/remoteEntry com cache longo | `curl -sI` e ver `Cache-Control`/`Age` | Republicar com `no-cache` e invalidar |
| `ChunkLoadError` após deploy | assets antigos apagados com abas abertas | erros no RUM logo após deploy | Restaurar assets da versão anterior; não apagar antes de 24 h |
| Tela em branco com erro "Invalid hook call" / contexto ausente | compartilhado duplicado (React/Router/@mfp/* fora do singleton) | console: aviso de versão de shared do MF | Alinhar versões; conferir `SHARED_SINGLETONS` em `tooling/web-app.mjs` |
| "Não foi possível iniciar o My Family Pal" | `config.json` ausente ou inválido | console: `ConfigError` com a lista de problemas | Corrigir o `config.json` do ambiente |
| Local: remote não carrega no shell | dev server do remote parado ou porta ocupada | `curl` no manifest local | Subir o remote; liberar a porta |

## Contatos e escalonamento

Dono a definir (ver `04-componentes/web-app/README.md`).
