
import { useState, useEffect } from 'react'
import Cabecalho from './components/cabecalho'
import Cartao from './components/cartao'

function App() {
  const [receitas, setReceitas] = useState([])
  const [favoritos, setFavoritos] = useState([])
  const [pesquisa, setPesquisa] = useState('')
  const [soFavoritos, setSoFavoritos] = useState(false)
  const [carregando, setCarregando] = useState(false)
  const [erro, setErro] = useState('')

  // Buscar receitas na API
  async function buscarReceitas(termo) {
    setCarregando(true)
    setErro('')

    try {
      const resposta = await fetch(
        `https://www.themealdb.com/api/json/v1/1/search.php?s=${encodeURIComponent(termo)}`
      )

      if (!resposta.ok) {
        throw new Error('Erro ao comunicar com a API.')
      }

      const dados = await resposta.json()

      setReceitas(dados.meals || [])

    } catch (error) {
      setErro('Não foi possível carregar as receitas.')
      setReceitas([])

    } finally {
      setCarregando(false)
    }
  }

  // Carregamento inicial
  useEffect(() => {
    buscarReceitas('chicken')
  }, [])

  // Pesquisa
  function handleSearch(e) {
    e.preventDefault()
    setSoFavoritos(false)
    buscarReceitas(pesquisa)
  }

  // Adicionar ou remover favoritos
  function alternarFavorito(receita) {
    const jaExiste = favoritos.some(
      item => item.idMeal === receita.idMeal
    )

    if (jaExiste) {
      setFavoritos(
        favoritos.filter(
          item => item.idMeal !== receita.idMeal
        )
      )
    } else {
      setFavoritos([...favoritos, receita])
    }
  }

  // Mostrar receitas ou favoritos
  const receitasVisiveis = soFavoritos
    ? favoritos
    : receitas

  return (
    <div className="min-h-screen">

      <Cabecalho totalFavoritos={favoritos.length} />

      <main className="max-w-6xl mx-auto p-6">

        {}
        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row gap-3 mb-6"
        >
          <label htmlFor="pesquisa" className="sr-only">
            Pesquisar receitas
          </label>

          <input
            id="pesquisa"
            type="text"
            value={pesquisa}
            onChange={(e) => setPesquisa(e.target.value)}
            placeholder="Pesquisar uma receita..."
            className="flex-1 border border-gray-300 rounded-lg p-3 outline-none focus:ring-2 focus:ring-orange-500"
          />

          <button
            type="submit"
            className="bg-orange-600 text-white px-6 py-3 rounded-lg hover:bg-orange-700"
          >
            Procurar
          </button>
        </form>

        {}
        <button
          onClick={() => setSoFavoritos(!soFavoritos)}
          className="bg-gray-800 text-white px-5 py-2 rounded-lg mb-6 hover:bg-gray-700"
        >
          {soFavoritos ? 'Mostrar todos' : 'Só favoritos'}
        </button>

        {}
        {carregando && (
          <p className="text-center text-lg">
            A carregar...
          </p>
        )}

        {}
        {erro && (
          <p role="alert" className="text-center text-red-600">
            {erro}
          </p>
        )}

        {}
        {!carregando && !erro && receitasVisiveis.length === 0 && (
          <p className="text-center text-gray-600 text-lg">
            {soFavoritos
              ? 'Ainda não tens receitas favoritas.'
              : 'Nenhuma receita encontrada.'}
          </p>
        )}

        {}
        {!carregando && !erro && receitasVisiveis.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">

            {receitasVisiveis.map((receita) => (
              <Cartao
                key={receita.idMeal}
                receita={receita}
                favorito={favoritos.some(
                  item => item.idMeal === receita.idMeal
                )}
                onFavorito={alternarFavorito}
              />
            ))}

          </div>
        )}

      </main>

      <footer className="bg-gray-800 text-white text-center p-5 mt-10">
        <p>© 2026 Receitas do Mundo | Projeto Final React</p>
      </footer>

    </div>
  )
}

export default App
