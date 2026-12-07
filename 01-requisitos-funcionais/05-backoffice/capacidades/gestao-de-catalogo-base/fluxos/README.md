---
id: FL-BKO-CATBASE
status: rascunho
deriva_de: [01-requisitos-funcionais/05-backoffice/capacidades/gestao-de-catalogo-base]
afeta: [web-admin-app]
atualizado: 2026-12-07
---

# fluxos — gestao-de-catalogo-base

### FL-BKO-CATBASE-01 — Buscar e abrir item

- Ator principal: curador.
- Requisitos: RF-BKO-CATBASE-001, -007.

**Caminho feliz**
1. No backoffice, abre "Catálogo base".
2. Busca por nome, marca ou código; filtra por estado.
3. Abre o item e vê dados, estado e histórico.

**Alternativos**
- A1 — sem resultados: opção "Criar item" com o termo preenchido.

### FL-BKO-CATBASE-02 — Criar ou editar item

- Ator principal: curador.
- Requisitos: RF-BKO-CATBASE-002, -003, -004.

**Caminho feliz**
1. Escolhe "Novo item" (ou "Editar" em um item).
2. Preenche nome, marca, código, valores por 100 g, porção padrão e fonte.
3. Salva; o app valida (`RN-BKO-CATBASE-002`, `-003`) e grava o histórico.

**Alternativos**
- A1 — no item existente, "Desativar" pede motivo e muda o estado; "Reativar" faz o inverso.

**Erros**
- E1 — no passo 3, código duplicado: o app mostra o item existente; nada é salvo.
- E2 — validação: campos destacados.

**Pós-condições**
- Item no estado esperado; histórico atualizado; famílias passam a ver o resultado nas buscas.

### FL-BKO-CATBASE-03 — Importar em lote [sugestão BKO-P-02]

- Ator principal: curador.
- Requisitos: RF-BKO-CATBASE-005.

**Caminho feliz**
1. Baixa o modelo de CSV, preenche e envia o arquivo.
2. O app valida e mostra a prévia (novas, atualizações, duplicadas, inválidas com motivo).
3. O curador confirma; o app aplica as válidas.
4. O app mostra o relatório final com as linhas rejeitadas.

**Alternativos**
- A1 — no passo 3, cancela: nada é aplicado.

**Erros**
- E1 — no passo 1, arquivo fora do modelo: recusa com o motivo.
- E2 — no passo 3, falha parcial: o relatório indica o que foi aplicado; reenvio é seguro (a operação é idempotente por código).

### FL-BKO-CATBASE-04 — Revisar sugestão de produto [sugestão BKO-P-04]

- Ator principal: curador.
- Requisitos: RF-BKO-CATBASE-006.

**Caminho feliz**
1. Abre a fila "Sugestões de produtos".
2. Seleciona uma sugestão e confere dados contra a fonte.
3. Corrige o que precisar e escolhe "Aprovar"; o item é criado no catálogo base.

**Alternativos**
- A1 — "Rejeitar" com motivo, ou "Duplicata de..." apontando o item existente.
