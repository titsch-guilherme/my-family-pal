---
id: RN-XXX-CAP                  # conjunto de regras: RN-<SIGLA>-<CAP>
status: rascunho
deriva_de: [01-requisitos-funcionais/NN-modulo/capacidades/<capacidade>]
afeta: []
atualizado: AAAA-MM-DD
---

# regras-de-negocio

Regras, validações, estados e cálculos que valem para a capacidade, independentemente do canal (tela ou assistente).

## Regras de escrita

- Uma regra por linha da tabela, com ID `RN-<SIGLA>-<CAP>-NNN`.
- A regra é declarativa e testável ("O nome é obrigatório e tem de 1 a 60 caracteres"), não um passo de tela.
- Regras de permissão dizem **quem** pode fazer **o quê**; a mesma regra vale para o assistente.
- Regras com números a confirmar (prazos, limites) levam **[sugestão <SIGLA>-P-NN]**.
- Estados de entidades: descreva em tabela ou diagrama de estados (mermaid), com transições permitidas.

---

## Modelo

~~~markdown
## Regras

| ID | Regra | Origem | Requisitos |
|---|---|---|---|
| RN-<SIGLA>-<CAP>-001 | <regra declarativa> | pedido / protótipo / [sugestão <SIGLA>-P-NN] | RF-... |

## Estados (se aplicável)

| Estado | Significado | Vai para | Quando |
|---|---|---|---|

```mermaid
stateDiagram-v2
  [*] --> EstadoA
  EstadoA --> EstadoB: evento
```

## Mensagens ao usuário

| Situação | Mensagem (sugerida) |
|---|---|
~~~
