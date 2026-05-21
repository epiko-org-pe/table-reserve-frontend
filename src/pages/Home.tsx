import { Link } from 'react-router-dom';

export default function Home() {
  return (
    <div className="text-center py-16">
      <h1 className="text-4xl font-bold text-gray-900 mb-4">Reserva tu Mesa</h1>
      <p className="text-lg text-gray-600 mb-8 max-w-xl mx-auto">
        Encuentra los mejores restaurantes y reserva tu mesa en segundos.
      </p>
      <Link
        to="/restaurants"
        className="bg-indigo-600 text-white px-8 py-3 rounded-lg text-lg hover:bg-indigo-700"
      >
        Ver Restaurantes
      </Link>
    </div>
  );
}
