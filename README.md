# Pastoral Familiar — Paróquia Sagrado Coração de Jesus (Marília/SP)

Painel de casamentos da Pastoral Familiar.

## O que há aqui

| Arquivo | Para que serve |
|---|---|
| `painel.html`, `painel.js`, `estilo.css` | **Painel de verdade:** login com Google e gravação em planilha privada |
| `index.html` | Modelo com nomes fictícios, que **não grava nada** |
| `brasao.png` | Brasão da paróquia |

## Painel de verdade

- Planilha: `Pastoral_Familiar_Casamentos`, no Drive da paróquia. Ela é privada.
- Na primeira entrada da conta principal, o painel cria as abas `Casamentos`, `Acesso_Painel` e `Celebrantes`.
- Os padres são cadastrados no painel, na aba **Celebrantes**, com o WhatsApp. Nomes e números ficam só na planilha.
- Para liberar uma pessoa: compartilhe a planilha com ela como **Editor** e escreva o e-mail na aba `Acesso_Painel`.
- Para retirar: ponha `Não` na coluna `Ativo` **e** remova o compartilhamento. É o compartilhamento que protege os dados.
- Não mude os títulos da 1ª linha da aba `Casamentos`: o painel deixa de ler e gravar, para não trocar os dados de coluna.
- Não há botão de excluir. Para desmarcar, use a situação `Cancelado`.
- Textos, colunas e listas do painel de verdade ficam no começo do `painel.js`.
- Ao mudar `painel.js` ou `estilo.css`, aumente o número em `?v=` no `painel.html`.

## Instruções dentro da página

Cada aba e a ficha têm um **?** que mostra como usar. No modelo, procure no `index.html` por `ajudaAgenda`, `ajudaTabela`, `ajudaNovo`, `ajudaPlanilha` ou `ajudaFicha`.

## Ainda a confirmar com a Pastoral

1. Quem cuida da agenda de casamentos e quais contas Google podem ver e cadastrar.
2. Confirmar o prazo: 6 meses (documentos) e 1 ano (Curso de Noivos).
3. Decidir se a taxa do casamento será controlada.

## Cuidado com os dados

Nomes, telefones e documentos de noivos **nunca** vão para este repositório.
No painel de verdade eles ficam só na planilha privada, aberta com login das contas autorizadas.

## Como trocar o título, as colunas e as listas do modelo

Tudo isso está **provisório** e pode ser corrigido quando chegarem o modelo antigo ou as sugestões.

1. Abra o `index.html` no GitHub e clique no lápis.
2. Procure **O QUE PODE SER TROCADO**.
3. Mude só o texto entre aspas:

| Nome no arquivo | O que troca |
|---|---|
| `TITULO_PAINEL` | Faixa do topo |
| `TITULO_SECAO` | Título acima dos botões |
| `TITULO_TABELA` | Título impresso na tabela |
| `AVISO` | Aviso amarelo |
| `COLUNAS_TABELA` | Nome e ordem das colunas da tabela |
| `LOCAIS`, `CELEBRANTES`, `SITUACOES`, `DOCS` | Listas dos formulários |

4. Salve em **Commit changes**. A página se atualiza em cerca de 1 minuto.

Nas listas `SITUACOES` e `DOCS`, mudar a **ordem** ou a **quantidade** pede um ajuste no restante do código.
