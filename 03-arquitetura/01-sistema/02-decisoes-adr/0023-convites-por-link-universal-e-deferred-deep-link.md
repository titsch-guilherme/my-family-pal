---
id: ADR-0023
status: proposto
deriva_de: [01-requisitos-funcionais/01-identidade-e-familia/capacidades/convites, 05-design/prototipos/1-auth-e-convite, 02-requisitos-nao-funcionais/01-sistema/seguranca]
afeta: [app-android, app-ios, web-app, landing-page, servico-identidade-familia, codigo/infra]
atualizado: 2026-12-07
---

# ADR-0023 — Convites por link universal, share nativo e deferred deep link sem terceiros

## Contexto

- O protótipo define: convite é um **link** compartilhado pelo **mecanismo nativo de share** do OS; o usuário escolhe o canal. Não há escolha de canal no app.
- Ponto em aberto do protótipo: como tratar o link quando o app não está instalado.
- O Firebase Dynamic Links foi descontinuado (2025).
- O token do convite é segredo de uso único.

## Decisão

1. Link canônico `https://my-family-pal.com/invite/{token}` (por ambiente), servido no apex.
2. **App Links verificados** (Android, `/.well-known/assetlinks.json`) e **Universal Links** (iOS, `/.well-known/apple-app-site-association`) para `/invite/*`.
3. Sem app instalado: **página de fallback estática** em `/invite/*` (parte da `landing-page`, sem scripts de terceiros, `Referrer-Policy: no-referrer`) com: loja + **Play Install Referrer** (Android, deferred determinístico), "Já instalei, abrir convite" (iOS) e **aceite pela web** em `/app/invite/{token}`.
4. Nenhuma integração de servidor com provedores de SMS/WhatsApp/e-mail para convites.

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| Branch / AppsFlyer / Adjust | Deferred deep link melhor no iOS, analytics | Custo, SDK e compartilhamento de dados com terceiro |
| Esquema customizado (`myfamilypal://`) | Simples | Não verificável (outro app pode registrar o esquema); não funciona como link web |
| Envio de convite pelo servidor (SES/SNS/WhatsApp Business) | Controle e rastreio | Contraria o fluxo do protótipo; custo e cadastro de templates/números |
| Código curto digitado no app | Funciona sem links | Fricção; pode ser complementar (pergunta em aberto do RF) |

## Consequências

- (+) Custo zero; links verificados pelo OS; aceite sempre possível pela web.
- (−) No iOS, sem app instalado, o convidado precisa tocar de novo no link (ou aceitar pela web).
- (−) Arquivos `/.well-known/` dependem das chaves de assinatura e do Team ID por ambiente; mudanças de chave exigem atualizar os arquivos.
- Componentes: comportamentos `/invite/*` e `/.well-known/*` no CloudFront (escopo de infraestrutura); página de fallback na `landing-page`; rota `/app/invite/:token` no `web-app`; tratamento de link e Install Referrer nos apps; `QRY-GetInvitePreview` pública com limite de taxa.
