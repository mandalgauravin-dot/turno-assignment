import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { vehiclesApi } from '../services/api';
import { useApp } from '../context/AppContext';
import BookingModal from '../components/BookingModal';
import { formatPrice } from '../components/VehicleCard';
import { Heart, ArrowLeft, Fuel, Gauge, Settings2, Users, Calendar, Palette, Zap, Loader2 } from 'lucide-react';

export default function VehicleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toggleBookmark, isBookmarked } = useApp();
  const [vehicle, setVehicle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showBooking, setShowBooking] = useState(false);

  useEffect(() => {
    setLoading(true);
    vehiclesApi.getById(id).then(setVehicle).catch(() => navigate('/')).finally(() => setLoading(false));
  }, [id, navigate]);

  if (loading || !vehicle) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  const bookmarked = isBookmarked(vehicle.id);

  const specs = [
    { icon: Fuel, label: 'Fuel Type', value: vehicle.fuel_type },
    { icon: Zap, label: 'Horsepower', value: `${vehicle.horsepower} HP` },
    { icon: Gauge, label: 'Mileage', value: vehicle.mileage },
    { icon: Settings2, label: 'Transmission', value: vehicle.transmission },
    { icon: Users, label: 'Seating', value: `${vehicle.seating_capacity} Seats` },
    { icon: Calendar, label: 'Year', value: vehicle.year },
    { icon: Palette, label: 'Color', value: vehicle.color },
  ].filter((s) => s.value && s.value !== '0 HP');

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-gray-500 hover:text-gray-900 mb-6 transition">
        <ArrowLeft className="w-4 h-4" /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image */}
        <div className="rounded-2xl overflow-hidden bg-gray-100 aspect-[4/3]">
          <img
            src={vehicle.image_url}
            alt={`${vehicle.brand} ${vehicle.name}`}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = `https://placehold.co/800x600/e2e8f0/64748b?text=${vehicle.brand}+${vehicle.name}`; }}
          />
        </div>

        {/* Info */}
        <div>
          <p className="text-sm font-medium text-indigo-600 uppercase tracking-wider">{vehicle.brand}</p>
          <h1 className="text-3xl font-extrabold text-gray-900 mt-1">{vehicle.name}</h1>
          <p className="text-3xl font-extrabold text-indigo-600 mt-3">{formatPrice(vehicle.price)}</p>

          <p className="text-gray-600 mt-6 leading-relaxed">{vehicle.description}</p>

          {/* Specs Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 mt-8">
            {specs.map(({ icon: Icon, label, value }) => (
              <div key={label} className="bg-gray-50 rounded-xl p-3">
                <div className="flex items-center gap-2 mb-1">
                  <Icon className="w-4 h-4 text-indigo-500" />
                  <span className="text-xs text-gray-500">{label}</span>
                </div>
                <p className="text-sm font-semibold text-gray-900">{value}</p>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex items-center gap-3 mt-8">
            <button
              onClick={() => setShowBooking(true)}
              className="flex-1 py-3.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition"
            >
              Book Now
            </button>
            <button
              onClick={() => toggleBookmark(vehicle.id)}
              className={`p-3.5 rounded-xl border-2 transition ${
                bookmarked
                  ? 'border-red-200 bg-red-50 text-red-500'
                  : 'border-gray-200 hover:border-gray-300 text-gray-400'
              }`}
            >
              <Heart className={`w-5 h-5 ${bookmarked ? 'fill-current' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {showBooking && (
        <BookingModal
          vehicle={vehicle}
          onClose={() => setShowBooking(false)}
          onSuccess={() => {
            setShowBooking(false);
            navigate('/bookings');
          }}
        />
      )}
    </div>
  );
}
