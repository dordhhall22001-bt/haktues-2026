import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../services/db';
import { Heart, HandHelping } from 'lucide-react';

export const Home = () => {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [role, setRole] = useState<'helper' | 'needer' | null>(null);

  useEffect(() => {
    const user = db.getCurrentUser();
    if (user) {
      navigate(user.role === 'helper' ? '/helper' : '/needs');
    }
  }, [navigate]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !role) return;

    const users = db.getUsers();
    let user = users.find(u => u.name === name && u.role === role);

    if (!user) {
      user = {
        id: crypto.randomUUID(),
        name,
        role,
      };
      db.saveUser(user);
    }

    db.setCurrentUser(user);
    navigate(role === 'helper' ? '/helper' : '/needs');
  };

  return (
    <div className="flex justify-center items-center h-full">
      <div className="bg-white p-8 rounded-xl shadow-lg max-w-md w-full">
        <h1 className="text-3xl font-bold text-center mb-6 text-gray-800">Welcome</h1>
        <p className="text-center text-gray-600 mb-8">
          Join our community to help or receive help.
        </p>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Your Name</label>
            <input
              type="text"
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              placeholder="Enter your name"
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <button
              type="button"
              className={`flex flex-col items-center justify-center p-4 border-2 rounded-lg transition-all ${
                role === 'needer' ? 'border-blue-500 bg-blue-50' : 'border-gray-200 hover:border-blue-300'
              }`}
              onClick={() => setRole('needer')}
            >
              <Heart className={`mb-2 ${role === 'needer' ? 'text-blue-500' : 'text-gray-400'}`} size={32} />
              <span className="font-medium text-gray-800">I need help</span>
            </button>
            <button
              type="button"
              className={`flex flex-col items-center justify-center p-4 border-2 rounded-lg transition-all ${
                role === 'helper' ? 'border-green-500 bg-green-50' : 'border-gray-200 hover:border-green-300'
              }`}
              onClick={() => setRole('helper')}
            >
              <HandHelping className={`mb-2 ${role === 'helper' ? 'text-green-500' : 'text-gray-400'}`} size={32} />
              <span className="font-medium text-gray-800">I want to help</span>
            </button>
          </div>

          <button
            type="submit"
            disabled={!name || !role}
            className="w-full py-3 px-4 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Continue
          </button>
        </form>
      </div>
    </div>
  );
};
