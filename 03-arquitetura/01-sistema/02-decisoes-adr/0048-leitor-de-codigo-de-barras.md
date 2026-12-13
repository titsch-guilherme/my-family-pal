---
id: ADR-0048
status: aprovado
deriva_de: [01-requisitos-funcionais/02-alimentacao (RF-ALI-ALIMENTO-002, -008; RF-ALI-DIARIO-004; RN-ALI-ALIMENTO-006, -008), ADR-0022, ADR-0031, ADR-0040, ADR-0046]
afeta: [app-android, app-ios, web-app, codigo/apps/app-android, codigo/apps/app-ios]
atualizado: 2026-12-12
aprovado_em: 2026-12-12   # revisão holística (02-alimentacao)
---

# ADR-0048 — Leitor de código de barras: no aparelho, sem enviar imagem, e digitação na web

## Contexto

- O leitor aparece no catálogo e no diário (`RF-ALI-ALIMENTO-002`, `RF-ALI-DIARIO-004`), com lanterna e "Digitar o código".
- A imagem da câmera pode mostrar a casa e as pessoas; só o número do código interessa.
- A Barcode Detection API da web não é padrão no Safari nem no Firefox (no Safari, só atrás de um ajuste experimental), e no Chrome o suporte é parcial ([caniuse](https://caniuse.com/mdn-api_barcodedetector)).

## Decisão

1. **Android:** ML Kit Barcode Scanning com o modelo **empacotado** no app (funciona sem Google Play Services atualizado e sem rede), formatos EAN-13, EAN-8, UPC-A e UPC-E, câmera pelo CameraX.
2. **iOS:** `DataScannerViewController` (VisionKit) quando disponível; nos aparelhos sem suporte, `AVCaptureMetadataOutput` com os mesmos formatos.
3. **Web:** **sem leitor pela câmera**; o campo "Digitar o código" faz a mesma busca. Reavaliar quando a API for padrão nos navegadores.
4. **Privacidade:** a leitura acontece no aparelho; nenhuma imagem é guardada nem enviada; só o número vai para `QRY-LookupFoodByBarcode`. Permissão de câmera pedida na primeira leitura, com a explicação antes do pedido do sistema; recusada, o leitor mostra só "Digitar o código".
5. **Lanterna:** oferecida quando o sensor de luz ou a exposição indicam pouca luz; nunca liga sozinha.
6. **Validação:** dígito verificador conferido no aparelho; UPC-A é normalizado para EAN-13 antes da busca.

## Alternativas consideradas

- **ZXing em WebAssembly na web:** funcionaria em todos os navegadores, mas pesa no bundle para um uso raro no computador.
- **ML Kit sem modelo empacotado:** app menor, mas a primeira leitura depende de download.

## Consequências

- **Positivas:** leitura rápida e offline, nada da câmera sai do aparelho.
- **Negativas:** o app Android cresce alguns MB com o modelo; a web depende da digitação.

## Perguntas em aberto

Nenhuma.
