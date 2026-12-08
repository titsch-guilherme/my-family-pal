<!-- CODEGRAPH_START -->
## CodeGraph

In repositories indexed by CodeGraph (a `.codegraph/` directory exists at the repo root), reach for it BEFORE grep/find or reading files when you need to understand or locate code:

- **MCP tool** (when available): `codegraph_explore` answers most code questions in one call — the relevant symbols' verbatim source plus the call paths between them, including dynamic-dispatch hops grep can't follow. Name a file or symbol in the query to read its current line-numbered source. If it's listed but deferred, load it by name via tool search.
- **Shell** (always works): `codegraph explore "<symbol names or question>"` prints the same output.

If there is no `.codegraph/` directory, skip CodeGraph entirely — indexing is the user's decision.
<!-- CODEGRAPH_END -->

## GoDaddy (domínio e DNS)

O registro de `my-family-pal.com` está no GoDaddy e é gerido com o CLI `gddy` (skill `gddy:gddy`, plugin declarado em `.claude/settings.json`). Antes de qualquer operação de domínio ou DNS, leia `07-devops/dominio-e-dns/README.md`. Regras essenciais: `--dry-run` antes de escrever; confirmação explícita do responsável antes de compra, troca de servidores de nome, exclusão ou ação irreversível; registros DNS de ambiente pertencem ao CDK (Route 53), não se edita à mão; nenhum token (`GDDY_PAT`) no repositório.
