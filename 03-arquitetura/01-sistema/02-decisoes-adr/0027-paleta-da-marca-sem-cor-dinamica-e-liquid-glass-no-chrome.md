---
id: ADR-0027
status: aprovado
deriva_de: [99-temp/brief-iteracao-4 (decisão 7: Android minSdk 30, iOS 26), 05-design/design-system/README, 05-design/design-system/plataformas]
afeta: [app-android, app-ios]
atualizado: 2026-12-07
aprovado_em: 2026-12-07   # revisão do responsável (iteração 07)
---

# ADR-0027 — Paleta da marca (sem cor dinâmica) e Liquid Glass só na moldura do iOS 26

## Contexto

Com `minSdk 30`, parte dos aparelhos Android não tem cor dinâmica (Material You chegou no Android 12, API 31). No iOS 26, o sistema introduz o material Liquid Glass em barras, abas, sheets e menus, aplicado automaticamente ao compilar com o SDK 26. O design system tem regras de **função** das cores (abeto = ações, sálvia = marca, rosé = acento, latão = só atenção, cereja = só erro, cor por módulo) e uma tabela de contraste validada para a paleta própria.

## Decisão

1. **Android:** usar sempre a paleta da marca. **Não** usar `dynamicLightColorScheme`/`dynamicDarkColorScheme`, nem como opção do usuário. O ícone temático (camada monocromática, Android 13+) é a única integração com a cor do sistema.
2. **iOS 26:** adotar o **Liquid Glass na moldura do sistema** (TabView, barras de navegação, toolbars, sheets, menus, alertas) sem pintar fundos próprios por cima e sem a chave de compatibilidade `UIDesignRequiresCompatibility`. O `tint`/`AccentColor` do app é a cor de ação (`action-primary-bg`, abeto desde 2026-12-07). O **conteúdo** (cartões, listas, campos, bolhas, botões de conteúdo) usa os tokens; não aplicar `.glassEffect()` em conteúdo.
3. Tema claro/escuro segue o sistema nas duas plataformas (seletor no app é pergunta em aberto em `05-design/design-system/adaptatividade.md`).

## Alternativas consideradas

| Opção | Prós | Contras |
|---|---|---|
| **Marca fixa + vidro só na moldura** (escolhida) | Identidade igual nas plataformas; regras de cor e contraste preservadas; app "parece iOS 26" | Não acompanha o papel de parede no Android |
| Cor dinâmica no Android 12+ com fallback da marca no 11 | Sensação "Pixel" | Duas aparências no Android; abeto/rosé/latão/cereja perdem o significado; contraste não verificável |
| Cor dinâmica opcional (configuração) | Escolha do usuário | Dobra a matriz de testes; mesmo problema de significado |
| Desativar Liquid Glass (modo de compatibilidade) | Visual igual ao Android | Chave temporária da Apple; app parece desatualizado; contra o mínimo iOS 26 |
| Vidro também no conteúdo | Visual "moderno" | Legibilidade e contraste instáveis sobre fotos e cores; contraria as diretrizes da Apple para conteúdo |

## Consequências

- O mapeamento `ColorScheme` ← tokens (em `05-design/design-system/plataformas.md`) é fixo e testável.
- No iOS, as capturas de tela de teste precisam incluir a moldura de vidro sobre conteúdo claro e escuro.
- Se o responsável quiser cor dinâmica no futuro, um novo ADR substitui este.
- **Nota de 2026-12-07:** a cor de ação passou de rosé para abeto (o rosé lia como alerta ou ação sem volta). A decisão deste ADR não muda; só o valor do token que o `tint` usa. Ver [`05-design/design-system/README.md`](../../../05-design/design-system/README.md#regras-de-uso).
