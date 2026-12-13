---
id: DS-COMP-SCANNERFRAME
status: aprovado
deriva_de: [05-design/design-system/README, 01-requisitos-funcionais/02-alimentacao (RF-ALI-ALIMENTO-002, RF-ALI-DIARIO-004); ADR-0048, 05-design/telas/alimentacao.md]
afeta: [app-android, app-ios, web-app]
atualizado: 2026-12-12
aprovado_em: 2026-12-12
---

# ScannerFrame

Tela do **leitor de código de barras**: imagem da câmera ao fundo, moldura com cantos, linha de leitura (parada com movimento reduzido), dica e a barra com "Lanterna" e "Digitar o código" (`RF-ALI-ALIMENTO-002`, `RF-ALI-DIARIO-004`). A câmera é do sistema (ADR-0048); o componente é a moldura e os controles. Na web não há leitor: só "Digitar o código".

Referência de funcionalidade: o leitor do Lifesum ("Scan barcode here", lanterna, digitar). Diferenças: textos do app, lanterna só oferecida (nunca liga sozinha), e nenhum anúncio de produto.

## Acessibilidade

- O texto da dica é lido ao abrir; ao ler um código, o app anuncia o produto encontrado ("Iogurte natural integral encontrado").
- "Digitar o código" é sempre a alternativa sem câmera (permissão recusada, leitor de tela, web).

## Mapeamento

| Plataforma | Implementação |
|---|---|
| Android | CameraX + ML Kit (modelo empacotado); sobreposição em Compose |
| iOS | `DataScannerViewController` com `overlayContainerView`; `AVCaptureMetadataOutput` como alternativa |
| Web | Não há (ADR-0048) |

Prévia: [`preview.html`](preview.html) (claro e escuro lado a lado). Classes na seção "Alimentação" de [`../../mfp-components.css`](../../mfp-components.css). **Rascunho**: não implementar antes de aprovado.
