---
id: ADR-0038
status: aprovado
deriva_de: [01-requisitos-funcionais/03-saude-e-exercicios/README.md (SAU-P-24, revisão r01 de 2026-12-09), RN-SAU-EXECUCAO-010, RNF-DISP-007, ADR-0022, ADR-0031, ADR-0032, 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, 03-arquitetura/02-por-componente/web-app]
afeta: [app-android, app-ios, web-app, codigo/apps/app-android, codigo/apps/app-ios, codigo/apps/web-app, 03-arquitetura/01-sistema/09-modulos-e-camadas]
atualizado: 2026-12-10
aprovado_em: 2026-12-10   # revisão holística (03-saude-e-exercicios)
---

# ADR-0038 — Armazenamento local nos apps: o que fica no aparelho, onde e por quanto tempo

## Contexto

- Na revisão r01 do módulo 03 (2026-12-09), o responsável aprovou a `SAU-P-24` e pediu um ADR sobre o **armazenamento local em cada app**. O motivo é a sessão de treino em andamento: ela é salva no aparelho a cada série e retomada depois que o app fecha ou fica sem rede (`RN-SAU-EXECUCAO-010`).
- Já existem decisões parciais:
  - o ADR-0022 guarda os tokens no Android Keystore e no Keychain;
  - o ADR-0031 define as bibliotecas de persistência e os módulos `core:storage` e `MFPStorage`: Room e DataStore no Android, SwiftData no iOS;
  - o `web-app` não guarda nada sensível em `localStorage` nem em `IndexedDB`, e mantém dados de saúde só em memória (`03-arquitetura/02-por-componente/web-app`).
- Faltava uma regra comum: **o que** pode ficar no aparelho, com que proteção, por quanto tempo e como sai.
- Os dados do módulo 03 são dados de saúde (`privacidade-e-conformidade`).

## Decisão

### 1. O que pode ficar no aparelho

| Classe | Exemplos | Android | iOS | web-app |
|---|---|---|---|---|
| **Credenciais** | tokens | Keystore (ADR-0022) | Keychain (ADR-0022) | memória + cookie `HttpOnly` (sem mudança) |
| **Preferências** | idioma, unidade, tema, "já pedi permissão de notificação" | DataStore | `UserDefaults` | `localStorage` (só preferências não sensíveis) |
| **Cache de leitura** | listas e detalhes recentes, para ler offline (`RNF-DISP-007`) | Room | SwiftData | memória (cache do TanStack Query) |
| **Trabalho em andamento** | sessão de treino em andamento, com o descanso restante (`RN-SAU-EXECUCAO-010`) | Room | SwiftData | memória; ver item 4 |
| **Fila de envio** | escritas feitas sem rede, com chave de idempotência | Room | SwiftData | memória, enviada ao reconectar |

Qualquer outro tipo de dado só entra no aparelho com uma mudança neste ADR.

### 2. Proteção

- **Android:** banco Room no armazenamento interno do app, protegido pelo sandbox e pela criptografia por arquivo do sistema. Os bancos com dados de saúde ficam **fora do backup automático** (`dataExtractionRules`). Não há SQLCipher nesta fase (pergunta 1).
- **iOS:** store do SwiftData em *Application Support*, com proteção de arquivo `completeUntilFirstUserAuthentication`, para que a retomada funcione depois de um reinício do aparelho, e **excluído do backup** (`isExcludedFromBackup`).
- **Web:** nada de saúde fica persistido no navegador. A regra do `web-app` continua valendo.

### 3. Ciclo de vida

- Cada registro tem dono (usuário e família). Sair da conta, sair da família ou excluir a conta **apaga** o armazenamento local do usuário, exceto as preferências do aparelho.
- O cache de leitura expira em 7 dias sem uso.
- A sessão em andamento fica até ser concluída ou descartada (`RN-SAU-EXECUCAO-010`).
- A fila de envio só é apagada depois da confirmação do serviço. Se a sessão expirar, a fila espera o próximo login do mesmo usuário e é descartada se outro usuário entrar.
- O esquema local é versionado, com migrações (Room `Migration`, SwiftData `VersionedSchema`). Se uma migração falhar, o app apaga o cache, mas **nunca** a fila de envio nem a sessão em andamento: esses dois são exportados antes, para reenvio.
- Valores ficam em SI, como no serviço (PQ-147).

### 4. web-app

- A sessão de treino em andamento vive **em memória**. Recarregar ou fechar a aba perde o que não foi enviado.
- Para reduzir a perda, o web-app envia cada série ao serviço assim que ela é registrada, como rascunho da sessão (command `log_workout_set`). A retomada lê esse rascunho do serviço.
- Assim, a regra de privacidade do web-app continua de pé, sem dados de saúde no `IndexedDB`.

### 5. Onde fica o código

- **Android:** `:core:storage`, com os bancos por domínio registrados pelo módulo `feature`.
- **iOS:** `MFPStorage`.
- **Web:** nenhum pacote novo; o web-app usa o cache do TanStack Query.

A tabela de módulos em `09-modulos-e-camadas` recebe a linha da "fila de envio".

## Alternativas consideradas

- **Persistir a sessão do web no `IndexedDB`:** dá a mesma retomada do mobile, mas contraria a regra de privacidade do web-app. Ficou de fora.
- **SQLCipher no Android e criptografia própria no iOS:** protege mais quando o aparelho está desbloqueado e comprometido, mas custa desempenho e gestão de chaves. Fica para quando a avaliação de privacidade pedir (pergunta 1).
- **Só cache em memória também no mobile:** não atende `RN-SAU-EXECUCAO-010` nem `RNF-DISP-007`.

## Consequências

- **Positivas:**
  - A retomada da sessão e o modo offline do mobile têm uma regra única.
  - O backup não leva dados de saúde para a nuvem do usuário sem decisão explícita.
- **Negativas:**
  - No web, a retomada depende do servidor, e uma série registrada sem rede se perde se a aba fechar.
  - Excluir do backup faz a pessoa perder, ao trocar de aparelho, o que não foi sincronizado. A fila de envio reduz esse risco.

## Perguntas em aberto

1. Os dados de saúde no aparelho precisam de criptografia além da do sistema (SQLCipher no Android, chave própria no iOS)? Depende da avaliação em `privacidade-e-conformidade`.
2. O cache de leitura de 7 dias serve a todos os módulos, ou cada módulo define o seu?
