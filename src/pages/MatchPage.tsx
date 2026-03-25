import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { db } from '../services/db';
import type { User, Need, Availability } from '../services/db';
import { Search, MapPin, Clock, Calendar, Check, ArrowLeft } from 'lucide-react';

interface MatchedHelper {
  user: User;
  availability: Availability;
}

export const MatchPage = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [need, setNeed] = useState<Need | null>(null);
  const [matches, setMatches] = useState<MatchedHelper[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const currentUser = db.getCurrentUser();
    if (!currentUser || currentUser.role !== 'needer') {
      navigate('/');
      return;
    }

    const allNeeds = db.getNeeds();
    const currentNeed = allNeeds.find(n => n.id === id);

    if (!currentNeed || currentNeed.neederId !== currentUser.id) {
      navigate('/needs');
      return;
    }

    setNeed(currentNeed);

    if (currentNeed.assignedHelperId) {
      setLoading(false);
      return;
    }

    // Match algorithm:
    // 1. Same date
    // 2. Need time is between availability start and end time
    // 3. Location is case-insensitive substring match
    const users = db.getUsers();
    const allAvails = db.getAvailabilities();

    const potentialMatches = allAvails.filter(avail => {
      if (avail.date !== currentNeed.date) return false;

      const isTimeValid = currentNeed.time >= avail.startTime && currentNeed.time <= avail.endTime;
      if (!isTimeValid) return false;

      const locMatch = avail.location.toLowerCase().includes(currentNeed.location.toLowerCase()) ||
                       currentNeed.location.toLowerCase().includes(avail.location.toLowerCase());
      if (!locMatch) return false;

      return true;
    });

    const enrichedMatches = potentialMatches.map(avail => {
      const user = users.find(u => u.id === avail.helperId);
      return {
        user: user!,
        availability: avail
      };
    }).filter(m => m.user); // Ensure user exists

    setMatches(enrichedMatches);
    setLoading(false);
  }, [id, navigate]);

  const handleSelectHelper = (helperId: string) => {
    if (!need) return;

    const updatedNeed = { ...need, assignedHelperId: helperId };
    db.updateNeed(updatedNeed);
    setNeed(updatedNeed);

    alert("Helper successfully assigned!");
    navigate('/needs');
  };

  if (loading) return <div className="text-center py-12 text-gray-500">Searching for helpers...</div>;
  if (!need) return null;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-6 flex items-center justify-between">
        <Link to="/needs" className="inline-flex items-center text-blue-600 hover:text-blue-800 font-medium">
          <ArrowLeft size={16} className="mr-1" /> Back to Dashboard
        </Link>
        <h2 className="text-2xl font-bold text-gray-800 flex items-center">
          <Search className="mr-2 text-blue-600" />
          Find Helpers
        </h2>
      </div>

      <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 mb-8">
        <h3 className="text-lg font-semibold text-gray-800 border-b pb-2 mb-4">Request Details</h3>
        <p className="text-gray-700 mb-4 whitespace-pre-wrap">{need.description}</p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm text-gray-600">
          <div className="flex items-center">
            <Calendar size={18} className="mr-2 text-blue-500" />
            <span className="font-medium">{new Date(need.date).toLocaleDateString()}</span>
          </div>
          <div className="flex items-center">
            <Clock size={18} className="mr-2 text-blue-500" />
            <span className="font-medium">{need.time}</span>
          </div>
          <div className="flex items-center">
            <MapPin size={18} className="mr-2 text-blue-500" />
            <span className="font-medium">{need.location}</span>
          </div>
        </div>
      </div>

      {need.assignedHelperId ? (
        <div className="bg-green-50 p-8 rounded-xl border border-green-200 text-center">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-green-100 mb-4">
            <Check size={32} className="text-green-600" />
          </div>
          <h3 className="text-xl font-bold text-green-800 mb-2">Helper Assigned!</h3>
          <p className="text-green-700">You have already selected a helper for this request.</p>
        </div>
      ) : (
        <div>
          <h3 className="text-xl font-bold text-gray-800 mb-4">Available Helpers ({matches.length})</h3>

          {matches.length === 0 ? (
            <div className="bg-yellow-50 p-8 rounded-xl border border-yellow-200 text-center">
              <p className="text-yellow-800 font-medium text-lg mb-2">No exact matches found right now.</p>
              <p className="text-yellow-700">Check back later or try adjusting your preferred time or location in a new request.</p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">
              {matches.map((match) => (
                <div key={match.availability.id} className="bg-white p-5 rounded-lg shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                  <div className="flex items-center mb-4">
                    <div className="w-12 h-12 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold text-xl mr-4 uppercase">
                      {match.user.name.charAt(0)}
                    </div>
                    <div>
                      <h4 className="font-bold text-lg text-gray-800">{match.user.name}</h4>
                      <span className="text-xs font-medium bg-blue-100 text-blue-800 px-2 py-0.5 rounded-full">Helper</span>
                    </div>
                  </div>

                  <div className="space-y-2 mb-6 text-sm text-gray-600 border-t border-b py-3">
                    <p className="flex items-center">
                      <Clock size={16} className="mr-2 text-gray-400" />
                      Available: {match.availability.startTime} - {match.availability.endTime}
                    </p>
                    <p className="flex items-center">
                      <MapPin size={16} className="mr-2 text-gray-400" />
                      Area: {match.availability.location}
                    </p>
                  </div>

                  <button
                    onClick={() => handleSelectHelper(match.user.id)}
                    className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-semibold rounded-md shadow-sm transition-colors flex items-center justify-center"
                  >
                    Select this Helper
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
