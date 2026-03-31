import { useState, useEffect } from 'react';
import { vehiclesApi } from '../services/api';
import { BarChart3, Car, Fuel, TrendingUp, Loader2 } from 'lucide-react';
import { formatPrice } from '../components/VehicleCard';

const fuelColors = {
  Petrol: { bg: 'bg-amber-500', light: 'bg-amber-100 text-amber-800' },
  Diesel: { bg: 'bg-gray-500', light: 'bg-gray-100 text-gray-800' },
  Electric: { bg: 'bg-green-500', light: 'bg-green-100 text-green-800' },
  Hybrid: { bg: 'bg-blue-500', light: 'bg-blue-100 text-blue-800' },
};

export default function DashboardPage() {
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    vehiclesApi.getSummary().then(setSummary).catch(() => {}).finally(() => setLoading(false));
  }, []);

  if (loading || !summary) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
      </div>
    );
  }

  const maxBrandCount = Math.max(...summary.by_brand.map((b) => b.count));
  const maxFuelCount = Math.max(...summary.by_fuel_type.map((f) => f.count));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">Inventory Dashboard</h1>
        <p className="text-gray-500 mt-1">Vehicle inventory analytics and summary</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-indigo-100 rounded-xl flex items-center justify-center">
              <Car className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-gray-900">{summary.total_vehicles}</p>
              <p className="text-xs text-gray-500">Total Vehicles</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
              <BarChart3 className="w-5 h-5 text-purple-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-gray-900">{summary.by_brand.length}</p>
              <p className="text-xs text-gray-500">Brands</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
              <Fuel className="w-5 h-5 text-green-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-gray-900">{summary.by_fuel_type.length}</p>
              <p className="text-xs text-gray-500">Fuel Types</p>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-amber-100 rounded-xl flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-amber-600" />
            </div>
            <div>
              <p className="text-2xl font-extrabold text-gray-900">
                {formatPrice(summary.by_brand.reduce((a, b) => a + b.avg_price, 0) / summary.by_brand.length)}
              </p>
              <p className="text-xs text-gray-500">Avg Price</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* By Brand */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-5">Vehicles by Brand</h2>
          <div className="space-y-4">
            {summary.by_brand.map((brand) => (
              <div key={brand.brand}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-sm font-medium text-gray-700">{brand.brand}</span>
                  <span className="text-sm font-bold text-gray-900">{brand.count}</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-indigo-500 rounded-full transition-all duration-500"
                    style={{ width: `${(brand.count / maxBrandCount) * 100}%` }}
                  />
                </div>
                <div className="flex items-center justify-between mt-1">
                  <span className="text-xs text-gray-400">
                    {formatPrice(brand.min_price)} – {formatPrice(brand.max_price)}
                  </span>
                  <span className="text-xs text-gray-400">avg {formatPrice(brand.avg_price)}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* By Fuel Type */}
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
          <h2 className="text-lg font-bold text-gray-900 mb-5">Vehicles by Fuel Type</h2>
          <div className="space-y-4">
            {summary.by_fuel_type.map((fuel) => (
              <div key={fuel.fuel_type}>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="flex items-center gap-2">
                    <span className={`w-3 h-3 rounded-full ${fuelColors[fuel.fuel_type]?.bg || 'bg-gray-400'}`} />
                    <span className="text-sm font-medium text-gray-700">{fuel.fuel_type}</span>
                  </span>
                  <span className="text-sm font-bold text-gray-900">{fuel.count}</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${fuelColors[fuel.fuel_type]?.bg || 'bg-gray-400'}`}
                    style={{ width: `${(fuel.count / maxFuelCount) * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Brand x Fuel Matrix */}
          <h3 className="text-sm font-semibold text-gray-700 mt-8 mb-3">Brand × Fuel Type Matrix</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100">
                  <th className="text-left py-2 pr-4 text-xs font-medium text-gray-500">Brand</th>
                  {summary.by_fuel_type.map((f) => (
                    <th key={f.fuel_type} className="text-center py-2 px-2 text-xs font-medium text-gray-500">{f.fuel_type}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {Object.entries(summary.brand_fuel_matrix).map(([brand, fuels]) => (
                  <tr key={brand} className="border-b border-gray-50">
                    <td className="py-2 pr-4 font-medium text-gray-700">{brand}</td>
                    {summary.by_fuel_type.map((f) => (
                      <td key={f.fuel_type} className="text-center py-2 px-2">
                        {fuels[f.fuel_type] ? (
                          <span className={`inline-flex items-center justify-center w-7 h-7 rounded-lg text-xs font-bold ${fuelColors[f.fuel_type]?.light || 'bg-gray-100 text-gray-600'}`}>
                            {fuels[f.fuel_type]}
                          </span>
                        ) : (
                          <span className="text-gray-300">–</span>
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
