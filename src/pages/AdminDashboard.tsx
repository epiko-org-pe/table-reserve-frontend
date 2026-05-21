import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';

interface Restaurant {
  id: number;
  name: string;
}

interface Reservation {
  id: number;
  date: string;
  time: string;
  status: string;
  user: { name: string; email: string };
  table: { capacity: number };
}

export default function AdminDashboard() {
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<number | null>(null);
  const queryClient = useQueryClient();

  const { data: restaurants } = useQuery<Restaurant[]>({
    queryKey: ['restaurants'],
    queryFn: async () => {
      const { data } = await api.get('/restaurants');
      return data;
    },
  });

  const { data: reservations, isLoading } = useQuery<Reservation[]>({
    queryKey: ['reservations', 'admin', selectedRestaurantId],
    enabled: !!selectedRestaurantId,
    queryFn: async () => {
      const { data } = await api.get(`/reservations/restaurant/${selectedRestaurantId}`);
      return data;
    },
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: number; status: string }) => {
      await api.patch(`/reservations/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations', 'admin'] });
    },
  });

  return (
    <div>
      <h1 className="text-2xl font-bold mb-6">Panel de Administración</h1>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Seleccionar Restaurante</label>
        <select
          value={selectedRestaurantId ?? ''}
          onChange={(e) => setSelectedRestaurantId(Number(e.target.value) || null)}
          className="border rounded px-3 py-2 w-full max-w-xs"
        >
          <option value="">-- Selecciona --</option>
          {restaurants?.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </select>
      </div>

      {selectedRestaurantId && (
        <>
          {isLoading ? (
            <p>Cargando reservas...</p>
          ) : reservations?.length === 0 ? (
            <p className="text-gray-500">No hay reservas para este restaurante.</p>
          ) : (
            <div className="space-y-4">
              {reservations?.map((r) => (
                <div key={r.id} className="bg-white rounded-lg shadow p-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-semibold">
                        {r.user.name} ({r.user.email})
                      </p>
                      <p className="text-sm text-gray-600">
                        {r.date} a las {r.time} - Mesa para {r.table.capacity}
                      </p>
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 rounded text-xs font-medium ${
                          r.status === 'PENDING'
                            ? 'bg-yellow-100 text-yellow-700'
                            : r.status === 'CONFIRMED'
                            ? 'bg-green-100 text-green-700'
                            : 'bg-red-100 text-red-700'
                        }`}
                      >
                        {r.status === 'PENDING' ? 'Pendiente' : r.status === 'CONFIRMED' ? 'Confirmada' : 'Cancelada'}
                      </span>
                    </div>
                    {r.status === 'PENDING' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => updateStatusMutation.mutate({ id: r.id, status: 'CONFIRMED' })}
                          className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
                        >
                          Confirmar
                        </button>
                        <button
                          onClick={() => updateStatusMutation.mutate({ id: r.id, status: 'CANCELLED' })}
                          className="bg-red-500 text-white px-3 py-1 rounded text-sm hover:bg-red-600"
                        >
                          Cancelar
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}
    </div>
  );
}
