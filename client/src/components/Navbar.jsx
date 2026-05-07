import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { FiLogOut, FiMoon, FiSun } from 'react-icons/fi';

const Navbar = ({ toggleDarkMode, isDarkMode }) => {
  const { user, logout } = useAuth();

  return (
    <nav className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 h-16 flex items-center justify-between px-6 z-10 w-full fixed top-0">
      <div className="flex items-center">
        <Link to="/dashboard" className="text-xl font-bold text-primary-600 dark:text-primary-400">TeamTask</Link>
      </div>
      <div className="flex items-center space-x-4">
        <button onClick={toggleDarkMode} className="p-2 text-gray-500 hover:text-gray-900 dark:text-gray-400 dark:hover:text-white rounded-full">
          {isDarkMode ? <FiSun size={20} /> : <FiMoon size={20} />}
        </button>
        {user && (
          <div className="flex items-center space-x-3">
            <img src={user.avatar} alt={user.name} className="w-8 h-8 rounded-full border border-gray-300 dark:border-gray-600" />
            <span className="hidden md:block text-sm font-medium dark:text-white">{user.name}</span>
            <button onClick={logout} className="p-2 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 rounded-full">
              <FiLogOut size={20} />
            </button>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;
