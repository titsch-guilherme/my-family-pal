---
id: DEVOPS-DOMINIO-DNS
status: rascunho
deriva_de: [AGENTS.md, 03-arquitetura/01-sistema/02-decisoes-adr/0003-dominio-e-roteamento-por-path.md, 07-devops/ambientes/README.md, 07-devops/infra-como-codigo/README.md]
afeta: [07-devops/ambientes, 07-devops/infra-como-codigo, codigo/infra]
atualizado: 2026-12-07
---

# Domínio e DNS (GoDaddy CLI)

Como gerir o registro do domínio `my-family-pal.com` no **GoDaddy** (registrador) com o CLI `gddy`, e onde essa gestão termina e começa o IaC. O mapa de hosts por ambiente está em [`ambientes`](../ambientes/README.md); a zona DNS autoritativa planejada (Route 53 na conta `mfp-shared`, com delegação de `dev.`) está em [`infra-como-codigo`](../infra-como-codigo/README.md).

## 1. Quem manda em quê

| Camada | Dono | Como se altera |
|---|---|---|
| Registro do domínio (titularidade, renovação, trava de transferência, servidores de nome) | GoDaddy | `gddy domain ...` (esta página) |
| Zona DNS autoritativa (registros `A`/`CNAME`/`TXT`... dos ambientes) | Route 53 em `mfp-shared`, via CDK ([ADR-0008](../../03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md)) | PR em `codigo/infra`; **não** editar à mão |
| Registros DNS na zona do GoDaddy | GoDaddy, **só enquanto os servidores de nome do domínio apontarem para ele** | `gddy dns ...` |

Regra: depois que os servidores de nome apontam para o Route 53, a zona do GoDaddy não é mais consultada. Registros de ambiente (`dev.`, `admin.`, `auth.`...) pertencem ao CDK; usar `gddy dns` neles criaria divergência com o IaC. O `gddy dns` fica para o período anterior à delegação e para registros que o IaC não gerencia, se houver (registrar a exceção aqui).

Pergunta herdada: transferir o registro para o Route 53 Domains? Está em [PQ-075](../../08-governanca/backlog/perguntas-em-aberto.md) e nas perguntas de [`infra-como-codigo`](../infra-como-codigo/README.md); enquanto não for decidida, o GoDaddy segue como registrador.

## 2. Instalação e autenticação

| Item | Como |
|---|---|
| Instalar | `curl -fsSL https://github.com/godaddy/cli/releases/latest/download/install.sh \| bash`; conferir com `gddy --version` (verificado: 0.3.3) |
| Atualizar | `gddy update check`; só aplicar (`gddy update apply`) com permissão da pessoa responsável |
| Login interativo | OAuth no navegador, automático no primeiro comando que exige autenticação. Ações sensíveis (compra, troca de servidores de nome, exclusão de app, banco de dados) abrem uma tela de consentimento própria; `gddy auth scope --non-default` lista quais |
| Sem navegador (automação) | Personal Access Token: `gddy pat create` (abre o Developer Portal), guardar com `gddy pat add` ou na variável `GDDY_PAT` |
| Segredos | O token **nunca** entra no repositório (`AGENTS.md`, regra 10); sem `GDDY_PAT` em arquivos versionados nem em segredos de CI sem decisão registrada |

O CLI se documenta: `gddy <comando> --help`, `gddy search <palavras>`, `gddy tree` e `gddy guide <tópico>` (`dns`, `domain-settings`, `domain-purchase`, `auth`, `hosting`, `upgrades`...).

## 3. Skill para agentes de IA

O plugin `gddy@godaddy` (marketplace `godaddy/cli`) traz a skill `gddy:gddy`, que ensina o agente a usar o CLI. Ele é declarado em [`.claude/settings.json`](../../.claude/settings.json) (`extraKnownMarketplaces` e `enabledPlugins`), então o Claude Code oferece a instalação ao abrir o projeto. O `gddy` em si continua sendo instalação local de cada pessoa (seção 2).

## 4. Operações comuns

Antes de qualquer escrita, rodar com `--dry-run` e conferir o resultado real depois.

| Objetivo | Comando |
|---|---|
| Listar domínios da conta / detalhes | `gddy domain list` / `gddy domain get my-family-pal.com` |
| Ver registros DNS | `gddy dns list my-family-pal.com [--type A]` |
| Adicionar / substituir / remover registro | `gddy dns add\|set\|delete my-family-pal.com --type <T> --name <n> --data <v> [--ttl <s>] --dry-run` (`add` acrescenta; `set` e `delete` valem para **todos** os registros do tipo+nome) |
| Apontar para o Route 53 | `gddy domain nameserver set my-family-pal.com ...` com os 4 servidores de nome da zona criada pelo CDK (saída da pilha `shared`); passo 3 da "Primeira vez" em [`infra-como-codigo`](../infra-como-codigo/README.md) |
| Renovação automática | `gddy domain auto-renew set my-family-pal.com ...` (manter ligada em `prod`) |
| Trava de transferência | `gddy domain transfer-lock set my-family-pal.com ...` (manter travada, salvo transferência planejada) |
| Exportar / importar zona | `gddy guide dns` (backup da zona antes de trocar servidores de nome) |
| Endereço do backoffice em dev (`admin.dev.my-family-pal.com`) | Nada à mão: a pilha `mfp-dev-backoffice-web` associa o endereço ao Amplify, que grava os registros e a validação do certificado na zona `dev.my-family-pal.com` (Route 53, conta dev). Remover a pilha remove os registros |
| Endereço do backoffice em prod (`admin.my-family-pal.com`) | Nada à mão: a zona fica na `mfp-shared`, então a pilha `mfp-prod-backoffice-web` associa o endereço ao Amplify e grava os registros com o papel `mfp-dns-prod-writer`, como a landing faz com o domínio principal |
| Conferir propagação | `dig NS my-family-pal.com +short` e `dig dev.my-family-pal.com NS +short` |

Tipos de registro válidos: `A AAAA ALIAS CAA CNAME MX NS SOA SRV TXT`; `NS` e `SOA` do GoDaddy são somente leitura. `MX` exige `--priority`; `SRV` exige também `--port`, `--weight`, `--protocol` e `--service`; `CAA` exige `--tag`.

## 5. Dois sentidos de "ambiente"

| Termo | Significado | Onde se define |
|---|---|---|
| Ambiente do produto | `prod`, `dev` (futuros `test`, `performance-test`), `local` | [`ambientes`](../ambientes/README.md) |
| Ambiente do CLI (`gddy env`) | API do GoDaddy usada pelo CLI: `prod` (`api.godaddy.com`, padrão) ou `ote` (`api.ote-godaddy.com`, sandbox) | `gddy env list`, `gddy env set <env>` ou `--env` por comando |

Os dois não se correspondem: o `dev` do produto **também** é gerido na API `prod` do GoDaddy, porque o domínio real é um só. Para ensaiar um fluxo (por exemplo, a compra de um domínio) sem custo, usar `--env ote`.

## 6. Regras de segurança e consentimento

1. **Pedir confirmação explícita** da pessoa responsável antes de: compra ou renovação paga, aceite de termos (informar o link), troca de servidores de nome, exclusão de recurso, desligar renovação automática ou destravar transferência. Vale para agentes de IA (skill `gddy:gddy`) e para pessoas.
2. **Nunca** apagar ou sobrescrever (`set`/`delete`) registros de `prod` sem exportar a zona antes e sem `--dry-run`.
3. Mudanças em `prod` seguem o mesmo cuidado do deploy de `prod` (revisão da pessoa responsável); toda mudança de DNS ou de servidores de nome é registrada no log da iteração ou na ata correspondente.
4. A conta do GoDaddy usa autenticação em dois fatores; o acesso é do responsável pelo produto, e o e-mail de contato do registro é um alias, não pessoal (alinhar com a pergunta sobre e-mails raiz em [`infra-como-codigo`](../infra-como-codigo/README.md)).
5. Falhas de compra (403/422) distinguem falta de forma de pagamento de outros erros pelo campo `code` do erro, não só pelo status HTTP (`gddy payment-method add` abre o navegador; o CLI nunca vê dados do cartão).
6. Erros e limites de taxa: `--debug` mostra a requisição completa; retentar `POST` só com chave de idempotência.

## Perguntas em aberto

1. O domínio `my-family-pal.com` já está registrado na conta do GoDaddy do responsável? Conferir com `gddy domain get my-family-pal.com` antes de qualquer outra ação e registrar a data de expiração aqui.
2. Transferir o registro para o Route 53 Domains ou manter o GoDaddy (PQ-075)?
3. A automação (CI) precisará do `gddy`? Hoje não: o DNS vai pelo CDK; um PAT em CI exigiria decisão e ADR.
