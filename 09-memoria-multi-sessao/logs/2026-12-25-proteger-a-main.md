---
status: ativo
data: 2026-12-25
resumo: "Segurança do repositório: CODEOWNERS com o responsável e ruleset da main com PR, approve e exceção só para mergear PR (DEC-2000)"
pedido: 98-prompt/2026-12-25-011-proteger-a-main.md
atualizado: 2026-12-25
---
# 2026-12-25: Proteger a main com o approve do responsável

- Antes: o ruleset da `main` tinha só bloqueio de criação, exclusão, force-push e atualização, com assinatura exigida, e o responsável com exceção para tudo, inclusive push direto. Não havia CODEOWNERS nem approve exigido.
- Mudança: `.github/CODEOWNERS` e as regras da `DEC-2000` no ruleset. O ruleset é editado na página do GitHub, porque a nuvem não tem escrita nessa API, e salvar pede a confirmação de acesso do responsável.
- Limite: as threads usam a conta do responsável no GitHub. O autor não pode aprovar o próprio PR, e o merge das threads passa pela exceção dele. Ele escolheu manter o merge das threads (`DEC-791`), em vez de uma conta separada para elas.
- Conferido sem mudar: Actions com token só de leitura, sem poder aprovar PR; workflow de PR de fora só roda com aprovação; nenhuma chave de deploy; um único app instalado (Claude); `prod` com o responsável como revisor. Falta conferir os colaboradores, que pedem a confirmação de acesso.
