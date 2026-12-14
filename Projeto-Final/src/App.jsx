
import { useState, useEffect } from 'react'
import Cabecalho from './components/Cabecalho'
import Cartao from './components/Cartao'

function App() {
  // Estados da aplicação
  const [receitas, setReceitas] = useState([])
  const [favoritos, setFavoritos] = useState([])
  const [pesquisa, setPesquisa] = useState('')
  const [soFavoritos, setSoFavoritos] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  // Função assíncrona para procurar receitas
  async function buscarReceitas(termo) {
    setCarregando(true)
    setErro('')

    try {
      const resposta = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(termo)}`
      )

      if (!resposta.ok) {
        throw new Error('Erro ao comunicar com a API')
      }

      const dados = await resposta.json()

      setReceitas(dados.meals || [])

    } catch (erro) {
      setErro('Não foi possível carregar as receitas.')
      setReceitas([])
      console.error(erro)

    } finally {
      setCarregando(false)
    }
  }

  // Carregamento inicial das receitas
  useEffect(() => {
    buscarReceitas('chicken')
  }, [])

  // Função para pesquisar
  function handleSearch(evento) {
    evento.preventDefault()
    setSoFavoritos(false)
    buscarReceitas(pesquisa)
  }

  // Verificar se uma receita é favorita
  function ehFavorito(id) {
    return favoritos.some(
      receita => receita.idMeal === id
    )
  }

  // Adicionar ou remover favoritos
  function alternarFavorito(receita) {
    if (ehFavorito(receita.idMeal)) {
      setFavoritos(
        favoritos.filter(
          item => item.idMeal !== receita.idMeal
        )
      )
    } else {
      setFavoritos([...favoritos, receita])
    }
  }

  // Lista que será apresentada
  const receitasVisiveis = soFavoritos
    ? favoritos
    : receitas

  return (
    <div className="min-h-screen flex flex-col">

      {/* Cabeçalho */}
      <Cabecalho
        totalFavoritos={favoritos.length}
      />

      <main className="max-w-6xl w-full mx-auto p-6 flex-1">

        {/* Pesquisa */}
        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row gap-3 mb-6"
        >
          <label htmlFor="pesquisa" className="sr-only">
            Pesquisar receitas
          </label>

          <input
            id="pesquisa"
            type="search"
            value={pesquisa}
            onChange={(evento) => setPesquisa(evento.target.value)}
            placeholder="Ex.: pizza, chicken, pasta..."
            className="flex-1 border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-orange-500 outline-none"
          />

          <button
            type="submit"
            className="bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700"
          >
            Procurar
          </button>
        </form>

        {/* Botão favoritos */}
        <button
          type="button"
          onClick={() => setSoFavoritos(!soFavoritos)}
          className="bg-gray-800 text-white px-5 py-2 rounded-lg mb-6 hover:bg-gray-700"
        >
          {soFavoritos
            ? 'Mostrar todos'
            : 'Só favoritos'}
        </button>

        {/* Mensagem de carregamento */}
        {carregando && (
          <p role="status" className="text-center text-lg p-6">
            A carregar...
          </p>
        )}

        {/* Mensagem de erro */}
        {erro && (
          <p role="alert" className="text-center text-red-600 p-6">
            {erro}
          </p>
        )}

        {/* Mensagem sem resultados */}
        {!carregando && !erro && receitasVisiveis.length === 0 && (
          <p className="text-center text-gray-600 p-6">
            {soFavoritos
              ? 'Ainda não tens receitas favoritas.'
              : 'Nenhuma receita encontrada.'}
          </p>
        )}

        {/* Lista de cartões */}
        {!carregando && !erro && receitasVisiveis.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

            {receitasVisiveis.map((receita) => (
              <Cartao
                key={receita.idMeal}
                receita={receita}
                favorito={ehFavorito(receita.idMeal)}
                onFavorito={alternarFavorito}
              />
            ))}

          </div>
        )}

      </main>

      {/* Rodapé */}
      <footer className="bg-gray-800 text-white text-center p-5">
        <p>
          © 2026 Receitas do Mundo | Projeto Final React
        </p>
      </footer>

    </div>
  )
}

export default App
