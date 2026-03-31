import { useState, useEffect } from 'react';
import { bookingsApi } from '../services/api';
import { formatPrice } from '../components/VehicleCard';
import { ShoppingBag, Loader2, CheckCircle, Calendar, Mail, Phone, User } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function BookingsPage() {
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    bookingsApi.getAll().then((res) => setBookings(res.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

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
        <h1 className="text-3xl font-extrabold text-gray-900">My Bookings</h1>
        <p className="text-gray-500 mt-1">{bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}</p>
      </div>

      {bookings.length === 0 ? (
        <div className="text-center py-32">
          <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-500">No bookings yet</h3>
          <p className="text-gray-400 text-sm mt-1 mb-6">Book your dream vehicle today</p>
          <Link to="/" className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition">
            Browse Catalog
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => (
            <div key={booking.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden hover:shadow-md transition">
              <div className="flex flex-col sm:flex-row">
                <Link to={`/vehicles/${booking.vehicle_id}`} className="sm:w-48 h-36 sm:h-auto bg-gray-100 flex-shrink-0">
                  <img
                    src={booking.thumbnail_url || booking.image_url}
                    alt={`${booking.brand} ${booking.name}`}
                    className="w-full h-full object-cover"
                    onError={(e) => { e.target.src = `https://placehold.co/200x150/e2e8f0/64748b?text=${booking.brand}`; }}
                  />
                </Link>
                <div className="flex-1 p-5">
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-xs font-medium text-indigo-600 uppercase tracking-wider">{booking.brand}</p>
                      <Link to={`/vehicles/${booking.vehicle_id}`} className="text-lg font-bold text-gray-900 hover:text-indigo-600 transition">
                        {booking.name}
                      </Link>
                      <p className="text-lg font-extrabold text-gray-900 mt-1">{formatPrice(booking.price)}</p>
                    </div>
                    <span className="flex items-center gap-1.5 px-3 py-1 bg-green-50 text-green-700 rounded-full text-xs font-semibold">
                      <CheckCircle className="w-3.5 h-3.5" /> {booking.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 text-sm">
                    <div className="flex items-center gap-1.5 text-gray-500">
                      <User className="w-3.5 h-3.5" /> {booking.customer_name}
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-500">
                      <Mail className="w-3.5 h-3.5" /> {booking.customer_email}
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-500">
                      <Phone className="w-3.5 h-3.5" /> {booking.customer_phone}
                    </div>
                    <div className="flex items-center gap-1.5 text-gray-500">
                      <Calendar className="w-3.5 h-3.5" /> {new Date(booking.booking_date).toLocaleDateString()}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
