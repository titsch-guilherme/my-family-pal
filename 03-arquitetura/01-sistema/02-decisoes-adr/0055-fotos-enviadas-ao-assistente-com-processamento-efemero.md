---
id: ADR-0055
status: aprovado
deriva_de: [01-requisitos-funcionais/04-assistente-ia (RF-IA-RECEITA-001; RN-IA-RECEITA-001, -002, -006), 02-requisitos-nao-funcionais/02-por-componente/api-agente (RNF-AGENTE-PRIV-003), 02-requisitos-nao-funcionais/01-sistema/privacidade-e-conformidade, ADR-0024]
afeta: [api-agente, app-android, app-ios, web-app, codigo/infra]
atualizado: 2026-12-13
aprovado_em: 2026-12-13   # revisão holística (04-assistente-ia)
---

# ADR-0055 — Fotos enviadas ao assistente: envio direto, leitura única e descarte

## Contexto

Criar receita por foto (`RF-IA-RECEITA-001`) é a primeira vez que o app recebe uma imagem do usuário. Uma foto pode trazer mais do que a receita: rostos, documentos, a localização nos metadados. O app não tem, e não precisa ter, um lugar para guardar fotos.

## Decisão (proposta)

1. **Envio direto ao armazenamento, com endereço assinado.** O cliente pede um endereço de envio ao `api-agente` (`CMD-CreateAttachmentUpload`), válido por 5 minutos, para um objeto num bucket privado do agente, sob o prefixo do usuário. O endereço fixa o tipo (JPEG, PNG ou HEIC) e o tamanho máximo (10 MB). A imagem não passa pelo `api-agente` nem pelo API Gateway.
2. **Redução no aparelho:** antes de enviar, o cliente reduz a imagem para no máximo 2.048 px no lado maior e remove os metadados (EXIF, localização).
3. **Leitura única:** o `api-agente` lê o objeto, envia ao modelo como bloco de imagem na mesma chamada do turno e **apaga o objeto** ao terminar, com sucesso ou com erro.
4. **Rede de segurança:** regra de ciclo de vida do bucket apaga qualquer objeto com mais de 24 horas. Bucket criptografado com a chave do agente, sem acesso público, sem versionamento.
5. **Nada de imagem no histórico:** a conversa guarda que houve uma foto e o texto da proposta. A miniatura mostrada na conversa fica só no aparelho.
6. **Uso restrito:** a imagem só é usada para ler a receita daquele pedido. Não é usada para avaliação, treino de modelo ou depuração (`RNF-AGENTE-PRIV-003`).
7. **O modelo precisa ler imagem:** requisito para a escolha do ADR-0024.

## Alternativas consideradas

| Alternativa | Por que não |
|---|---|
| Enviar a imagem no corpo da mensagem (base64) | Estoura limites de tamanho do caminho de entrada e passa a imagem por mais componentes |
| Guardar a foto junto da receita | Não foi pedido; cria retenção de imagens pessoais, com custo e risco de privacidade |
| OCR separado (Textract) antes do modelo | Mais um serviço e um passo; modelos atuais leem a imagem direto. Fica como alternativa se a leitura do modelo for ruim em manuscritos |

## Consequências

- Um bucket a mais no stack do agente, com regra de ciclo de vida e permissão mínima.
- Um contrato a mais (`CMD-CreateAttachmentUpload`).
- A qualidade da leitura de fotos entra na avaliação do assistente com imagens sintéticas, versionadas no repositório.

## Perguntas em aberto

- HEIC é aceito direto pelo modelo escolhido ou o cliente converte para JPEG? Decidir com o ADR-0024; a conversão no aparelho é simples nas duas plataformas.
