import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db } from '../services/db';
import type { User, Need } from '../services/db';
import { FileText, MapPin, Calendar, Clock, CheckCircle2 } from 'lucide-react';

export const NeedsDashboard = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);
  const [needs, setNeeds] = useState<Need[]>([]);

  const [description, setDescription] = useState('');
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [location, setLocation] = useState('');

  useEffect(() => {
    const currentUser = db.getCurrentUser();
    if (!currentUser || currentUser.role !== 'needer') {
      navigate('/');
      return;
    }
    setUser(currentUser);
    loadNeeds(currentUser.id);
  }, [navigate]);

  const loadNeeds = (userId: string) => {
    const all = db.getNeeds();
    setNeeds(all.filter(n => n.neederId === userId).sort((a, b) => {
      return new Date(b.date + 'T' + b.time).getTime() - new Date(a.date + 'T' + a.time).getTime();
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !description || !date || !time || !location) return;

    const newNeed: Need = {
      id: crypto.randomUUID(),
      neederId: user.id,
      description: description.trim(),
      date,
      time,
      location: location.trim(),
    };

    db.saveNeed(newNeed);
    loadNeeds(user.id);

    // Reset form
    setDescription('');
    setDate('');
    setTime('');
    setLocation('');
  };

  const findHelper = (needId: string) => {
    navigate(`/match/${needId}`);
  };

  if (!user) return null;

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center">
          <FileText className="mr-2 text-blue-600" />
          Post a New Request
        </h2>

        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">What do you need help with?</label>
            <textarea
              required
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
              placeholder="E.g., Grocery shopping, reading documents, mobility assistance..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Date</label>
            <div className="relative">
              <Calendar className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="date"
                required
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                value={date}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Preferred Time</label>
            <div className="relative">
              <Clock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="time"
                required
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                value={time}
                onChange={(e) => setTime(e.target.value)}
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
            <div className="relative">
              <MapPin className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
              <input
                type="text"
                required
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                placeholder="Where do you need the help?"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
              />
            </div>
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="submit"
              className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md shadow-sm transition-colors"
            >
              Post Request
            </button>
          </div>
        </form>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
        <h3 className="text-xl font-bold text-gray-800 mb-4">Your Requests</h3>

        {needs.length === 0 ? (
          <p className="text-gray-500 text-center py-8 bg-gray-50 rounded-lg">
            You haven't posted any requests yet.
          </p>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {needs.map((need) => (
              <div key={need.id} className="border border-gray-200 rounded-lg p-5 flex flex-col h-full hover:shadow-md transition-shadow bg-gray-50">
                <div className="flex-1 mb-4">
                  <div className="flex justify-between items-start mb-2">
                    <h4 className="font-semibold text-lg text-gray-800 line-clamp-2" title={need.description}>
                      {need.description}
                    </h4>
                    {need.assignedHelperId && (
                      <span className="inline-flex items-center text-xs font-medium bg-green-100 text-green-800 px-2 py-1 rounded-full">
                        <CheckCircle2 size={12} className="mr-1" /> Assigned
                      </span>
                    )}
                  </div>

                  <div className="space-y-2 mt-4 text-sm text-gray-600">
                    <p className="flex items-center">
                      <Calendar size={16} className="mr-2 text-gray-400" />
                      {new Date(need.date).toLocaleDateString()}
                    </p>
                    <p className="flex items-center">
                      <Clock size={16} className="mr-2 text-gray-400" />
                      {need.time}
                    </p>
                    <p className="flex items-start">
                      <MapPin size={16} className="mr-2 text-gray-400 mt-0.5 shrink-0" />
                      <span className="line-clamp-2">{need.location}</span>
                    </p>
                  </div>
                </div>

                {!need.assignedHelperId && (
                  <button
                    onClick={() => findHelper(need.id)}
                    className="w-full py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 border border-blue-200 font-medium rounded transition-colors"
                  >
                    Find a Helper
                  </button>
                )}
                {need.assignedHelperId && (
                  <div className="text-sm font-medium text-center py-2 bg-green-50 border border-green-200 text-green-700 rounded">
                    Helper secured!
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
