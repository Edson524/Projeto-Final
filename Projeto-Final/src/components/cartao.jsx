
function Cartao({ receita, favorito, onFavorito }) {
  return (
    <article className="bg-white rounded-xl shadow-md overflow-hidden border border-orange-100">

      <img
        src={receita.strMealThumb}
        alt={receita.strMeal}
        className="w-full h-52 object-cover"
      />

      <div className="p-4">

        <h2 className="text-xl font-bold text-gray-800">
          {receita.strMeal}
        </h2>

        <p className="text-gray-600 mt-2">
          Categoria: {receita.strCategory || 'Não disponível'}
        </p>

        <p className="text-gray-600 mt-1">
          Origem: {receita.strArea || 'Não disponível'}
        </p>

        <button
          type="button"
          onClick={() => onFavorito(receita)}
          aria-pressed={favorito}
          className={`mt-4 w-full py-2 rounded-lg text-white font-semibold ${
            favorito
              ? 'bg-green-600 hover:bg-green-700'
              : 'bg-orange-500 hover:bg-orange-600'
          }`}
        >
          {favorito ? 'Guardado' : 'Guardar'}
        </button>

      </div>
    </article>
  )
}

export default Cartao
