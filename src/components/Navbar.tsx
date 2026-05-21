import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white shadow-sm border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="text-xl font-bold text-indigo-600">
            ReservaMesas
          </Link>
          <div className="flex items-center gap-4">
            {user ? (
              <>
                <Link to="/restaurants" className="text-gray-700 hover:text-indigo-600">
                  Restaurantes
                </Link>
                {user.role === 'ADMIN' ? (
                  <Link to="/admin" className="text-gray-700 hover:text-indigo-600">
                    Panel Admin
                  </Link>
                ) : (
                  <Link to="/my-reservations" className="text-gray-700 hover:text-indigo-600">
                    Mis Reservas
                  </Link>
                )}
                <span className="text-sm text-gray-500">{user.name}</span>
                <button
                  onClick={logout}
                  className="bg-red-500 text-white px-3 py-1.5 rounded text-sm hover:bg-red-600"
                >
                  Salir
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-gray-700 hover:text-indigo-600">
                  Iniciar Sesión
                </Link>
                <Link
                  to="/register"
                  className="bg-indigo-600 text-white px-4 py-2 rounded text-sm hover:bg-indigo-700"
                >
                  Registrarse
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
