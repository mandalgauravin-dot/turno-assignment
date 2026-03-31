import { useState } from 'react';
import { X, CheckCircle, Loader2 } from 'lucide-react';
import { bookingsApi } from '../services/api';

export default function BookingModal({ vehicle, onClose, onSuccess }) {
  const [form, setForm] = useState({ customer_name: '', customer_email: '', customer_phone: '' });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const validate = () => {
    const errs = {};
    if (!form.customer_name.trim()) errs.customer_name = 'Name is required';
    if (!form.customer_email.trim()) errs.customer_email = 'Email is required';
    else if (!/\S+@\S+\.\S+/.test(form.customer_email)) errs.customer_email = 'Invalid email';
    if (!form.customer_phone.trim()) errs.customer_phone = 'Phone is required';
    else if (!/^\d{10}$/.test(form.customer_phone.replace(/\D/g, ''))) errs.customer_phone = 'Enter a valid 10-digit phone';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await bookingsApi.create({ vehicle_id: vehicle.id, ...form });
      setSuccess(true);
      setTimeout(() => {
        onSuccess?.();
      }, 1500);
    } catch {
      setErrors({ form: 'Failed to book. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-gray-900">Book Vehicle</h2>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-gray-100 transition">
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {success ? (
            <div className="text-center py-8">
              <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
              <h3 className="text-lg font-bold text-gray-900 mb-2">Booking Confirmed!</h3>
              <p className="text-gray-500 text-sm">
                Your booking for <strong>{vehicle.brand} {vehicle.name}</strong> has been confirmed.
              </p>
              <p className="text-gray-400 text-xs mt-2">Redirecting to your bookings...</p>
            </div>
          ) : (
            <>
              <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl mb-6">
                <img
                  src={vehicle.thumbnail_url || vehicle.image_url}
                  alt={vehicle.name}
                  className="w-16 h-12 object-cover rounded-lg"
                  onError={(e) => { e.target.src = `https://placehold.co/64x48/e2e8f0/64748b?text=${vehicle.brand}`; }}
                />
                <div>
                  <p className="text-sm font-semibold text-gray-900">{vehicle.brand} {vehicle.name}</p>
                  <p className="text-xs text-gray-500">{vehicle.year} · {vehicle.fuel_type}</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    value={form.customer_name}
                    onChange={(e) => setForm({ ...form, customer_name: e.target.value })}
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${errors.customer_name ? 'border-red-300' : 'border-gray-200'}`}
                    placeholder="John Doe"
                  />
                  {errors.customer_name && <p className="text-xs text-red-500 mt-1">{errors.customer_name}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={form.customer_email}
                    onChange={(e) => setForm({ ...form, customer_email: e.target.value })}
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${errors.customer_email ? 'border-red-300' : 'border-gray-200'}`}
                    placeholder="john@example.com"
                  />
                  {errors.customer_email && <p className="text-xs text-red-500 mt-1">{errors.customer_email}</p>}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <input
                    type="tel"
                    value={form.customer_phone}
                    onChange={(e) => setForm({ ...form, customer_phone: e.target.value })}
                    className={`w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${errors.customer_phone ? 'border-red-300' : 'border-gray-200'}`}
                    placeholder="9876543210"
                  />
                  {errors.customer_phone && <p className="text-xs text-red-500 mt-1">{errors.customer_phone}</p>}
                </div>

                {errors.form && <p className="text-sm text-red-500 text-center">{errors.form}</p>}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:opacity-50 transition flex items-center justify-center gap-2"
                >
                  {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Booking...</> : 'Confirm Booking'}
                </button>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
