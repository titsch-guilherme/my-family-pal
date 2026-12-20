---
id: QUAL-RASTRO-PROTOTIPO
status: proposto
deriva_de: [ADR-0083]
afeta: [06-qualidade/rastreabilidade, codigo/apps/landing-page]
atualizado: 2026-12-20
---

# Protótipo do ADR-0083 — `pagina-nao-encontrada`

Lock e log de exemplo do [ADR-0083](../../../03-arquitetura/01-sistema/02-decisoes-adr/0083-rastreabilidade-por-hash-e-suspect-links.md), aplicados à capacidade `06-landing-page/pagina-nao-encontrada` (2 RFs, 3 RNs, 1 tela, 2 arquivos de produção com cabeçalho e 1 arquivo de teste). Nenhuma ferramenta em uso lê estes arquivos.

| Arquivo | O que é |
|---|---|
| `escopo.json` | Capacidades e pastas de código lidas. `parcial: true` = citação a ID de outra capacidade é contada e não bloqueia |
| `rastreabilidade.lock` | Gerado: um link por par "depende de", com o hash validado, quem, quando e o commit, mais a raiz de Merkle |
| `rastreabilidade.log` | Gerado: uma linha por inclusão, remoção ou revalidação, encadeada por hash |

```bash
python3.14 -I 06-qualidade/rastreabilidade/_ferramentas/rastro.py verificar
python3.14 -I -m unittest discover -s 06-qualidade/rastreabilidade/_ferramentas -p 'test_*.py'
```

Para ver um link suspeito: mude uma palavra do RN-LND-INEXISTENTE-001 e rode `verificar` (os dois arquivos de código ficam suspeitos). Desfaça, ou revalide com `revalidar --para RN-LND-INEXISTENTE-001 --por <nome> --nao-substantiva "<motivo>"`.
