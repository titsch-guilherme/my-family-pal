---
id: ADR-0080
status: aprovado
deriva_de: [01-requisitos-funcionais/00-compartilhado, ADR-0027, 05-design/marca/README.md, "BL-APP-MARCA-01", "BL-APP-MARCA-02"]
afeta: [05-design/marca, 05-design/design-system/plataformas.md, app-android, app-ios, web-app, web-admin-app, landing-page]
atualizado: 2026-12-16
aprovado_em: 2026-12-16   # revisão holística (00-compartilhado)
---

# ADR-0080 — Logo sem a letra, com versão clara e escura

## Contexto

- O símbolo atual é o "F na bola rosé", escolhido em 2026-12-08. O responsável pediu o logo **sem o F**, só com a arte da marca (`BL-APP-MARCA-01`, `FB-MAR-01`), e com versões clara e escura (`BL-APP-MARCA-02`, `FB-MAR-02`).
- O ícone final ainda não está nos apps: o Android usa um provisório, e o iOS e o web não têm ícone próprio. Trocar agora não confunde ninguém numa loja.

## Decisão

1. **O símbolo passa a ser um recorte da arte da marca, sem letra.** O nome "My Family Pal" continua em texto ao lado dele onde já aparece.
2. **Recomendada: opção A, quatro blocos** (sálvia, rosé, abeto e nogueira), sem os pontos, que somem em tamanho pequeno. A opção B, disco e dois blocos, fica mais perto do ícone de hoje, mas lembra o desenho comum de "pessoa". Desenhos: [página da proposta](../../../05-design/marca/propostas/2026-12-16-sem-f/index.html).
3. **Um desenho, uma versão por tema:**

| Onde | Claro | Escuro | Uma cor |
|---|---|---|---|
| Android | Ícone adaptativo: fundo e símbolo em camadas, símbolo dentro da área segura | O mesmo ícone, porque o Android não troca o ícone colorido por tema | Camada `monochrome` para os ícones temáticos |
| iOS | Aparência padrão | Aparência escura | Aparência tingida e transparente, em tons de cinza, montadas no Icon Composer |
| Web | `favicon.svg` | O mesmo arquivo, com `prefers-color-scheme` | — |
| Dentro do app e da landing | Cores da arte | Tons claros das mesmas rampas | — |

4. Os arquivos da opção escolhida substituem os de `05-design/marca/logotipo/`, e os atuais vão para o arquivo da marca.

## Alternativas

- **Usar a arte inteira como ícone:** cinco blocos e 21 pontos não se leem a 48 px.
- **Manter o F só no ícone das lojas:** contraria o pedido e deixa duas marcas.

## Consequências

- Mudam o ícone dos três apps, o favicon, o cabeçalho da gaveta, as telas de entrada, a landing e os e-mails.
- As capturas das telas que mostram o símbolo são refeitas.
- Se a opção escolhida precisar de ajuste fino, o ajuste é feito antes de exportar os tamanhos finais.
