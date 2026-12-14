# Projeto Final (Grupo): Catálogo Simples com React e Tailwind CSS

**UF1.2 — Programação Frontend e Interatividade Web · Último dia (6 horas) · Em grupo (2 ou 3 pessoas)**

Vão construir uma **aplicação React de uma só página**, simples e bem arrumada com **Tailwind CSS**, que vai buscar dados a uma **API pública**, permite **pesquisar** e marcar **favoritos** durante a sessão.

> **Regra de ouro (KISS):** mantenham tudo curto e a funcionar. **Não** é preciso ter várias páginas, nem Router, nem Context API, nem formulário de contacto, nem `localStorage`.

---

## 1. Escolher a API (Sem Chave nem Registo)

Escolham **um** destes temas (ou outra API pública sem chave aprovada pelo formador):

1. **Receitas do Mundo** ([TheMealDB](https://www.themealdb.com/api.php)):
   - `https://www.themealdb.com/api/json/v1/1/search.php?s=chicken`
   - _dica:_ se não encontrar nada, devolve `{ "meals": null }` — usem `dados.meals || []` e `idMeal` como `key`.
2. **Séries de TV** ([TVmaze](https://www.tvmaze.com/api)):
   - `https://api.tvmaze.com/search/shows?q=star`
   - _dica:_ cada item tem `item.show.id`, `item.show.name`, `item.show.image?.medium` e `item.show.genres`.
3. **Biblioteca** ([Open Library](https://openlibrary.org/developers/api)):
   - `https://openlibrary.org/search.json?q=cabo+verde&limit=12`
   - _dica:_ usem `livro.key` como `id` e `https://covers.openlibrary.org/b/id/${livro.cover_i}-M.jpg` para a capa (quando `cover_i` existir).
4. **Países do Mundo** ([REST Countries](https://restcountries.com/)):
   - `https://restcountries.com/v3.1/region/africa?fields=cca3,name,capital,population,flags`
   - pesquisa: `https://restcountries.com/v3.1/name/Portugal?fields=cca3,name,capital,population,flags`

---

## 2. Arranque do Projeto (30 min)

1. Criem **1 repositório no GitHub** para o grupo e adicionem os colegas em **Settings → Collaborators**. Cada pessoa faz **pelo menos 2 commits** com a sua conta.
2. Criem o projeto com **Vite (React + JavaScript)** e instalem o **Tailwind CSS**:
   ```bash
   npm create vite@latest projeto-final -- --template react
   cd projeto-final
   npm install
   npm install tailwindcss @tailwindcss/vite
   ```
3. Adicionem `tailwindcss()` em `vite.config.js` e coloquem `@import "tailwindcss";` no topo de `src/index.css` (podem copiar [`projeto/sessao-10-inicio/index.css`](../projeto/sessao-10-inicio/index.css) para não escrever CSS do zero).
4. **Não usem IA para gerar o projeto.** Podem consultar o guia da [Aula 10](../classes/class-10-async-react-essencial/class-10-async-react-essencial.md) e o MDN.

---

## 3. O Que a Aplicação Tem de Ter

Tudo vive numa **única página**, dividida em **3 partes simples**:

### 1) Cabeçalho (`src/components/Cabecalho.jsx`)
- `<header>` com `<h1>` (nome da aplicação), uma frase curta e o **contador de favoritos** (ex.: `Favoritos: 2`).

### 2) Barra de Pesquisa e Filtro (no `App.jsx`)
- Um `<form onSubmit>` controlado (`useState`) com `<label htmlFor>` + `<input>` + botão **Procurar** (faz novo pedido à API com `encodeURIComponent`).
- Um botão **"Só favoritos"** / **"Mostrar todos"** (`useState`) para alternar entre a lista da API e os favoritos guardados.

### 3) Lista de Cartões da API (`src/components/Cartao.jsx`)
- Carregamento inicial dentro de `useEffect(..., [])` com `fetch` e `async / await` (`try / catch / finally` e `if (!resposta.ok)`).
- Mostrar mensagens claras para:
  - **a carregar** (`"A carregar..."`);
  - **erro** (se falhar a rede ou a API);
  - **sem resultados** (se a lista vier vazia).
- Lista renderizada com `.map()` e `key` única (o `id` do item, nunca o índice).
- Cada `<Cartao />` recebe **props**, é estilizado com **Tailwind CSS** (grelha responsiva `grid`, borda, `rounded-xl`, `p-4`), mostra imagem (com `alt`, quando existir) + **2 ou 3 informações** + um botão **"Guardar" / "Guardado"** (`aria-pressed`) que atualiza o array `favoritos` no `App.jsx`.

### Acessibilidade e Entrega
- HTML semântico: `<header>`, `<main>`, `<footer>`, um só `<h1>`, `alt` nas imagens, `<label>` no campo de pesquisa e `<button>` para clicar (nunca `<div onClick>`).
- Testem navegar com **Tab** e **Enter** e confirmem que `npm run build` passa sem erros e a Console está limpa.
- Preencham um `README.md` curto com: nome da app, link da API, `npm install` / `npm run dev` e os nomes do grupo (quem fez o quê).
- Enviem o link do repositório no GitHub (ramo `main`) até ao fim da aula.

---

## 4. Plano para as 6 Horas

- **Hora 1:** Repositório no GitHub + projeto Vite + React + Tailwind CSS a correr (`npm run dev`).
- **Horas 2–3:** `fetch` com `useEffect` + `async/await` + estados de carregamento/erro + `<Cartao />` com Tailwind.
- **Hora 4:** Barra de pesquisa controlada + estados de "sem resultados".
- **Hora 5:** Botão de favoritos nos cartões + contador no `<Cabecalho />` + botão "Só favoritos".
- **Hora 6:** Testar com teclado e **Network → Offline**, correr `npm run build`, escrever o `README.md` e fazer `git push`.

---

## 5. Avaliação (20 valores)

1. **Projeto React + Tailwind CSS (3 valores):** Vite + React + Tailwind a funcionar; `npm run build` e Console sem erros.
2. **Dados da API (5 valores):** `fetch` com `async/await` no `useEffect`; estados de a carregar, erro e sem resultados; pesquisa controlada a funcionar.
3. **Componentes, Props e Listas (4 valores):** pelo menos 2 componentes em `src/components/` com props; `.map()` com `key` única (sem usar o índice).
4. **Favoritos com `useState` (4 valores):** guardar/remover favoritos sem mutar o array; contador no cabeçalho; filtro "Só favoritos".
5. **Acessibilidade, Git e README (4 valores):** HTML semântico, `alt`, `label`, `<button>`, teclado e layout limpo com Tailwind; `README.md` curto e **2+ commits por pessoa** no `main`.
