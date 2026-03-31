import { useApp } from '../context/AppContext';
import VehicleCard from '../components/VehicleCard';
import { Heart, Loader2 } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BookmarksPage() {
  const { bookmarks, loading } = useApp();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">My Wishlist</h1>
        <p className="text-gray-500 mt-1">
          {bookmarks.length} {bookmarks.length === 1 ? 'vehicle' : 'vehicles'} saved
        </p>
      </div>

      {bookmarks.length === 0 ? (
        <div className="text-center py-32">
          <Heart className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-500">Your wishlist is empty</h3>
          <p className="text-gray-400 text-sm mt-1 mb-6">Start bookmarking vehicles you love</p>
          <Link to="/" className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition">
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {bookmarks.map((b) => (
            <VehicleCard
              key={b.id}
              vehicle={{
                id: b.vehicle_id,
                brand: b.brand,
                name: b.name,
                price: b.price,
                fuel_type: b.fuel_type,
                thumbnail_url: b.thumbnail_url,
                image_url: b.image_url,
                year: b.year,
                color: b.color,
                mileage: '',
                seating_capacity: 5,
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
