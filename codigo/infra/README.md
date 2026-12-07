---
id: CODIGO-INFRA
status: proposto
deriva_de: [03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md, 03-arquitetura/01-sistema/02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md, 07-devops/infra-como-codigo]
afeta: [07-devops/ci-cd]
atualizado: 2026-12-07
---

# codigo/infra

Infraestrutura como código do My Family Pal em **AWS CDK v2 (TypeScript)** ([ADR-0008](../../03-arquitetura/01-sistema/02-decisoes-adr/0008-iac-aws-cdk-typescript.md)). Ainda sem código: esta pasta recebe a estrutura descrita abaixo quando a implementação começar.

A documentação completa (princípios, configuração por ambiente, bootstrap, ordem de deploy, nomes e tags) está em [`07-devops/infra-como-codigo`](../../07-devops/infra-como-codigo/README.md). A arquitetura que este código implementa está em [`03-arquitetura/01-sistema/07-infraestrutura`](../../03-arquitetura/01-sistema/07-infraestrutura/README.md).

## Estrutura esperada

```
codigo/infra/
├── bin/          org.ts (organização) · env.ts (um ambiente, -c env=<nome>)
├── envs/         _schema.ts · org.ts · dev.ts · prod.ts
├── lib/          org · baseline · security · shared · edge · identity · data · messaging
│                 api · services/<servico> · agent · web · observability · constructs
├── aspects/      tags obrigatórias, retenção de logs, regras cdk-nag
└── test/         asserções e snapshots por pilha
```

## Comandos (previstos)

Esta pasta ainda **não** é pacote do workspace pnpm de `codigo/` (pergunta 3 do [ADR-0034](../../03-arquitetura/01-sistema/02-decisoes-adr/0034-monorepo-js-pnpm-node-26.md)). Os comandos abaixo usam `npm`/`npx` como referência; se a IaC entrar no workspace, viram `pnpm --filter <pacote-da-infra> ...` com o lockfile único e Node 26.14.0.

| Ação | Comando |
|---|---|
| Sintetizar um ambiente | `npx cdk synth -c env=dev` |
| Ver diferenças | `npx cdk diff -c env=prod` (role de plan via SSO/OIDC) |
| Implantar (só pelo pipeline em `prod`) | `npx cdk deploy -c env=dev --all` |
| Testes | `npm test` |
| App da organização | `npx cdk deploy -a "npx ts-node bin/org.ts"` (conta `mfp-management`, aprovação manual) |

## Regras

- Ambiente é parâmetro: nada específico de ambiente fora de `envs/`.
- Nenhum segredo neste diretório; o CDK cria recursos de segredo vazios e o valor é inserido fora do código.
- Toda pilha recebe as tags obrigatórias e passa no `cdk-nag`.
- Recursos com estado ficam em pilhas separadas, com retenção e proteção contra exclusão em `prod`.
