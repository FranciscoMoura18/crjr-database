# CR Jr Database

Base de dados web, não oficial e independente, dedicada exclusivamente à carreira
do jovem futebolista **Cristiano Ronaldo dos Santos Júnior**. Inspirada em sites
como Transfermarkt, Sofascore, Flashscore e zerozero — sem copiar o design de
nenhum deles.

> ⚠️ Este projeto não tem qualquer ligação oficial ao jogador, ao Al Nassr, à
> Federação Portuguesa de Futebol, ao Transfermarkt ou ao zerozero. Os dados
> apresentados (incluindo o valor de mercado) são estimativas e conteúdo
> demonstrativo para fins de portefólio.

## Stack

100% estático — sem frameworks, sem build step, sem base de dados:

- HTML5
- CSS3
- JavaScript ES6 (`fetch`, módulos de funções, `IntersectionObserver`)

## Estrutura do projeto

```
crjr-database/
│
├── index.html          Estrutura da página (sem dados hardcoded)
├── style.css            Todo o estilo visual
├── script.js             Carrega data/player.json e gera o HTML dinamicamente
├── README.md
│
├── assets/
│   ├── images/          Fotografia do jogador, notícias, galeria, imagem OG
│   ├── icons/            Favicon e ícones da interface (SVG)
│   └── flags/            Bandeiras usadas no perfil (SVG)
│
└── data/
    └── player.json       Fonte única de dados do jogador
```

Todo o conteúdo (perfil, carreira, estatísticas, palmarés, valor de mercado,
notícias e galeria) é carregado a partir de `data/player.json`. **Nunca** edites
os dados diretamente no `index.html` — atualiza apenas o JSON e a página
reflete as alterações automaticamente.

## Como correr localmente

Como o `script.js` usa `fetch()` para ler `data/player.json`, o site tem de ser
aberto através de um servidor HTTP local (não funciona abrindo o `index.html`
diretamente com duplo-clique, protocolo `file://`).

### Opção A — Live Server (Visual Studio Code)

1. Abre a pasta `crjr-database/` no VS Code.
2. Instala a extensão **Live Server** (se ainda não a tiveres).
3. Clica com o botão direito em `index.html` → **Open with Live Server**.
4. O site abre em `http://127.0.0.1:5500/` (ou porta semelhante).

### Opção B — servidor Python (sem instalar nada extra)

```bash
cd crjr-database
python3 -m http.server 5500
```

Depois abre `http://localhost:5500` no browser.

### Opção C — servidor Node (npx, sem instalação permanente)

```bash
cd crjr-database
npx serve .
```

## Publicar

### GitHub Pages

1. Cria um repositório novo e envia todo o conteúdo desta pasta para a branch `main`.
2. Em **Settings → Pages**, escolhe a branch `main` e a pasta `/ (root)`.
3. O site fica disponível em `https://<utilizador>.github.io/<repositorio>/`.

### Vercel

1. Importa o repositório em [vercel.com/new](https://vercel.com/new).
2. Não é necessário nenhum "Build Command" — escolhe **Other** / site estático.
3. **Output Directory**: raiz do projeto (deixa em branco ou `.`).
4. Deploy.

Por ser um site 100% estático, também funciona em Netlify, Cloudflare Pages ou
qualquer alojamento de ficheiros estáticos.

## Verificações feitas antes da entrega

- [x] Todos os ficheiros referenciados no HTML/CSS/JS existem no projeto.
- [x] Todos os caminhos são relativos (nenhum caminho absoluto de máquina local).
- [x] Todas as imagens de exemplo (fotografia, notícias, galeria, imagem Open Graph) existem como SVG locais em `assets/images/`.
- [x] Todos os ícones existem em `assets/icons/` e as bandeiras em `assets/flags/`.
- [x] `data/player.json` é JSON válido e todos os campos usados pelo `script.js` estão presentes.
- [x] Se `data/player.json` não puder ser carregado (por exemplo, ao abrir via `file://`), o site mostra um aviso claro em vez de ficar com secções em branco.
- [x] Sem dependências externas de JavaScript ou CSS além do carregamento de tipos de letra do Google Fonts.

## Atualizar dados

Para adicionar uma nova época, notícia, título ou fotografia, edita apenas
`data/player.json`:

- **Nova época/estatística** → acrescenta um objeto a `statsClubs` ou `statsNational`.
- **Nova notícia** → acrescenta um objeto a `news` (com uma imagem em `assets/images/`).
- **Nova fotografia na galeria** → acrescenta o caminho ao array `gallery`.
- **Novo título** → acrescenta a string a `honours.collective` ou `honours.individual`.
- **Novo valor de mercado** → atualiza `marketValue.current`, `marketValue.updated` e acrescenta uma entrada a `marketValue.history`.

## Licença de conteúdo

O código deste projeto pode ser usado livremente como ponto de partida. As
imagens incluídas são marcadores de posição gerados localmente (SVG) e devem
ser substituídas por fotografias com os devidos direitos de utilização antes
de uma publicação pública.
