import { useState, FormEvent } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '../api/client';
import { useAuth } from '../contexts/AuthContext';

interface Table {
  id: number;
  capacity: number;
  is_available: boolean;
}

interface Restaurant {
  id: number;
  name: string;
  description: string;
  address: string;
  capacity: number;
  tables: Table[];
}

export default function RestaurantDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [selectedTable, setSelectedTable] = useState<number | null>(null);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [error, setError] = useState('');

  const { data: restaurant, isLoading } = useQuery<Restaurant>({
    queryKey: ['restaurant', id],
    queryFn: async () => {
      const { data } = await api.get(`/restaurants/${id}`);
      return data;
    },
  });

  const reservationMutation = useMutation({
    mutationFn: async (body: { restaurant_id: number; table_id: number; date: string; time: string }) => {
      const { data } = await api.post('/reservations', body);
      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['reservations'] });
      navigate('/my-reservations');
    },
    onError: (err: any) => {
      setError(err.response?.data?.message || 'Error al crear la reserva');
    },
  });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!selectedTable || !date || !time) return;
    setError('');
    reservationMutation.mutate({
      restaurant_id: Number(id),
      table_id: selectedTable,
      date,
      time,
    });
  };

  if (isLoading) return <p className="text-center">Cargando...</p>;
  if (!restaurant) return <p className="text-center">Restaurante no encontrado</p>;

  if (!user) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold mb-4">{restaurant.name}</h1>
        <p className="text-gray-600">Debes iniciar sesión para reservar.</p>
        <button
          onClick={() => navigate('/login')}
          className="mt-4 bg-indigo-600 text-white px-6 py-2 rounded"
        >
          Iniciar Sesión
        </button>
      </div>
    );
  }

  return (
    <div>
      <h1 className="text-2xl font-bold mb-2">{restaurant.name}</h1>
      <p className="text-gray-600 mb-1">{restaurant.description}</p>
      <p className="text-gray-500 text-sm mb-6">{restaurant.address}</p>

      <form onSubmit={handleSubmit} className="bg-white p-6 rounded shadow max-w-lg">
        <h2 className="text-lg font-semibold mb-4">Nueva Reserva</h2>

        {error && <p className="text-red-500 mb-3">{error}</p>}

        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">Selecciona una mesa</label>
          <div className="grid grid-cols-2 gap-2">
            {restaurant.tables.map((table) => (
              <button
                key={table.id}
                type="button"
                disabled={!table.is_available}
                onClick={() => setSelectedTable(table.id)}
                className={`p-3 rounded border text-sm ${
                  selectedTable === table.id
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : table.is_available
                    ? 'border-gray-300 hover:border-indigo-400'
                    : 'border-gray-200 bg-gray-50 text-gray-400 cursor-not-allowed'
                }`}
              >
                Mesa {table.id} ({table.capacity} pers.)
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Fecha</label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              required
              className="w-full border rounded px-3 py-2"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Hora</label>
            <input
              type="time"
              value={time}
              onChange={(e) => setTime(e.target.value)}
              required
              className="w-full border rounded px-3 py-2"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={reservationMutation.isPending || !selectedTable}
          className="w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700 disabled:bg-gray-400"
        >
          {reservationMutation.isPending ? 'Reservando...' : 'Confirmar Reserva'}
        </button>
      </form>
    </div>
  );
}
