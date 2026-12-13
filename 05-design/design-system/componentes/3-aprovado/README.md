# 3-aprovado

Componentes aprovados pelo responsável: **podem ser implementados** em `@mfp/ui`, `:core:designsystem` e `MFPDesignSystem`.

Os 43 componentes desta pasta estão aprovados. Lista sempre atual: `python3 -I 05-design/_ferramentas/design_status.py listar`.

Para aprovar um componente novo, que esteja em revisão:

    python3 -I 05-design/_ferramentas/design_status.py mover componente <Nome> aprovado

Qualquer mudança num componente aprovado o devolve para `2-em-revisao` (`mover componente <Nome> em-revisao`). O script avisa quais telas aprovadas dependem dele.
