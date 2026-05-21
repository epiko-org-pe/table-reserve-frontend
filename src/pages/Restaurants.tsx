import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import api from '../api/client';

interface Restaurant {
  id: number;
  name: string;
  description: string;
  address: string;
  capacity: number;
}

export default function Restaurants() {
  const { data: restaurants, isLoading } = useQuery<Restaurant[]>({
    queryKey: ['restaurants'],
    queryFn: async () => {
      const { data } = await api.get('/restaurants');
      return data;
    },
  });

  if (isLoading) return <p className="text-center">Cargando restaurantes...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Restaurantes Disponibles</h1>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {restaurants?.map((r) => (
          <div key={r.id} className="bg-white rounded-lg shadow p-6">
            <h2 className="text-xl font-semibold text-gray-900">{r.name}</h2>
            <p className="text-gray-600 mt-2">{r.description}</p>
            <p className="text-gray-500 text-sm mt-2">{r.address}</p>
            <p className="text-gray-500 text-sm">Capacidad: {r.capacity} personas</p>
            <Link
              to={`/restaurants/${r.id}`}
              className="mt-4 inline-block bg-indigo-600 text-white px-4 py-2 rounded text-sm hover:bg-indigo-700"
            >
              Reservar
            </Link>
          </div>
        ))}
      </div>
    </div>
  );
}
