import { useQuery } from '@tanstack/react-query';
import api from '../api/client';

interface Reservation {
  id: number;
  date: string;
  time: string;
  status: string;
  restaurant: { name: string; address: string };
  table: { capacity: number };
}

const statusColors: Record<string, string> = {
  PENDING: 'text-yellow-600 bg-yellow-50',
  CONFIRMED: 'text-green-600 bg-green-50',
  CANCELLED: 'text-red-600 bg-red-50',
};

export default function MyReservations() {
  const { data: reservations, isLoading } = useQuery<Reservation[]>({
    queryKey: ['reservations', 'mine'],
    queryFn: async () => {
      const { data } = await api.get('/reservations/mine');
      return data;
    },
  });

  if (isLoading) return <p className="text-center">Cargando reservas...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Mis Reservas</h1>
      {reservations?.length === 0 ? (
        <p className="text-gray-500">No tienes reservas aún.</p>
      ) : (
        <div className="space-y-4">
          {reservations?.map((r) => (
            <div key={r.id} className="bg-white rounded-lg shadow p-4 flex justify-between items-center">
              <div>
                <h3 className="font-semibold">{r.restaurant.name}</h3>
                <p className="text-sm text-gray-600">{r.restaurant.address}</p>
                <p className="text-sm text-gray-500">
                  {r.date} a las {r.time} - Mesa para {r.table.capacity} personas
                </p>
              </div>
              <span className={`px-3 py-1 rounded text-sm font-medium ${statusColors[r.status] || ''}`}>
                {r.status === 'PENDING' ? 'Pendiente' : r.status === 'CONFIRMED' ? 'Confirmada' : 'Cancelada'}
              </span>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
