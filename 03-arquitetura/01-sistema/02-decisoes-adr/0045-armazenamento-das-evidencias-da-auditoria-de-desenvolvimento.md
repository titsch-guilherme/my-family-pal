---
id: ADR-0045
status: proposto
deriva_de: [ADR-0043, ADR-0044, ADR-0036, ADR-0001, ADR-0008, ADR-0014, 06-qualidade/auditorias-de-desenvolvimento/README.md, 03-arquitetura/01-sistema/07-infraestrutura/escalabilidade-e-custos.md, 02-requisitos-nao-funcionais/01-sistema/custos]
afeta: [06-qualidade/auditorias-de-desenvolvimento, codigo/infra, 07-devops/infra-como-codigo, .github/PULL_REQUEST_TEMPLATE, 06-qualidade/validacoes]
atualizado: 2026-12-10
---

# ADR-0045 — Armazenamento de longo prazo das evidências da auditoria de desenvolvimento: S3 endereçado por conteúdo, com retenção por PR e por `main`

## Contexto

- A auditoria de desenvolvimento ([ADR-0043](0043-auditoria-de-desenvolvimento-por-rf.md)) e o portão G0 ([ADR-0044](0044-gate-de-auditoria-e-evidencias-moveis-automatizadas.md)) produzem, por rodada de um módulo, as capturas e vídeos (Roborazzi, swift-snapshot-testing, Maestro, Playwright), as imagens do protótipo e os mapas de diferença da aderência ao design e o JUnit XML. No módulo 01 foram **344 capturas e vídeos e 332 comparações**, ou seja, cerca de **1.000 arquivos por rodada** (344 mídias + 332 protótipos + 332 mapas de diferença), mais o XML.
- Tamanho estimado: a amostra do módulo 01 copiada para a pasta do projeto tem média de ~300 KB por arquivo (PNG de 30 KB a 500 KB; vídeos de 0,1 MB a 4,5 MB), o que dá **~300 MB por rodada completa de um módulo**. É estimativa: a primeira carga confirma o número.
- Hoje esses binários ficam em `<modulo>/_local/` (fora do git, ADR-0036 §7) na máquina que rodou, e o relatório é publicado como artefato do claude.ai com cópia das mídias. Uma cópia parcial também foi parar na pasta compartilhada do projeto. Não existe um **registro durável**: a evidência de um PR some quando a máquina ou o container é limpo, e não há como reabrir o relatório de um merge antigo nem comparar uma captura com a da rodada anterior (pergunta em aberto 2 do ADR-0044).
- Restrições:
  - **Custo**: a conta `mfp-dev` tem orçamento de **US$ 20/mês** (PQ-068), que também paga o ambiente `dev` e o LLM em modo `dev` (ADR-0035).
  - **Privacidade**: só dados sintéticos em evidência (ADR-0036 §7, ADR-0014), mas as telas mostram o produto antes do lançamento e o repositório é proprietário: nada público.
  - **Acesso pelo relatório**: um artefato do claude.ai roda sob uma política de conteúdo que **só carrega imagens e vídeos dos próprios arquivos do artefato** (ou `data:`/`blob:`). Imagem em URL externa (S3, CloudFront, GitHub) não aparece. Cada publicação aceita até 256 arquivos e 64 MiB por chamada, então o relatório completo de um módulo (~1.000 arquivos, ~300 MB) já exige várias chamadas.
  - **Infraestrutura**: só a app `dev` do CDK existe (`codigo/infra/bin/env.ts`). A conta `mfp-shared`, que o ADR-0001 reserva para "artefatos compartilhados", ainda não foi criada.
- A primeira ideia do responsável (2026-12-10) foi um bucket S3 na conta de `dev` para apoio ao desenvolvimento, guardando essas evidências, e ele pediu para ver alternativas melhores.

## Opções consideradas

Preços consultados em 2026-12-10 ([S3](https://aws.amazon.com/s3/pricing/), [Git LFS no GitHub](https://docs.github.com/en/billing/concepts/product-billing/git-lfs), [GitHub Actions](https://docs.github.com/en/billing/concepts/product-billing/github-actions)). Volume de referência no pior caso: 40 rodadas de `gate` por mês, ~300 MB cada, sem deduplicação (12 GB novos por mês).

| Opção | Custo no volume de referência | Acesso pelo relatório | Retenção | Privacidade | Veredito |
|---|---|---|---|---|---|
| **A. Como hoje**: `_local/` + artefato do claude.ai + pasta do projeto | Zero | Artefato mostra tudo; o HTML do repositório mostra "arquivo fora do repositório" | Nenhuma garantia: some com a máquina ou o container; artefato não tem política de retenção nem é do projeto | Privado | Não serve como registro; continua como vitrine |
| **B. Git LFS** no próprio repositório | 10 GiB de armazenamento e 10 GiB de banda grátis por mês; estoura no primeiro mês e cada clone ou checkout da CI baixa banda | Links do GitHub não carregam no artefato | Objeto LFS no GitHub **só sai apagando o repositório**; sem expiração | Privado | Rejeitada: contraria o ADR-0036 §7 e o ADR-0043 (binários fora do git), cresce para sempre |
| **C. Artifacts do GitHub Actions** | 500 MB inclusos (Free) e US$ 0,25/GB-mês além disso: ~US$ 9/mês com 90 dias de retenção, 10 vezes o S3 | Download em `.zip`, sem navegação | Até 90 dias; não serve para `main` | Privado | Rejeitada como arquivo. O G0 roda no Mac, fora da CI, e precisaria de um workflow só para subir |
| **D. Assets de Releases do GitHub** | Sem cobrança de armazenamento | `.zip` por módulo, sem navegação | Manual, sem expiração | Privado | Rejeitada: não é para isso (uso aceitável), polui as releases, não deduplica |
| **E. Referências (baselines) versionadas no git** | Zero | Abre do repositório | Histórico eterno; cada mudança de tela regrava as imagens | Privado | Rejeitada para os bytes. **Aproveitada** a ideia: no git fica só o manifesto de hashes das referências (ver decisão §4) |
| **F. Bucket S3 em `dev`, simples** (a primeira ideia) | ~US$ 0,28/GB-mês novo acumulado; cresce sem fim sem regra de ciclo de vida | Igual a G | Infinita, sem regra | Privado se configurado | Boa base, mas incompleta: sem deduplicação nem retenção, e amarrada ao ciclo de vida do ambiente `dev` |
| **G. S3 endereçado por conteúdo (hash), com manifesto por rodada, retenção por tag e pilha própria** | **< US$ 1,50/mês** no pior caso (ver tabela de custo) | O artefato continua com a cópia das mídias da rodada; o S3 é o registro e alimenta o artefato e o `_local/` | 90 dias para rodadas de PR; `main` permanente em Glacier Instant Retrieval | Bucket privado, criptografado, só TLS, acesso por SSO | **Escolhida** |
| **H. G + CloudFront autenticado** (Cognito ou cookies assinados) para navegar o relatório direto do S3 | +Lambda@Edge, +domínio; custo baixo, complexidade alta | Navegação sem baixar | Igual a G | Depende da autenticação no edge | Adiada: o artefato já resolve a visualização; retomar se alguém fora do desenvolvimento precisar navegar |

## Decisão

**Opção G**: a ideia do bucket S3 se mantém, com quatro mudanças: endereçamento por conteúdo, manifesto por rodada, retenção por tag e uma pilha própria que sobrevive ao ambiente `dev`.

### 1. Onde

- **Bucket `mfp-dev-evidencias-<id da conta>`** em `us-east-1`, numa pilha própria **`mfp-dev-evidencias`** da app `dev` do CDK, separada das pilhas do ambiente, com `RemovalPolicy.RETAIN` e proteção contra exclusão. Recriar ou destruir o ambiente `dev` não toca nas evidências.
- **Por que `dev` e não `mfp-shared`**: o ADR-0001 põe "artefatos compartilhados" na `mfp-shared`, que é o lugar natural, mas essa conta ainda não existe. Criar uma conta só para isso custa mais trabalho do que o dado vale agora. Quando a `mfp-shared` for criada, o bucket muda de conta com um `aws s3 sync` e a troca do nome na configuração: os manifestos guardam só chaves relativas, nunca a conta ou a URL.
- Tags obrigatórias de custo (`component=platform`, `env=dev`, `purpose=evidencias-auditoria`) para o custo aparecer separado no Cost Explorer e no dashboard de custos.

### 2. Layout: objetos por hash e manifesto por rodada

```
s3://mfp-dev-evidencias-<conta>/
├── cas/sha256/<2 primeiros>/<hash>.<ext>          bytes, imutáveis (png, webp, mp4, webm, xml)
└── execucoes/<modulo>/<AAAA-MM-DD>-<sha curto>-<gate|auditar>/
    ├── manifesto.json      nome lógico → hash, tamanho, tipo; capturas.json e aderência da rodada; máquina, commit, branch, PR
    ├── relatorio.html      o relatório gerado, apontando para midia/ e design/ relativos
    └── relatorio.json
```

- **Deduplicação por SHA-256**: um arquivo igual a um que já está no bucket não sobe de novo. Testes de captura nativos (Roborazzi, swift-snapshot-testing) são determinísticos e os protótipos mudam pouco, então a maior parte de uma rodada repetida já existe. O upload só cria `cas/` novos e o manifesto.
- Objetos em `cas/` nunca são sobrescritos, então o bucket **não precisa de versionamento**.

### 3. Retenção por tag, com regras de ciclo de vida

| Tag `retencao` | Quando | Regra de ciclo de vida |
|---|---|---|
| `pr` | Toda rodada de `gate`/`auditar` fora da `main` | Expira **90 dias** depois da criação do objeto |
| `main` | Rodada do commit que entrou na `main` (promovida no merge) e referências de regressão | Vai para **Glacier Instant Retrieval após 90 dias**; sem expiração. Revisão da retenção em 1 ano (pergunta em aberto) |

- Reuso de um objeto `pr` com mais de 30 dias por uma rodada nova: a ferramenta **regrava o objeto** (`CopyObject` sobre ele mesmo), o que reinicia a contagem e evita expirar algo que um manifesto recente usa.
- **Promoção**: depois do merge, `promover` reetiqueta como `main` os objetos e o manifesto da última rodada do SHA que entrou. O manifesto de PR expira com os objetos.
- Também: abortar uploads multipart incompletos após 7 dias.

### 4. Integração com a ferramenta (`auditoria_dev.py`)

| Comando | O que faz |
|---|---|
| `arquivar <modulo> [--execucao <id>]` | Sobe para `cas/` o que falta, grava o manifesto e o relatório da rodada e imprime o ID da execução. O `gate` sem bloqueio chama `arquivar` por padrão (`--sem-arquivo` para desligar offline) |
| `recuperar <modulo> <execucao>` | Baixa a rodada para `_local/` (mídias, design, XML), para abrir o relatório localmente ou republicar o artefato |
| `promover <modulo> --sha <commit>` | Marca a rodada daquele commit como `main` (passo da CI no merge ou manual) |
| `referencias <modulo> --de <execucao>` | Grava `referencias.json` **no git** (nome lógico → hash) a partir de uma rodada aprovada; responde à pergunta 2 do ADR-0044: o PR mostra no diff quais referências mudaram, e a comparação de regressão baixa os bytes do S3 por hash |

- Configuração sem segredo em `06-qualidade/auditorias-de-desenvolvimento/_ferramentas/arquivo.json` (bucket, região, perfil). Credenciais pelo SSO (`aws sso login --profile mfp-dev`, permission set `Developer`) na máquina, e pela role OIDC do GitHub na CI. Nenhuma chave no repositório.
- A ferramenta continua só com a biblioteca padrão: o upload usa o AWS CLI (`aws s3api`), que já é pré-requisito do `codigo/infra`.

### 5. Acesso e visualização

- **O artefato do claude.ai continua sendo a vitrine**: ele só mostra mídia que carrega consigo, então o `--publicar` segue copiando as mídias da rodada para o artefato. O S3 é o **registro**: de onde o artefato e o `_local/` são reconstruídos a qualquer tempo.
- O PR, na seção "Evidências", passa a trazer **o ID da execução arquivada** (`execucoes/<modulo>/<id>`) além do link do relatório publicado. As linhas de execução dos registros de validação apontam para o mesmo ID.
- A pasta compartilhada do projeto deixa de receber as mídias da auditoria. Continua para itens avulsos mostrados na conversa.
- Sem acesso anônimo nem URL pública. Link pré-assinado (expira em horas, com credencial SSO) só para mostrar um arquivo pontual a alguém.

### 6. Segurança e privacidade

- Block Public Access ligado, `BucketOwnerEnforced` (sem ACL), criptografia **SSE-S3** (sem custo de chave KMS) e política do bucket que nega requisição sem TLS. Assertion no teste do CDK: bucket nunca público.
- Escrita: permission set `Developer` de `dev` e a role OIDC da CI. Ninguém além disso lê.
- O `arquivar` recusa rodada cujo manifesto traz `dados` diferente de adaptadores simulados ou seed do ambiente local (ADR-0035), e remove metadados EXIF/XMP das imagens antes do hash.
- Se algum dia uma captura com dado pessoal for arquivada por engano, ela sai com a exclusão do objeto `cas/` e dos manifestos que o citam (`arquivar --remover <hash>`); sem versionamento, a exclusão é definitiva.

### 7. Custo estimado (`us-east-1`, 2026-12)

| Item | Pior caso (sem deduplicação) | Esperado (~50% de reuso) |
|---|---|---|
| Rodadas de PR: 12 GB/mês com 90 dias → ~36 GB em S3 Standard (US$ 0,023/GB-mês) | US$ 0,83 | US$ 0,41 |
| `main`: ~20 merges/mês × ~90 MB novos → ~1,8 GB/mês, Glacier IR após 90 dias (US$ 0,004/GB-mês); no fim do 1º ano ~22 GB | US$ 0,15 | US$ 0,10 |
| PUT (US$ 0,005/mil): ~40 mil por mês | US$ 0,20 | US$ 0,10 |
| GET e transferência para a internet (100 GB/mês grátis na conta) | ~US$ 0 | ~US$ 0 |
| **Total** | **~US$ 1,20/mês (6% do orçamento de `dev`)** | **~US$ 0,60/mês** |

- Alarme de custo: o Budget de `dev` já alerta em 50/80/100%. Somar uma métrica do tamanho do bucket (`BucketSizeBytes`, grátis) no dashboard de custos, com alarme acima de 60 GB.

## Consequências

- Toda evidência de PR fica recuperável por 90 dias e toda evidência da `main` para sempre, a partir de um ID que o PR e o registro de validação citam.
- O G0 ganha uma etapa de rede (upload). Com deduplicação, uma rodada repetida sobe só o que mudou. Sem rede, `--sem-arquivo` deixa abrir o PR com a ressalva no template, e o arquivamento acontece depois.
- A comparação de regressão visual (pergunta 2 do ADR-0044) fica possível sem binário no git: `referencias.json` no repositório, bytes no S3.
- Nova pilha CDK (`mfp-dev-evidencias`) e um passo de CI no merge (`promover`). A role OIDC de `dev` ganha permissão só nesse bucket.
- Quando a `mfp-shared` existir, um ADR curto ou uma "Evolução decidida" registra a mudança de conta.
- O artefato do claude.ai continua carregando cópias. Se o limite de publicação (256 arquivos e 64 MiB por chamada) incomodar, o `--publicar` pode gerar miniaturas WebP para a galeria e manter os originais só no S3.

## Perguntas em aberto

1. Conta do bucket: começar em `mfp-dev` (proposta) ou criar a `mfp-shared` agora e já nascer lá? (PQ-270)
2. Retenção da `main`: permanente com revisão em 1 ano (proposta), ou só a rodada de cada release (tag de versão) depois de 1 ano? (PQ-271)
3. Retenção das rodadas de PR: 90 dias (proposta) ou 30 dias? (PQ-272)
4. Publicar no artefato miniaturas WebP em vez dos originais para caber em menos chamadas? (PQ-273)
