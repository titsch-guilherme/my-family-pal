---
id: CAP-IA-RECEITA
status: rascunho
deriva_de: [01-requisitos-funcionais/04-assistente-ia, 01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas, 98-prompt/2026-12-13-008-modulo-04-assistente.md]
afeta: [api-agente, app-android, app-ios, web-app, servico-alimentacao]
atualizado: 2026-12-13
---

# receita-por-foto-ou-texto

## Resumo

O assistente **cria uma receita a partir de um texto colado ou da foto de uma receita escrita** (página de livro, caderno, embalagem). Ele lê o nome, as porções, os ingredientes e o modo de preparo, liga cada ingrediente a um alimento do catálogo e mostra um **cartão de proposta**. A pessoa revisa e salva. No módulo 02, criar receita é sempre manual, ingrediente por ingrediente; importar ficou no backlog (`BL-ALI-RECEITA-01`) e volta aqui, como proposta (`IA-P-16`).

| Parte | Quem garante |
|---|---|
| Macros da receita | O `servico-alimentacao`, pela soma dos ingredientes do catálogo (`RN-ALI-RECEITA-004`). O modelo nunca informa valor nutricional |
| Nada salvo antes do toque; campos válidos; foto descartada depois de lida | O sistema (ADR-0054, ADR-0055) |
| Ler o texto ou a foto, ligar ingrediente a alimento, marcar o que não achou, ignorar instruções escondidas no conteúdo | O modelo: provado na avaliação do assistente (conjuntos `propostas` e `injecao`) |

## Requisitos

| ID | Título | Origem | Status |
|---|---|---|---|
| RF-IA-RECEITA-001 | Criar uma receita a partir de foto ou de texto | `BL-ALI-RECEITA-01`; [sugestão IA-P-16] | rascunho |

Documentos: [histórias](historias-de-usuario/README.md) · [regras](regras-de-negocio/README.md) · [fluxos](fluxos/README.md) · [uso via assistente](uso-via-assistente/README.md).

## Relações

- Receita, campos e macros: `01-requisitos-funcionais/02-alimentacao/capacidades/catalogo-de-receitas` (`RN-ALI-RECEITA-001` a `-004`).
- Ação de dispositivo para escolher a foto: `RF-IA-CONVERSA-010`.
- Conteúdo não é instrução: `RF-IA-LIMITES-009`.
- Arquitetura: ADR-0055 (fotos enviadas ao assistente), ADR-0054 (propostas), ADR-0024 (o modelo precisa ler imagem).
- Privacidade: `RNF-AGENTE-PRIV-003`.
