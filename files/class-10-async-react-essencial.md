# Guia Prático - UF 1.2 (Aula 10)

## Do JavaScript Assíncrono ao React: Tudo o Que Falta para o Projeto Final

- **Objetivo:** Passar do `fetch` com `.then()` para **`async` / `await`** com `try / catch`; perceber para que servem as **plataformas frontend** (React, Vue, Angular); criar uma aplicação **React** moderna com **Vite** e **Tailwind CSS**; construir **componentes** reutilizáveis com **props** e listas com **`key`**; gerir **estado** (`useState`), **eventos**, **vistas** de navegação e um **formulário controlado**; ir buscar dados a uma **API pública** dentro do **`useEffect`** com estados de carregamento, erro e vazio; e aplicar **boas práticas de acessibilidade** em React. No fim da aula, terão construído um **Explorador de Países** completo em React, pronto para servir de modelo ao **Projeto Final**.

> **Aula intensiva (6 horas):** Hoje juntamos os temas das sessões finais num único projeto prático, simples e direto (**KISS** — _Keep It Simple, Stupid_). Fica tudo pronto para que, na última aula, o grupo tenha as 6 horas inteiras livres só para desenvolver o Projeto Final.

> **Como estudar com este guia:** sigam as Partes e os Passos **por ordem**, escrevendo o código **à mão**. No fim de cada etapa há uma caixa **Confirmem antes de avançar:** só passem à frente quando o vosso resultado for igual ao que lá está.

> **Mac:** sempre que aparecer a tecla **Ctrl**, usem a tecla **Cmd**. Para abrir a Console no Mac, usem **Cmd + Option + J**.

> **Ponto de partida:** a pasta `uf1.2-javascript`, com as aulas 1 a 9 no GitHub, e o **Node.js** instalado (versão 20 ou mais recente). Para a Parte 1, copiem a pasta [`projeto/sessao-10-inicio/async-pratica/`](../../projeto/sessao-10-inicio/async-pratica/) para dentro da `uf1.2-javascript` e chamem-lhe `aula-10-async`.

---

### Parte 1: Promises, `async` e `await` (~45 min)

Na aula 9 usámos `fetch(...).then(...).then(...).catch(...).finally(...)`. Funciona bem para pedidos curtos, mas quando temos vários passos seguidos, essa cadeia de `.then()` começa a ficar difícil de ler. Hoje vamos ver o que está por baixo (`Promise`) e a forma moderna de escrever exatamente a mesma coisa: **`async` e `await`**.

#### Passo 1: O Que É Uma `Promise`?

Imaginem que pedem uma cachupa num restaurante e recebem uma **senhazinha** com um número:

1. A senha **ainda não é a comida** — é a **promessa** de que a comida vai chegar.
2. Enquanto esperam, a promessa está **pendente** (_pending_).
3. Quando o prato chega à mesa, a promessa fica **cumprida** (_fulfilled_).
4. Se acabou o gás na cozinha e não há comida, a promessa é **rejeitada** (_rejected_).

O `fetch(url)` devolve exatamente uma **`Promise`**: um objeto que representa um resultado que ainda vai chegar no futuro.

Testem na Console do browser (com o `aula-10-async/index.html` aberto no Live Server):

```js
const promessa = fetch(
  "https://api.open-meteo.com/v1/forecast?latitude=14.93&longitude=-23.51&current=temperature_2m",
);
console.log(promessa);
```

**Resultado esperado:** aparece `Promise {<pending>}` — é a tal senha de espera!

#### Passo 2: Reescrever o Tempo das Ilhas com `async` e `await`

Abram o ficheiro `aula-10-async/scripts/script.js`. Em vez de `.then()`, vamos usar duas palavras novas:

- **`async`** antes de `function`: avisa o JavaScript de que esta função faz tarefas que demoram tempo.
- **`await`** antes de uma `Promise` (como `fetch(...)` ou `resposta.json()`): manda a função **esperar aqui** até o resultado chegar, sem bloquear o resto da página.

Escrevam o `scripts/script.js` passo a passo:

```js
const ILHAS = {
  praia: { nome: "Praia (Santiago)", latitude: 14.93, longitude: -23.51 },
  mindelo: {
    nome: "Mindelo (São Vicente)",
    latitude: 16.89,
    longitude: -24.99,
  },
  "santa-maria": {
    nome: "Santa Maria (Sal)",
    latitude: 16.6,
    longitude: -22.9,
  },
  "sao-filipe": {
    nome: "São Filipe (Fogo)",
    latitude: 14.89,
    longitude: -24.5,
  },
  "porto-novo": {
    nome: "Porto Novo (Santo Antão)",
    latitude: 17.02,
    longitude: -25.06,
  },
};

const selectIlha = document.querySelector("#ilha");
const botaoAtualizar = document.querySelector("#atualizar");
const estado = document.querySelector("#estado");
const resultado = document.querySelector("#resultado");
const textoTemperatura = document.querySelector("#temperatura");
const textoVento = document.querySelector("#vento");

async function carregarTempo() {
  const ilha = ILHAS[selectIlha.value];
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${ilha.latitude}&longitude=${ilha.longitude}&current=temperature_2m,wind_speed_10m&timezone=auto`;

  estado.classList.remove("erro");
  estado.textContent = `A carregar o tempo de ${ilha.nome}...`;
  resultado.hidden = true;
  botaoAtualizar.disabled = true;

  try {
    const resposta = await fetch(url);

    if (!resposta.ok) {
      throw new Error(`A API respondeu com erro (${resposta.status}).`);
    }

    const dados = await resposta.json();
    const atual = dados.current;
    const unidades = dados.current_units;

    estado.textContent = `Tempo atual em ${ilha.nome}:`;
    textoTemperatura.textContent = `${atual.temperature_2m} ${unidades.temperature_2m}`;
    textoVento.textContent = `${atual.wind_speed_10m} ${unidades.wind_speed_10m}`;
    resultado.hidden = false;
  } catch (erro) {
    estado.classList.add("erro");
    estado.textContent =
      "Não foi possível obter o tempo. Confirmem a ligação à internet.";
    console.error(erro);
  } finally {
    botaoAtualizar.disabled = false;
  }
}

selectIlha.addEventListener("change", carregarTempo);
botaoAtualizar.addEventListener("click", carregarTempo);

carregarTempo();
```

Reparem em três pontos importantes:

1. **`try { ... } catch (erro) { ... } finally { ... }`:** substitui o `.then()` / `.catch()` / `.finally()`. Tudo o que pode falhar fica dentro do `try`. Se algo falhar, o código salta logo para o `catch`. O `finally` corre sempre no fim.
2. **`throw new Error(...)`:** como o `fetch` não entra sozinho no `catch` quando o servidor responde `404` ou `500`, lançamos um erro à mão quando `!resposta.ok` para ele ir parar ao `catch`.
3. O código lê-se **de cima para baixo**, quase como código normal! É este estilo (`async` / `await` com `try / catch`) que vamos usar no **React**.

> **Confirmem antes de avançar:**
>
> - A página `aula-10-async` carrega a temperatura e o vento da Praia e atualiza ao mudar de ilha.
> - Com **DevTools → Network → Offline**, aparece a mensagem vermelha de erro e o botão volta a ficar ativo (voltem depois a **No throttling**!).

---

### Parte 2: Plataformas Frontend, Vite e Tailwind CSS (~45 min)

Até agora fizemos páginas com `index.html` + `document.querySelector` + `createElement`. Quando uma aplicação cresce (vários ecrãs, filtros, favoritos, formulários), andar à procura de elementos no DOM à mão e apagar/recriar HTML torna-se lento e propenso a erros.

#### Passo 1: Panorama das Plataformas Frontend (React, Vue, Angular)

Para resolver esse problema surgiram as **bibliotecas e frameworks frontend**:

1. **React** (criado pela Meta): a mais usada no mercado. Foca-se em **componentes** (peças reutilizáveis de interface) escritos em JavaScript com **JSX** (HTML dentro do JavaScript). Quando os **dados mudam**, o React atualiza a página sozinho.
2. **Vue.js**: framework progressiva muito apreciada pela curva de aprendizagem suave e ficheiros `.vue` organizados em `<template>`, `<script>` e `<style>`.
3. **Angular** (criado pela Google): framework completa com tudo incluído de fábrica (rotas, formulários, HTTP, TypeScript obrigatório), muito usada em grandes empresas.

Hoje e no Projeto Final vamos usar **React**, com **Vite** (a ferramenta rápida que prepara e corre o projeto) e **Tailwind CSS** (classes curtas prontas para estilizar sem escrever CSS do zero).

#### Passo 2: Confirmar o Node.js e Criar o Projeto React

Abram o terminal dentro da pasta `uf1.2-javascript` e confirmem que têm o Node.js instalado:

```bash
node -v
npm -v
```

**Resultado esperado:** `node -v` mostra `v20...` ou mais recente (v22, v24...).

Agora criem o projeto React com o Vite (escolham **React** e depois **JavaScript**):

```bash
npm create vite@latest aula-10-react -- --template react
cd aula-10-react
npm install
```

#### Passo 3: Instalar o Tailwind CSS (Sem Escrever CSS do Zero)

Ainda dentro da pasta `aula-10-react`, instalem o plugin do Tailwind CSS para o Vite:

```bash
npm install tailwindcss @tailwindcss/vite
```

Abram o ficheiro `vite.config.js` e acrescentem o plugin do Tailwind:

```js
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  plugins: [react(), tailwindcss()],
});
```

Agora abram `src/index.css`, apaguem tudo o que lá estava e copiem o conteúdo de [`projeto/sessao-10-inicio/index.css`](../../projeto/sessao-10-inicio/index.css):

```css
@import "tailwindcss";

body {
  background-color: #f8fafc;
  color: #0f172a;
}

:focus-visible {
  outline: 3px solid #2563eb;
  outline-offset: 2px;
}
```

Por fim, podem apagar o ficheiro `src/App.css` (não vamos precisar dele com Tailwind) e iniciar o servidor de desenvolvimento:

```bash
npm run dev
```

Abram o endereço que aparece no terminal (normalmente `http://localhost:5173`).

#### Passo 4: Conhecer a Estrutura do Projeto e o JSX

Vejam os ficheiros principais da pasta `aula-10-react`:

1. **`package.json`:** lista as dependências do projeto (`react`, `react-dom`, `tailwindcss`) e os comandos (`npm run dev`, `npm run build`).
2. **`index.html`:** a única página HTML do projeto! Tem apenas `<div id="root"></div>` onde o React desenha tudo.
3. **`src/main.jsx`:** o ponto de entrada que liga o React ao `#root` e carrega o `src/index.css`.
4. **`src/App.jsx`:** o componente principal da aplicação.

Substituam tudo o que está em `src/App.jsx` por este teste mínimo:

```jsx
function App() {
  const titulo = "Explorador de Países";
  const ano = 2026;

  return (
    <div className="mx-auto max-w-4xl p-6">
      <h1 className="text-3xl font-bold text-slate-900">{titulo}</h1>
      <p className="mt-2 text-slate-600">
        A minha primeira página em React ({ano}).
      </p>
    </div>
  );
}

export default App;
```

Reparem nas **4 regras do JSX** (HTML dentro do JavaScript):

1. Em vez de `class="..."`, escreve-se **`className="..."`** (e em `<label>`, **`htmlFor="..."`**).
2. Todas as tags têm de fechar (por exemplo, `<img ... />` e `<input ... />`).
3. Para pôr uma variável ou expressão JavaScript no meio do HTML, usam-se **chavetas `{...}`**.
4. Um componente devolve **um único elemento pai** (por exemplo, um `<div>` ou `<>...</>` a envolver tudo).

> **Confirmem antes de avançar:**
>
> - O servidor `npm run dev` está a correr sem erros no terminal nem na Console.
> - Vêem o título **"Explorador de Países"** em negrito e estilizado pelo Tailwind CSS.

---

### Parte 3: Componentes, Props e Listas Dinâmicas (~1h)

Em React não escrevemos a aplicação toda num só ficheiro gigante: partimos a página em **componentes** (peças pequenas e reutilizáveis, sempre com a primeira letra **Maiúscula**, uma por ficheiro dentro de `src/components/`).

#### Passo 1: Criar o Componente `Cabecalho`

Criem a pasta `src/components/` e, lá dentro, o ficheiro `src/components/Cabecalho.jsx`.

Este componente recebe **props** (dados que vêm do componente pai `App`):

- `vistaAtual`: qual a vista que está aberta (`"explorar"`, `"favoritos"` ou `"contacto"`);
- `aoMudarVista`: função chamada quando o utilizador clica num botão do menu;
- `totalFavoritos`: número de países guardados nos favoritos.

```jsx
function Cabecalho({ vistaAtual, aoMudarVista, totalFavoritos }) {
  function classeBotao(vista) {
    if (vistaAtual === vista) {
      return "rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white";
    }
    return "rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-200";
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-4 px-4 py-4">
        <h1 className="text-xl font-bold text-slate-900">
          Explorador de Países
        </h1>

        <nav aria-label="Navegação principal" className="flex gap-2">
          <button
            type="button"
            className={classeBotao("explorar")}
            aria-current={vistaAtual === "explorar" ? "page" : undefined}
            onClick={() => aoMudarVista("explorar")}
          >
            Explorar
          </button>

          <button
            type="button"
            className={classeBotao("favoritos")}
            aria-current={vistaAtual === "favoritos" ? "page" : undefined}
            onClick={() => aoMudarVista("favoritos")}
          >
            Favoritos ({totalFavoritos})
          </button>

          <button
            type="button"
            className={classeBotao("contacto")}
            aria-current={vistaAtual === "contacto" ? "page" : undefined}
            onClick={() => aoMudarVista("contacto")}
          >
            Contacto
          </button>
        </nav>
      </div>
    </header>
  );
}

export default Cabecalho;
```

#### Passo 2: Criar o Componente `CartaoPais`

Criem `src/components/CartaoPais.jsx`. Reparem como tudo o que antes fazíamos com 20 linhas de `document.createElement` agora é JSX simples e legível:

```jsx
function CartaoPais({ pais, ehFavorito, aoAlternarFavorito }) {
  const capital =
    pais.capital && pais.capital.length > 0
      ? pais.capital[0]
      : "Sem capital";

  return (
    <article className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
      <div className="flex items-start gap-4">
        <img
          src={pais.flags.svg}
          alt={pais.flags.alt || `Bandeira de ${pais.name.common}`}
          className="h-14 w-20 shrink-0 rounded border border-slate-200 object-cover"
        />

        <div>
          <h3 className="text-lg font-semibold text-slate-900">
            {pais.name.common}
          </h3>
          <p className="text-sm text-slate-600">
            Capital: {capital} · {pais.region}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            População: {pais.population.toLocaleString("pt-PT")}
          </p>
        </div>
      </div>

      <button
        type="button"
        aria-pressed={ehFavorito}
        onClick={() => aoAlternarFavorito(pais)}
        className={
          ehFavorito
            ? "rounded-lg border border-amber-300 bg-amber-100 px-3 py-2 text-sm font-medium text-amber-900 hover:bg-amber-200"
            : "rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-sm font-medium text-slate-800 hover:bg-slate-100"
        }
      >
        {ehFavorito ? "Remover dos favoritos" : "Adicionar aos favoritos"}
      </button>
    </article>
  );
}

export default CartaoPais;
```

#### Passo 3: Renderizar uma Lista Provisória com `.map()` e `key`

Antes de ligar à API, vamos testar os dois componentes no `src/App.jsx` com dois países de exemplo:

```jsx
import Cabecalho from "./components/Cabecalho";
import CartaoPais from "./components/CartaoPais";

const PAISES_EXEMPLO = [
  {
    cca3: "CPV",
    name: { common: "Cape Verde" },
    capital: ["Praia"],
    region: "Africa",
    population: 555988,
    flags: {
      svg: "https://flagcdn.com/cv.svg",
      alt: "Bandeira de Cabo Verde",
    },
  },
  {
    cca3: "PRT",
    name: { common: "Portugal" },
    capital: ["Lisbon"],
    region: "Europe",
    population: 10305564,
    flags: {
      svg: "https://flagcdn.com/pt.svg",
      alt: "Bandeira de Portugal",
    },
  },
];

function App() {
  return (
    <div className="flex min-h-screen flex-col">
      <Cabecalho
        vistaAtual="explorar"
        aoMudarVista={() => {}}
        totalFavoritos={0}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 p-4 sm:p-6">
        <div className="grid gap-4 sm:grid-cols-2">
          {PAISES_EXEMPLO.map((pais) => (
            <CartaoPais
              key={pais.cca3}
              pais={pais}
              ehFavorito={false}
              aoAlternarFavorito={() => {}}
            />
          ))}
        </div>
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500">
        UF1.2 · Aula 10 · React + Tailwind CSS
      </footer>
    </div>
  );
}

export default App;
```

> **Atenção à `key`:** sempre que usam `.map()` para desenhar uma lista, o React exige uma prop **`key`** única (aqui `pais.cca3`). Nunca usem a posição do array (`index`), porque ao adicionar ou remover itens o React pode baralhar os cartões.

> **Confirmem antes de avançar:**
>
> - Aparecem o cabeçalho com os três botões e os dois cartões lado a lado (num ecrã largo) ou empilhados (num ecrã estreito).
> - A Console do browser não tem avisos sobre `key`.

---

### Parte 4: Estado (`useState`), Vistas, Favoritos e Formulário Controlado (~1h15)

Uma variável normal (`let vista = "explorar"`) não faz o React redesenhar a página quando muda. Para a página reagir a cliques e escrita, usamos o hook **`useState`**.

#### Passo 1: Ligar as Vistas e os Favoritos no `App.jsx`

Vamos criar três estados no `App.jsx`:

1. `vistaAtual` — começa em `"explorar"`;
2. `favoritos` — começa como array vazio `[]` (guardado só em memória durante a sessão: simples e rápido);
3. `paises` — por enquanto fica com `PAISES_EXEMPLO` (na Parte 5 vem da API!).

> **Nota para o próximo módulo:** Em aplicações com muitas páginas e endereços reais no browser (como `/item/52`), usa-se o **React Router**; e quando muitos componentes distantes precisam dos mesmos dados, usa-se a **Context API** ou bibliotecas como o **Redux**. Hoje e no Projeto Final mantemos tudo simples num único ecrã com `useState` e `props`.

Antes de criar o formulário, vamos também criar o componente `src/components/FormularioContacto.jsx` no Passo 2, mas primeiro deixem já preparado o esqueleto no `src/App.jsx`? Melhor: criamos primeiro o `FormularioContacto.jsx` e depois ligamos tudo no `App.jsx`!

#### Passo 2: Criar o `FormularioContacto.jsx` (Campos Controlados)

Em React, um **campo controlado** tem duas ligações ao estado: `value={nome}` e `onChange={(e) => setNome(e.target.value)}`. Assim é sempre o React que manda no valor do campo.

Criem `src/components/FormularioContacto.jsx`:

```jsx
import { useState } from "react";

function FormularioContacto() {
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [erros, setErros] = useState({});
  const [enviado, setEnviado] = useState("");

  function validar() {
    const novosErros = {};

    if (nome.trim().length < 3) {
      novosErros.nome = "Escrevam pelo menos 3 letras no nome.";
    }

    const emailLimpo = email.trim();
    const temArroba = emailLimpo.includes("@");
    const temPonto = emailLimpo.includes(".");
    if (!temArroba || !temPonto || emailLimpo.includes(" ")) {
      novosErros.email = "Escrevam um e-mail válido (ex.: ana@exemplo.cv).";
    }

    if (mensagem.trim().length < 10) {
      novosErros.mensagem = "A mensagem precisa de pelo menos 10 caracteres.";
    }

    return novosErros;
  }

  function aoEnviar(evento) {
    evento.preventDefault();
    setEnviado("");

    const novosErros = validar();
    setErros(novosErros);

    // Se o objeto novosErros tiver alguma chave, há erros
    if (Object.keys(novosErros).length > 0) {
      return;
    }

    setEnviado(`Obrigado, ${nome.trim()}! A tua sugestão foi registada.`);
    setNome("");
    setEmail("");
    setMensagem("");
    setErros({});
  }

  return (
    <section
      aria-labelledby="titulo-contacto"
      className="mx-auto max-w-xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
    >
      <h2 id="titulo-contacto" className="text-xl font-bold text-slate-900">
        Enviar Sugestão
      </h2>
      <p className="mt-1 text-sm text-slate-600">
        Faltou algum país ou queres deixar uma ideia? Escreve-nos.
      </p>

      <form onSubmit={aoEnviar} noValidate className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="nome"
            className="block text-sm font-medium text-slate-800"
          >
            Nome
          </label>
          <input
            id="nome"
            type="text"
            value={nome}
            onChange={(e) => setNome(e.target.value)}
            aria-invalid={Boolean(erros.nome)}
            aria-describedby={erros.nome ? "erro-nome" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {erros.nome && (
            <p id="erro-nome" className="mt-1 text-sm text-red-700">
              {erros.nome}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="email"
            className="block text-sm font-medium text-slate-800"
          >
            E-mail
          </label>
          <input
            id="email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            aria-invalid={Boolean(erros.email)}
            aria-describedby={erros.email ? "erro-email" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {erros.email && (
            <p id="erro-email" className="mt-1 text-sm text-red-700">
              {erros.email}
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between">
            <label
              htmlFor="mensagem"
              className="block text-sm font-medium text-slate-800"
            >
              Mensagem
            </label>
            <span className="text-xs text-slate-500">
              {mensagem.length}/300
            </span>
          </div>
          <textarea
            id="mensagem"
            rows={4}
            maxLength={300}
            value={mensagem}
            onChange={(e) => setMensagem(e.target.value)}
            aria-invalid={Boolean(erros.mensagem)}
            aria-describedby={erros.mensagem ? "erro-mensagem" : undefined}
            className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
          {erros.mensagem && (
            <p id="erro-mensagem" className="mt-1 text-sm text-red-700">
              {erros.mensagem}
            </p>
          )}
        </div>

        <button
          type="submit"
          className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
        >
          Enviar mensagem
        </button>

        {enviado && (
          <p
            role="status"
            className="rounded-lg bg-green-50 p-3 text-sm font-medium text-green-800"
          >
            {enviado}
          </p>
        )}
      </form>
    </section>
  );
}

export default FormularioContacto;
```

#### Passo 3: Atualizar o `App.jsx` com Vistas e Favoritos

Agora atualizem o `src/App.jsx` para gerir `vistaAtual` e `favoritos` (e reutilizar `<CartaoPais />` tanto em **Explorar** como em **Favoritos**):

```jsx
import { useState } from "react";
import Cabecalho from "./components/Cabecalho";
import CartaoPais from "./components/CartaoPais";
import FormularioContacto from "./components/FormularioContacto";

const PAISES_EXEMPLO = [
  {
    cca3: "CPV",
    name: { common: "Cape Verde" },
    capital: ["Praia"],
    region: "Africa",
    population: 555988,
    flags: {
      svg: "https://flagcdn.com/cv.svg",
      alt: "Bandeira de Cabo Verde",
    },
  },
  {
    cca3: "PRT",
    name: { common: "Portugal" },
    capital: ["Lisbon"],
    region: "Europe",
    population: 10305564,
    flags: {
      svg: "https://flagcdn.com/pt.svg",
      alt: "Bandeira de Portugal",
    },
  },
];

function App() {
  const [vistaAtual, setVistaAtual] = useState("explorar");
  const [favoritos, setFavoritos] = useState([]);

  function ehFavorito(codigo) {
    return favoritos.some((item) => item.cca3 === codigo);
  }

  function alternarFavorito(pais) {
    if (ehFavorito(pais.cca3)) {
      setFavoritos(favoritos.filter((item) => item.cca3 !== pais.cca3));
    } else {
      setFavoritos([...favoritos, pais]);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Cabecalho
        vistaAtual={vistaAtual}
        aoMudarVista={setVistaAtual}
        totalFavoritos={favoritos.length}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 p-4 sm:p-6">
        {vistaAtual === "explorar" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {PAISES_EXEMPLO.map((pais) => (
              <CartaoPais
                key={pais.cca3}
                pais={pais}
                ehFavorito={ehFavorito(pais.cca3)}
                aoAlternarFavorito={alternarFavorito}
              />
            ))}
          </div>
        )}

        {vistaAtual === "favoritos" && (
          <section aria-labelledby="titulo-favoritos">
            <h2
              id="titulo-favoritos"
              className="mb-4 text-xl font-bold text-slate-900"
            >
              Os Meus Favoritos
            </h2>

            {favoritos.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
                Ainda não guardaste nenhum país nos favoritos.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {favoritos.map((pais) => (
                  <CartaoPais
                    key={pais.cca3}
                    pais={pais}
                    ehFavorito={true}
                    aoAlternarFavorito={alternarFavorito}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {vistaAtual === "contacto" && <FormularioContacto />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500">
        UF1.2 · Aula 10 · React + Tailwind CSS
      </footer>
    </div>
  );
}

export default App;
```

> **Atenção:** Nunca façam `favoritos.push(pais)` num estado do React! O React só sabe que o array mudou quando lhe passam um **array novo**: `[...favoritos, pais]` para adicionar, e `favoritos.filter(...)` para remover.

> **Confirmem antes de avançar:**
>
> - Conseguem adicionar e remover favoritos em **Explorar**, o número no botão **Favoritos (N)** sobe e desce logo, e os países aparecem na vista **Favoritos**.
> - Na vista **Contacto**, enviar vazio mostra os três erros vermelhos; preencher certo mostra a mensagem verde e limpa os campos.

---

### Parte 5: `useEffect` e Integração com a API Pública (~1h15)

Agora vamos trocar `PAISES_EXEMPLO` por dados reais da API **REST Countries**, usando **`useEffect`** e **`async` / `await`**.

#### Passo 1: Como Funciona o `useEffect`?

Se pusermos um `fetch(...)` solto dentro da função `App()`, ele corre cada vez que o componente desenha — e como `setPaises(...)` faz o componente desenhar outra vez, criamos um **ciclo infinito** de pedidos!

Para evitar isso, usamos o hook **`useEffect(funcao, dependencias)`**:

1. `useEffect(() => { ... }, [])` com **array vazio `[]`**: corre **só uma vez**, quando o componente aparece pela primeira vez na página (o momento ideal para carregar os dados iniciais!).
2. `useEffect(() => { ... }, [valor])`: corre no início e sempre que `valor` mudar.
3. Sem array de dependências: corre depois de **todas** as atualizações (quase nunca queremos isto!).

#### Passo 2: Criar o Componente `EstadoLista.jsx`

Para mostrar de forma limpa os estados **a carregar**, **erro** e **sem resultados**, criem `src/components/EstadoLista.jsx`:

```jsx
function EstadoLista({ carregando, erro, vazio, mensagemVazio }) {
  if (carregando) {
    return (
      <p
        role="status"
        className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600"
      >
        A carregar países...
      </p>
    );
  }

  if (erro) {
    return (
      <p
        role="alert"
        className="rounded-xl border border-red-200 bg-red-50 p-6 font-medium text-red-800"
      >
        {erro}
      </p>
    );
  }

  if (vazio) {
    return (
      <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
        {mensagemVazio}
      </p>
    );
  }

  return null;
}

export default EstadoLista;
```

#### Passo 3: Ligar o `App.jsx` à API REST Countries com Pesquisa

Substituam o `src/App.jsx` pela versão final ligada à internet:

- Ao abrir (`useEffect` com `[]`), carrega os países de África (`region/africa`);
- Quando escrevem no campo de pesquisa e carregam em **Procurar** (`onSubmit`), procura pelo nome (`name/...`) usando `encodeURIComponent`;
- Se limparem o campo e clicarem em **Limpar**, volta a mostrar a lista inicial;
- Trata `carregando`, `erro` (`404` vs falha de rede) e lista vazia.

```jsx
import { useEffect, useState } from "react";
import Cabecalho from "./components/Cabecalho";
import CartaoPais from "./components/CartaoPais";
import EstadoLista from "./components/EstadoLista";
import FormularioContacto from "./components/FormularioContacto";

const CAMPOS = "cca3,name,capital,population,region,flags";

function App() {
  const [vistaAtual, setVistaAtual] = useState("explorar");
  const [favoritos, setFavoritos] = useState([]);

  const [paises, setPaises] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [pesquisa, setPesquisa] = useState("");
  const [ultimoTermo, setUltimoTermo] = useState("");

  async function carregarPaises(nomeProcurado) {
    setCarregando(true);
    setErro("");

    const termo = nomeProcurado.trim();
    setUltimoTermo(termo);

    const url = termo
      ? `https://restcountries.com/v3.1/name/${encodeURIComponent(termo)}?fields=${CAMPOS}`
      : `https://restcountries.com/v3.1/region/africa?fields=${CAMPOS}`;

    try {
      const resposta = await fetch(url);

      if (resposta.status === 404) {
        setPaises([]);
        return;
      }

      if (!resposta.ok) {
        throw new Error(`Erro HTTP ${resposta.status}`);
      }

      const dados = await resposta.json();
      setPaises(dados);
    } catch {
      setPaises([]);
      setErro(
        "Não foi possível carregar os países. Confirmem a ligação à internet.",
      );
    } finally {
      setCarregando(false);
    }
  }

  useEffect(() => {
    carregarPaises("");
  }, []);

  function aoPesquisar(evento) {
    evento.preventDefault();
    carregarPaises(pesquisa);
  }

  function limparPesquisa() {
    setPesquisa("");
    carregarPaises("");
  }

  function ehFavorito(codigo) {
    return favoritos.some((item) => item.cca3 === codigo);
  }

  function alternarFavorito(pais) {
    if (ehFavorito(pais.cca3)) {
      setFavoritos(favoritos.filter((item) => item.cca3 !== pais.cca3));
    } else {
      setFavoritos([...favoritos, pais]);
    }
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Cabecalho
        vistaAtual={vistaAtual}
        aoMudarVista={setVistaAtual}
        totalFavoritos={favoritos.length}
      />

      <main className="mx-auto w-full max-w-4xl flex-1 p-4 sm:p-6">
        {vistaAtual === "explorar" && (
          <section aria-labelledby="titulo-explorar">
            <h2 id="titulo-explorar" className="sr-only">
              Explorar países
            </h2>

            <form
              onSubmit={aoPesquisar}
              className="mb-6 flex flex-wrap items-end gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
            >
              <div className="min-w-48 flex-1">
                <label
                  htmlFor="pesquisa-pais"
                  className="block text-sm font-medium text-slate-800"
                >
                  Procurar país (em inglês)
                </label>
                <input
                  id="pesquisa-pais"
                  type="search"
                  value={pesquisa}
                  onChange={(e) => setPesquisa(e.target.value)}
                  placeholder="Ex.: Cabo Verde, Brazil, Japan"
                  className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
                />
              </div>

              <button
                type="submit"
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                Procurar
              </button>

              {ultimoTermo && (
                <button
                  type="button"
                  onClick={limparPesquisa}
                  className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
                >
                  Limpar
                </button>
              )}
            </form>

            <EstadoLista
              carregando={carregando}
              erro={erro}
              vazio={!carregando && !erro && paises.length === 0}
              mensagemVazio={`Não encontrámos nenhum país para «${ultimoTermo}».`}
            />

            {!carregando && !erro && paises.length > 0 && (
              <div className="grid gap-4 sm:grid-cols-2">
                {paises.map((pais) => (
                  <CartaoPais
                    key={pais.cca3}
                    pais={pais}
                    ehFavorito={ehFavorito(pais.cca3)}
                    aoAlternarFavorito={alternarFavorito}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {vistaAtual === "favoritos" && (
          <section aria-labelledby="titulo-favoritos">
            <h2
              id="titulo-favoritos"
              className="mb-4 text-xl font-bold text-slate-900"
            >
              Os Meus Favoritos
            </h2>

            {favoritos.length === 0 ? (
              <p className="rounded-xl border border-slate-200 bg-white p-6 text-slate-600">
                Ainda não guardaste nenhum país nos favoritos.
              </p>
            ) : (
              <div className="grid gap-4 sm:grid-cols-2">
                {favoritos.map((pais) => (
                  <CartaoPais
                    key={pais.cca3}
                    pais={pais}
                    ehFavorito={true}
                    aoAlternarFavorito={alternarFavorito}
                  />
                ))}
              </div>
            )}
          </section>
        )}

        {vistaAtual === "contacto" && <FormularioContacto />}
      </main>

      <footer className="border-t border-slate-200 bg-white py-4 text-center text-sm text-slate-500">
        UF1.2 · Aula 10 · React + Tailwind CSS
      </footer>
    </div>
  );
}

export default App;
```

> **Confirmem antes de avançar:**
>
> - Ao abrir, aparecem os países africanos reais vindos da REST Countries (no separador **Network → Fetch/XHR**, só há **um** pedido inicial, sem ciclo infinito!).
> - Pesquisar `Portugal` mostra Portugal; pesquisar `zzzzz` mostra `"Não encontrámos nenhum país para «zzzzz»."`.
> - Com **Network → Offline**, aparece a mensagem vermelha de erro (voltem depois a **No throttling**!).

---

### Parte 6: Acessibilidade, Build, GitHub e Projeto Final (~45 min)

#### Passo 1: Verificar a Acessibilidade Só com o Teclado

Antes de dar a aplicação por terminada, façam estes cinco testes **sem tocar no rato** (só com **Tab**, **Shift + Tab**, **Enter** e **Espaço**):

1. Carreguem em **Tab**: o contorno azul do foco (`:focus-visible`) vê-se sempre no botão ou campo atual?
2. Naveguem até **Favoritos** e **Contacto** com **Enter**;
3. Em **Explorar**, pesquisem um país e adicionem-no aos favoritos com **Enter** ou **Espaço** (confirmem nas DevTools que `aria-pressed` muda de `"false"` para `"true"`);
4. Em **Contacto**, enviem o formulário vazio e confirmem que os erros aparecem por baixo de cada campo com `aria-invalid="true"`;
5. Confirmem no código que:
   - há `<header>`, `<nav>`, `<main>` e `<footer>`, e apenas **um `<h1>`**;
   - todas as `<img>` têm `alt`;
   - todos os `<input>` e `<textarea>` têm `<label htmlFor="...">`;
   - não há nenhum `<div>` ou `<span>` com `onClick` (os botões usam sempre `<button>`).

#### Passo 2: Testar o Build e Guardar no GitHub

No terminal, dentro de `aula-10-react` (parem o `npm run dev` com **Ctrl + C** se estiver a correr):

```bash
npm run build
```

**Resultado esperado:** termina com `✓ built in ...`, sem erros vermelhos. (A pasta `dist/` gerada já é ignorada pelo `.gitignore` do Vite).

Depois, na pasta `uf1.2-javascript`:

```bash
git add .
git commit -m "Aula 10: async/await e Explorador de Países em React"
git push
```

#### Passo 3: Preparar o Projeto Final (Próxima Aula)

Os últimos minutos de hoje servem para ler o enunciado do **Projeto Final** ([`avaliacao/projeto-final.md`](../../avaliacao/projeto-final.md)), formar os **grupos de 2 ou 3**, escolher o **tema/API** e criar o repositório do grupo no GitHub — para que na última aula tenham as **6 horas inteiras** só para programar!

---

### Se Algo Correr Mal

1. **`npm: command not found` ou versão antiga do Node.**
   - Confirmem com `node -v`. Precisam do Node.js 20 ou mais recente.
2. **Os estilos do Tailwind CSS não aparecem.**
   - Confirmem que instalaram `tailwindcss` e `@tailwindcss/vite`, que `tailwindcss()` está nos `plugins` do `vite.config.js`, e que `src/index.css` tem `@import "tailwindcss";` na primeira linha. Reiniciem o `npm run dev`.
3. **O `useEffect` está a fazer dezenas de pedidos seguidos no separador Network.**
   - Esqueceram o array de dependências `[]` no fim do `useEffect(() => { ... }, []);`.
4. **Warning na Console: `Each child in a list should have a unique "key" prop`.**
   - Faltou `key={pais.cca3}` no `<CartaoPais />` dentro do `.map()`.
5. **Adicionar aos favoritos não atualiza a lista na página.**
   - Usaram `favoritos.push(...)` em vez de `setFavoritos([...favoritos, pais])`.

---

### O Que Aprendemos Hoje

- [ ] Explicar o que é uma **Promise** e escrever pedidos assíncronos com **`async` / `await`** e **`try / catch / finally`**.
- [ ] Distinguir o papel de **React**, **Vue** e **Angular** e criar um projeto React com **Vite** e **Tailwind CSS**.
- [ ] Escrever **JSX** (`className`, `htmlFor`, `{...}`) e dividir a interface em **componentes** com **props**.
- [ ] Renderizar listas com `.map()` e uma **`key`** única (nunca a posição).
- [ ] Gerir **estado** com **`useState`**, alternar vistas, atualizar arrays sem os mutar e criar um **formulário controlado**.
- [ ] Usar **`useEffect`** com `[]` para carregar dados de uma API pública e mostrar os estados de carregamento, erro e vazio.
- [ ] Garantir **acessibilidade** básica em React (HTML semântico, `label`, `alt`, `<button>`, `aria-pressed`, `aria-invalid`, foco visível).

---

### Palavras Novas

- **`async` / `await`:** Palavras-chave do JavaScript para escrever código assíncrono (como `fetch`) de forma linear, esperando pelo resultado de uma `Promise` sem usar cadeias de `.then()`.
- **Componente:** Função JavaScript que devolve interface em JSX e pode ser reutilizada com dados diferentes.
- **Estado (`useState`):** Memória própria de um componente React; sempre que muda através da função `set...`, o React atualiza o ecrã automaticamente.
- **JSX:** Sintaxe que permite escrever marcação parecida com HTML diretamente dentro do código JavaScript do React.
- **`key`:** Identificador único obrigatório em cada elemento gerado dentro de um `.map()` para o React saber que item mudou.
- **Promise:** Objeto que representa um valor que ainda vai chegar no futuro (pendente, cumprida ou rejeitada).
- **Props:** Dados e funções passados de um componente pai para um componente filho.
- **Tailwind CSS:** Biblioteca de classes CSS curtas e prontas a usar (ex.: `p-4`, `rounded-lg`, `flex`) para estilizar rápido sem escrever CSS do zero.
- **`useEffect`:** Hook do React para correr código com efeitos externos (como `fetch` à API) depois de o componente aparecer no ecrã.
- **Vite:** Ferramenta rápida para criar, correr localmente (`npm run dev`) e empacotar (`npm run build`) projetos React modernos.

---

### Para Saber Mais

- [Documentação oficial do React (Quick Start)](https://react.dev/learn)
- [Tailwind CSS com Vite](https://tailwindcss.com/docs/installation/using-vite)
- [`async function` (MDN)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Statements/async_function)
- [Using Promises (MDN)](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide/Using_promises)
