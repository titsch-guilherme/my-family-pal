---
id: ART-TEXTOS
status: aprovado
titulo: Catálogo de textos dos apps
modulos: [todos]
requisitos: [RF-IDF-*]
rnf: [RNF-I18N-001, RNF-I18N-002]
deriva_de: [10-revisoes-de-requisitos/03-saude-e-exercicios/revisoes/2026-12-09-r01/decisoes.json]
afeta: [app-android, app-ios, web-app, web-admin-app]
atualizado: 2026-12-19
aprovado_em: 2026-12-19   # revisão holística (02-alimentacao)
---

# Catálogo de textos dos apps

Uma fonte para todos os textos visíveis ao usuário nos apps frontend (Android, iOS e web-app) e para as suas traduções: **en-US** (idioma primário) e **pt-BR**. Os recursos de cada plataforma são gerados a partir de [`catalogo-de-textos.json`](catalogo-de-textos.json) e não se editam à mão. Pedido na revisão r01 do módulo 03 (`SAU-P-17`): "padronizar todas as strings usadas nas apps frontend derivando desse catálogo único, também centralizando a tradução".

Hoje o catálogo cobre o que já está implementado: identidade e família (módulo 01), o shell e a navegação de cada app e as telas esqueleto dos módulos ainda não implementados. A landing page ainda tem os textos no próprio código (próximos passos, abaixo).

## Formato

```jsonc
"textos": {
  "family.metaAdult": {
    "en-US": "Google account · {role}",
    "pt-BR": "Conta Google · {role}",
    "parametros": ["role"],
    "destinos": ["android:family", "ios:family", "web:family"]
  },
  "adult.leaveItems": {                       // lista: itens de um diálogo
    "en-US": ["You lose access…", "…"],
    "pt-BR": ["Você perde o acesso…", "…"],
    "destinos": ["android:family", "ios:family", "web:family"]
  }
}
```

| Campo | O que é |
|---|---|
| id (chave do objeto) | `<grupo>.<nome>` em camelCase, em inglês. O grupo (primeiro segmento) está descrito em `grupos`, com as capacidades e telas de onde vem |
| `en-US`, `pt-BR` | O texto em cada idioma. Texto ou lista de textos do mesmo tamanho nos dois |
| `parametros` | `{nome}` no texto, na ordem da chamada. `nome:number` só muda o tipo no web-app |
| `destinos` | `<plataforma>:<módulo>` onde o texto é gerado (lista em `destinos` no topo do arquivo) |
| `chaves` | Só quando a chave no destino não é a derivada do id (ex.: `{"web:account": "start.retry"}`) |
| `nota` | Contexto para quem traduz ou revisa |

O [JSON Schema](catalogo-de-textos.schema.json) descreve o formato completo.

## O que é gerado

| Plataforma | Arquivo | Chave | Parâmetro |
|---|---|---|---|
| Android | `<módulo>/src/main/res/values/strings.xml` (en-US) e `values-pt/strings.xml` (pt-BR) | id em snake_case (`family_meta_adult`); item de lista `<base>_item<n>` | `%1$s`, `%2$s`… |
| iOS | `Strings.swift` do pacote (`enum T`; `A` em Account; `AppText` no app) | chave Android em camelCase (`familyMetaAdult`) | função `(_ role: String)` |
| web-app | `texts.generated.ts` do módulo ou do shell (`PT_BR`, `EN_US`, tipo `Texts`) | o id como caminho (`t.family.metaAdult`) | função `(role: string) =>` |

No web-app, o `texts.ts` de cada módulo só escolhe o idioma (`localized`, segue o `<html lang>`). O da família também monta os dois textos que escolhem uma variante em tempo de execução (`dependent.linkedBody` e `adult.deleteFamilyItems`).

## Como mudar um texto

1. Edite `catalogo-de-textos.json`: o texto nos **dois** idiomas, os parâmetros e os destinos. Texto novo de tela vem do protótipo aprovado em `05-design/telas/3-aprovado/`.
2. Gere e confira (da raiz do repositório):

   ```bash
   python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py gerar
   python3 -I 01-requisitos-funcionais/_artefatos/_ferramentas/catalogo_de_textos.py verificar
   ```

3. Faça commit do catálogo junto com os arquivos gerados. `verificar` falha se faltar um idioma, se os parâmetros divergirem entre idiomas, se uma chave se repetir num destino ou se algum arquivo gerado estiver diferente do catálogo.

`status` lista quantos textos cada destino tem e os textos iguais com ids diferentes.

## Divergências encontradas na migração

O catálogo nasceu dos textos que já estavam nos apps (branch de en-US e pt-BR), sem mudar o que a pessoa vê, com uma exceção:

- **Aba e título de Treinos no Android em pt-BR:** eram "Exercícios" (com en-US "Workouts"), enquanto o iOS e o web-app usam "Treinos". Passaram a "Treinos" (`nav.workouts`).

Ficaram como estão, para decisão:

- O web-app quebra alguns textos em pedaços para pôr um link ou um nome em negrito no meio (`add.dependentWarningBodyLead`, `accept.leadPrefix`, `accept.linkLeadPrefix`, `accept.legalParts`, `common.youSuffix`); Android e iOS usam a frase inteira. O ideal é uma frase só, com marcação para o trecho destacado.
- Textos com a mesma redação em mais de um id (26 grupos, ex.: `profile.deleteTitle` e `adult.deleteTitle`). Alguns são o mesmo texto em telas diferentes e podem continuar separados; outros podem virar um só (`status` lista todos).
- Itens de diálogo diferentes entre plataformas: `adult.deleteFamilyItems` e `accept.switchItems` têm mais itens no web-app do que no Android e no iOS.
- `add.adultNoteBodyCopyLink` (web, "Você copia o link…") e `add.adultNoteBody` (apps, "Você envia o link…"): o web-app copia o link, os apps abrem o compartilhamento do sistema.
- Telas esqueleto: o web-app mostra "(esqueleto)" no texto e o iOS não; os textos saem quando as telas forem implementadas.

## Próximos passos

- Landing page (`codigo/apps/landing-page`): migrar os textos de `src/modules/*/domain` para o catálogo (destinos `web:landing-*`).
- web-admin-app: os textos estão aqui nos dois idiomas (grupos `ops*`, destinos `web:admin-*`); o painel ainda mostra só pt-BR. A tela esqueleto antiga sai do código quando a primeira capacidade entrar.
- Rodar `verificar` na CI e no hook de pre-commit quando os workflows de verificação forem criados (ADR-0036).
- Módulo 03 (treinos): os textos das telas aprovadas entram no catálogo quando forem implementados; o catálogo de exercícios (ART-EXERCICIOS) guarda os nomes dos exercícios.
