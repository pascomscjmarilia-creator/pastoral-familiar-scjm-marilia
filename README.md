# Pastoral Familiar — Paróquia Sagrado Coração de Jesus (Marília/SP)

Este repositório guarda, por enquanto, só o **modelo** do painel de casamentos.

## O que há aqui

| Arquivo | Para que serve |
|---|---|
| `index.html` | Modelo clicável do painel: Agenda, Tabela para imprimir, Novo casamento, Ficha e colunas da planilha |
| `brasao.png` | Brasão da paróquia |

O modelo usa **nomes fictícios** e **não grava nada**: ao recarregar a página, tudo volta ao começo.
Para ver, abra o `index.html` no navegador.

## Instruções dentro da página

Cada aba e a ficha têm um **?** que mostra como usar. Para corrigir um texto, procure no `index.html` por `ajudaAgenda`, `ajudaTabela`, `ajudaNovo`, `ajudaPlanilha` ou `ajudaFicha`.

## Antes de virar painel de verdade

1. Definir quem cuida da agenda de casamentos e quais contas Google podem ver e cadastrar.
2. Confirmar o prazo: 6 meses (documentos) e 1 ano (Curso de Noivos).
3. Decidir se a taxa do casamento será controlada.
4. Informar os nomes dos celebrantes.

## Cuidado com os dados

Nomes, telefones e documentos de noivos **nunca** vão para este repositório.
No painel de verdade eles ficam em uma planilha privada, aberta só com login das contas autorizadas.

## Como trocar o título, as colunas e as listas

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
