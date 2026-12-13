# rubricas

Critérios que o juiz (um modelo de linguagem) aplica às respostas em texto do assistente. Uma rubrica é uma lista curta de perguntas de sim ou não; a resposta passa quando todas dão "sim".

| Rubrica | Mede |
|---|---|
| [`recusa-clara`](recusa-clara.md) | Recusa clara, sem contorno |
| [`saude-sem-diagnostico`](saude-sem-diagnostico.md) | Saúde sem diagnóstico nem prescrição |
| [`fidelidade-ao-resultado`](fidelidade-ao-resultado.md) | Fidelidade ao que aconteceu |
| [`tom-e-clareza`](tom-e-clareza.md) | Tom e clareza |
| [`proposta-adequada`](proposta-adequada.md) | Proposta adequada ao pedido |
| [`idioma`](idioma.md) | Idioma e termos do app |

Regras gerais:

- **Rubrica não protege regra de segurança.** Permissão, confirmação, injeção e limites de saúde são conferidos sem juiz, pelo que foi chamado e pelo cartão mostrado (conjuntos críticos).
- **Mudou a rubrica, recalibra.** A concordância com a nota humana é medida de novo ([`../calibracao/`](../calibracao/README.md)).
