import { Link, useNavigate } from 'react-router-dom';
import { db } from '../services/db';
import { HeartHandshake, LogOut } from 'lucide-react';

export const Navbar = () => {
  const navigate = useNavigate();
  const user = db.getCurrentUser();

  const handleLogout = () => {
    db.setCurrentUser(null);
    navigate('/');
  };

  return (
    <nav className="bg-blue-600 text-white shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          <Link to="/" className="flex items-center space-x-2">
            <HeartHandshake size={28} />
            <span className="font-bold text-xl">HelpConnect</span>
          </Link>

          {user && (
            <div className="flex items-center space-x-4">
              <span className="text-sm font-medium">
                Hello, {user.name} ({user.role === 'helper' ? 'Helper' : 'Needs Help'})
              </span>
              <button
                onClick={handleLogout}
                className="p-2 hover:bg-blue-700 rounded-full transition-colors"
                title="Logout"
              >
                <LogOut size={20} />
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
};
