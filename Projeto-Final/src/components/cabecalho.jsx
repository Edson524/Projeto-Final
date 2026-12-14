
function Cabecalho({ totalFavoritos }) {
  return (
    <header className="bg-orange-600 text-white p-6 shadow-md">
      <div className="max-w-6xl mx-auto text-center">

        <h1 className="text-3xl font-bold">
         Receitas do Mundo
        </h1>

        <p className="mt-2 text-orange-100">
          Descobre sabores incríveis de todo o mundo!
        </p>

        <p className="mt-3 font-semibold">
          Favoritos: {totalFavoritos}
        </p>

      </div>
    </header>
  )
}

export default Cabecalho
