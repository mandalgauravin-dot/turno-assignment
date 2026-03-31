import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { vehiclesApi } from '../services/api';
import { PlusCircle, Lock, Loader2, CheckCircle, AlertCircle } from 'lucide-react';

const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid'];
const TRANSMISSIONS = ['Manual', 'Automatic'];

export default function AdminPage() {
  const navigate = useNavigate();
  const [token, setToken] = useState('');
  const [authenticated, setAuthenticated] = useState(false);
  const [form, setForm] = useState({
    brand: '', name: '', price: '', fuel_type: 'Petrol', image_url: '', description: '',
    horsepower: '', mileage: '', transmission: 'Automatic', seating_capacity: '5', year: '2024', color: '',
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleAuth = (e) => {
    e.preventDefault();
    if (token === 'turno-admin-secret-2024') {
      setAuthenticated(true);
    } else {
      setErrors({ token: 'Invalid admin token' });
    }
  };

  const validate = () => {
    const errs = {};
    if (!form.brand.trim()) errs.brand = 'Brand is required';
    if (!form.name.trim()) errs.name = 'Name is required';
    if (!form.price || Number(form.price) <= 0) errs.price = 'Valid price is required';
    if (!form.fuel_type) errs.fuel_type = 'Fuel type is required';
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);
    try {
      await vehiclesApi.create({
        ...form,
        price: Number(form.price),
        horsepower: form.horsepower ? Number(form.horsepower) : undefined,
        seating_capacity: form.seating_capacity ? Number(form.seating_capacity) : undefined,
        year: form.year ? Number(form.year) : undefined,
        thumbnail_url: form.image_url,
      }, token);
      setSuccess(true);
      setTimeout(() => navigate('/'), 2000);
    } catch (err) {
      setErrors({ form: err.error || 'Failed to add vehicle' });
    } finally {
      setLoading(false);
    }
  };

  const update = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  if (!authenticated) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-8 text-center">
          <div className="w-14 h-14 bg-indigo-100 rounded-2xl flex items-center justify-center mx-auto mb-5">
            <Lock className="w-7 h-7 text-indigo-600" />
          </div>
          <h2 className="text-xl font-bold text-gray-900 mb-2">Admin Access</h2>
          <p className="text-gray-500 text-sm mb-6">Enter the admin token to add vehicles</p>
          <form onSubmit={handleAuth}>
            <input
              type="password"
              value={token}
              onChange={(e) => { setToken(e.target.value); setErrors({}); }}
              placeholder="Enter admin token"
              className={`w-full px-4 py-3 rounded-xl border text-sm text-center focus:outline-none focus:ring-2 focus:ring-indigo-500 transition ${errors.token ? 'border-red-300' : 'border-gray-200'}`}
            />
            {errors.token && <p className="text-xs text-red-500 mt-2">{errors.token}</p>}
            <button type="submit" className="w-full mt-4 py-3 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 transition">
              Authenticate
            </button>
            <p className="text-xs text-gray-400 mt-4">Hint: turno-admin-secret-2024</p>
          </form>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="max-w-md mx-auto px-4 py-20 text-center">
        <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
        <h2 className="text-xl font-bold text-gray-900 mb-2">Vehicle Added!</h2>
        <p className="text-gray-500 text-sm">Redirecting to catalog...</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">Add New Vehicle</h1>
        <p className="text-gray-500 mt-1">Fill in the details to add a vehicle to the catalog</p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Brand *" error={errors.brand}>
            <input type="text" value={form.brand} onChange={(e) => update('brand', e.target.value)}
              className={inputClass(errors.brand)} placeholder="e.g. Toyota" />
          </Field>
          <Field label="Name *" error={errors.name}>
            <input type="text" value={form.name} onChange={(e) => update('name', e.target.value)}
              className={inputClass(errors.name)} placeholder="e.g. Camry" />
          </Field>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Price (₹) *" error={errors.price}>
            <input type="number" value={form.price} onChange={(e) => update('price', e.target.value)}
              className={inputClass(errors.price)} placeholder="e.g. 2800000" />
          </Field>
          <Field label="Fuel Type *" error={errors.fuel_type}>
            <select value={form.fuel_type} onChange={(e) => update('fuel_type', e.target.value)} className={inputClass(errors.fuel_type)}>
              {FUEL_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
          </Field>
        </div>

        <Field label="Image URL">
          <input type="url" value={form.image_url} onChange={(e) => update('image_url', e.target.value)}
            className={inputClass()} placeholder="https://..." />
        </Field>

        <Field label="Description">
          <textarea value={form.description} onChange={(e) => update('description', e.target.value)}
            className={`${inputClass()} min-h-[80px] resize-none`} placeholder="Vehicle description..." rows={3} />
        </Field>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          <Field label="Horsepower">
            <input type="number" value={form.horsepower} onChange={(e) => update('horsepower', e.target.value)}
              className={inputClass()} placeholder="203" />
          </Field>
          <Field label="Mileage">
            <input type="text" value={form.mileage} onChange={(e) => update('mileage', e.target.value)}
              className={inputClass()} placeholder="14.5 km/l" />
          </Field>
          <Field label="Transmission">
            <select value={form.transmission} onChange={(e) => update('transmission', e.target.value)} className={inputClass()}>
              {TRANSMISSIONS.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </Field>
          <Field label="Seats">
            <input type="number" value={form.seating_capacity} onChange={(e) => update('seating_capacity', e.target.value)}
              className={inputClass()} placeholder="5" />
          </Field>
          <Field label="Year">
            <input type="number" value={form.year} onChange={(e) => update('year', e.target.value)}
              className={inputClass()} placeholder="2024" />
          </Field>
          <Field label="Color">
            <input type="text" value={form.color} onChange={(e) => update('color', e.target.value)}
              className={inputClass()} placeholder="Pearl White" />
          </Field>
        </div>

        {errors.form && (
          <div className="flex items-center gap-2 text-red-600 text-sm bg-red-50 p-3 rounded-xl">
            <AlertCircle className="w-4 h-4 flex-shrink-0" /> {errors.form}
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3.5 bg-indigo-600 text-white rounded-xl font-semibold text-sm hover:bg-indigo-700 disabled:opacity-50 transition flex items-center justify-center gap-2"
        >
          {loading ? <><Loader2 className="w-4 h-4 animate-spin" /> Adding...</> : <><PlusCircle className="w-4 h-4" /> Add Vehicle</>}
        </button>
      </form>
    </div>
  );
}

function Field({ label, error, children }) {
  return (
    <div>
      <label className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
      {children}
      {error && <p className="text-xs text-red-500 mt-1">{error}</p>}
    </div>
  );
}

function inputClass(error) {
  return `w-full px-4 py-2.5 rounded-xl border text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition ${error ? 'border-red-300' : 'border-gray-200'}`;
}
