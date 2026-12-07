<!-- id: GH-PR-TEMPLATE-INFRA · status: proposto · deriva_de: ADR-0036, ADR-0001, ADR-0002, ADR-0008, ADR-0009, 07-devops/infra-como-codigo · atualizado: 2026-12-07 -->

# infra (CDK) e CI

## Resumo

<!-- O que muda e por quê: pilhas, ambientes (`envs/<ambiente>.ts`), constructs, Aspects, workflows de `.github/workflows`. -->

## Origem

- RNF:
- ADR:
- Pilhas afetadas (`mfp-<env>-<camada>`):

## Definition of Done

**Síntese e verificação**
- [ ] Testes de asserção e snapshot verdes; `cdk synth` de `dev`, `prod` e do ambiente fictício `test`; `ci-infra` verde
- [ ] `cdk-nag` sem violação não justificada (supressão com motivo no código)
- [ ] `cdk diff` contra `dev` e `prod` revisado (comentário da CI); recursos com estado não substituídos sem intenção explícita

**Regras da plataforma**
- [ ] Ambiente é parâmetro: nada específico de ambiente fora de `envs/` (RNF-MANUT-002, RNF-ESCAL-007)
- [ ] Região `us-east-1` (ADR-0002); nenhum recurso fora da região permitida pela SCP
- [ ] Sem recurso de custo fixo fora da lista aceita (RNF-CUSTOS-002/010); tags obrigatórias (RNF-CUSTOS-005); Budgets e alertas mantidos (`dev` US$ 20, `prod` US$ 50 — RNF-CUSTOS-003/009)
- [ ] Menor privilégio em IAM; criptografia em repouso; nada público por padrão (RNF-SEG-002/006)
- [ ] Retenção de logs conforme RNF-CUSTOS-007

**Workflows (se tocou `.github/workflows`)**
- [ ] Ações de terceiros fixadas por SHA; `permissions:` mínimas; OIDC só onde necessário (ADR-0009)
- [ ] Estrutura de ADR-0036 mantida (`ci-<componente>`, `deploy-*`, reutilizáveis `_*`); `resultado` de cada workflow continua reportando
- [ ] `.github/workflows/README.md` atualizado

**Documentação e segurança**
- [ ] `07-devops/*` e `codigo/infra/README.md` atualizados, com front matter e `atualizado`
- [ ] Nenhum segredo (valores de segredo, chaves, e-mails da allowlist de `dev`) no repositório

## Evidências

<!-- Normalmente a própria CI basta (synth, nag, diff). Anexe só o que rodou fora dela. -->

- [ ] Para deploy manual excepcional (bootstrap, app `org`): comando, conta, região e resultado, sem IDs sensíveis nem segredos

## Como testar

<!-- Ex.: `npx cdk synth -c env=dev`, `npx cdk diff -c env=dev` (perfil SSO de plan). -->
