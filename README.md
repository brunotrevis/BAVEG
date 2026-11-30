# BaVeG — protótipo da comunidade

Protótipo navegável da comunidade online da Bateria de Veteranos de Guarapuava.
Só tem a parte visual: não há banco de dados, login real nem cobrança. Nomes, valores, fotos e eventos são fictícios.

## O que dá para ver

- **Site público:** início, cadastro em 4 etapas e tela de entrar.
- **Área do membro:** mural da diretoria, fotos (dá para enviar fotos do próprio celular), perfil e mensalidade.
- **Painel da diretoria:** resumo da arrecadação, lista de membros com busca e exportação de planilha, aprovação de cadastros e nova publicação.

A barra dourada no topo controla a demonstração:

- **Ver como:** alterna entre Visitante, Membro e Diretoria.
- **Opção A / Opção B:** mostra a diferença entre as duas opções do orçamento (a B tem curtidas, comentários e notificações).
- Em **Mensalidade**, o botão "Simular mensalidade atrasada" mostra o bloqueio automático. Depois, é só pagar pelo Pix de mentira para ver o acesso voltar.

Tudo o que for feito no protótipo some ao recarregar a página.

## Pensado para quem tem mais idade

- Letra base maior (18 px) e controle **Letra A / A+ / A++** no topo de todas as telas. A escolha fica salva no aparelho.
- Texto cinza mais escuro, para ter mais contraste.
- Botões e campos grandes, fáceis de tocar, e sempre com o nome escrito: Fechar, Enviar, Notificações.
- Cada tela explica em uma frase o que dá para fazer nela. O Pix tem um passo a passo de como pagar.
- Quadro "Precisa de ajuda?" com o WhatsApp da diretoria, no mural, na mensalidade e na tela de entrar.
- Na tela de entrar, tem a opção de mostrar a senha enquanto digita.
- No celular, as fotos aparecem uma por linha, em tamanho grande.

## Como publicar no GitHub Pages

1. Entre no GitHub e crie um repositório novo e **público**, por exemplo `baveg-prototipo`.
2. Na página do repositório, clique em **Add file → Upload files**.
3. Arraste **o conteúdo** desta pasta: `index.html`, a pasta `assets`, `.nojekyll` e este `README.md`. O `index.html` precisa ficar na raiz do repositório, não dentro de outra pasta.
4. Clique em **Commit changes**.
5. Vá em **Settings → Pages**. Em *Build and deployment*, escolha **Deploy from a branch**, a branch **main** e a pasta **/ (root)**, e clique em **Save**.
6. Em um ou dois minutos, o link aparece no topo dessa mesma tela: `https://SEU-USUARIO.github.io/baveg-prototipo/`.

Para atualizar depois, é só subir os arquivos alterados de novo, do mesmo jeito.

## Arquivos

- `index.html`: página única. A navegação entre as telas acontece pelo endereço (`#/mural`, `#/fotos` etc.).
- `assets/style.css`: cores, tipografia e layout.
- `assets/data.js`: todos os dados fictícios. Para trocar nomes ou textos, é aqui.
- `assets/art.js`: ilustrações geradas em SVG, no lugar de fotos reais.
- `assets/app.js`: telas e interações.
- `assets/fonts/`: fontes Saira Condensed e Public Sans, licença SIL Open Font License (arquivos OFL incluídos).

A página tem `noindex`, então não aparece no Google.
