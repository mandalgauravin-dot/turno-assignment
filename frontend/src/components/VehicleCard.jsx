import { Link } from 'react-router-dom';
import { Heart, Fuel, Calendar, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';

function formatPrice(price) {
  if (price >= 10000000) return `₹${(price / 10000000).toFixed(2)} Cr`;
  if (price >= 100000) return `₹${(price / 100000).toFixed(2)} L`;
  return `₹${price.toLocaleString('en-IN')}`;
}

const fuelColors = {
  Petrol: 'bg-amber-100 text-amber-800',
  Diesel: 'bg-gray-100 text-gray-800',
  Electric: 'bg-green-100 text-green-800',
  Hybrid: 'bg-blue-100 text-blue-800',
};

export default function VehicleCard({ vehicle }) {
  const { toggleBookmark, isBookmarked } = useApp();
  const bookmarked = isBookmarked(vehicle.id);

  const handleBookmark = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    try {
      await toggleBookmark(vehicle.id);
    } catch {
      // silent
    }
  };

  return (
    <Link to={`/vehicles/${vehicle.id}`} className="group block">
      <div className="bg-white rounded-2xl overflow-hidden shadow-sm border border-gray-100 hover:shadow-lg hover:border-gray-200 transition-all duration-300 h-full flex flex-col">
        <div className="relative aspect-[16/10] overflow-hidden bg-gray-100">
          <img
            src={vehicle.thumbnail_url || vehicle.image_url}
            alt={`${vehicle.brand} ${vehicle.name}`}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              e.target.src = `https://placehold.co/400x250/e2e8f0/64748b?text=${vehicle.brand}+${vehicle.name}`;
            }}
          />
          <button
            onClick={handleBookmark}
            className="absolute top-3 right-3 w-9 h-9 rounded-full bg-white/90 backdrop-blur-sm flex items-center justify-center shadow-md hover:scale-110 transition-transform"
          >
            <Heart
              className={`w-4.5 h-4.5 transition-colors ${
                bookmarked ? 'fill-red-500 text-red-500' : 'text-gray-400'
              }`}
            />
          </button>
          <span className={`absolute top-3 left-3 px-2.5 py-1 rounded-full text-xs font-semibold ${fuelColors[vehicle.fuel_type] || 'bg-gray-100 text-gray-800'}`}>
            {vehicle.fuel_type}
          </span>
        </div>

        <div className="p-4 flex-1 flex flex-col">
          <div className="mb-1">
            <p className="text-xs font-medium text-indigo-600 uppercase tracking-wider">{vehicle.brand}</p>
            <h3 className="text-lg font-bold text-gray-900 mt-0.5">{vehicle.name}</h3>
          </div>

          <div className="flex items-center gap-3 text-xs text-gray-500 mt-2 mb-3">
            <span className="flex items-center gap-1"><Fuel className="w-3.5 h-3.5" />{vehicle.mileage || vehicle.fuel_type}</span>
            <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" />{vehicle.year}</span>
            <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5" />{vehicle.seating_capacity}</span>
          </div>

          <div className="mt-auto pt-3 border-t border-gray-100 flex items-center justify-between">
            <span className="text-lg font-extrabold text-gray-900">{formatPrice(vehicle.price)}</span>
            <span className="text-xs font-medium text-indigo-600 group-hover:text-indigo-700 transition-colors">
              View Details →
            </span>
          </div>
        </div>
      </div>
    </Link>
  );
}

export { formatPrice, fuelColors };
