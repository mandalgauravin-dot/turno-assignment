import { useState, useEffect } from 'react';
import { vehiclesApi } from '../services/api';
import VehicleCard from '../components/VehicleCard';
import FilterBar from '../components/FilterBar';
import { Loader2, Car, ChevronLeft, ChevronRight } from 'lucide-react';

export default function CatalogPage() {
  const [vehicles, setVehicles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ brand: '', fuel_type: '', min_price: '', max_price: '', search: '' });
  const [brands, setBrands] = useState([]);
  const [pagination, setPagination] = useState({ page: 1, total_pages: 1, total: 0 });

  useEffect(() => {
    vehiclesApi.getSummary().then((res) => {
      setBrands(res.by_brand.map((b) => b.brand));
    }).catch(() => {});
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchVehicles();
    }, filters.search ? 300 : 0);
    return () => clearTimeout(timer);
  }, [filters, pagination.page]);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const res = await vehiclesApi.getAll({ ...filters, page: pagination.page, limit: 12 });
      setVehicles(res.data);
      setPagination((prev) => ({ ...prev, ...res.pagination }));
    } catch {
      // silent
    } finally {
      setLoading(false);
    }
  };

  const setPage = (p) => setPagination((prev) => ({ ...prev, page: p }));

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-gray-900">Vehicle Catalog</h1>
        <p className="text-gray-500 mt-1">
          Explore {pagination.total} vehicles across premium brands
        </p>
      </div>

      <FilterBar filters={filters} setFilters={(f) => { setFilters(f); setPage(1); }} brands={brands} />

      {loading ? (
        <div className="flex items-center justify-center py-32">
          <Loader2 className="w-8 h-8 text-indigo-600 animate-spin" />
        </div>
      ) : vehicles.length === 0 ? (
        <div className="text-center py-32">
          <Car className="w-16 h-16 text-gray-300 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-gray-500">No vehicles found</h3>
          <p className="text-gray-400 text-sm mt-1">Try adjusting your filters</p>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
            {vehicles.map((v) => (
              <VehicleCard key={v.id} vehicle={v} />
            ))}
          </div>

          {pagination.total_pages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-10">
              <button
                onClick={() => setPage(pagination.page - 1)}
                disabled={pagination.page <= 1}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 transition"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              {Array.from({ length: pagination.total_pages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  onClick={() => setPage(p)}
                  className={`w-10 h-10 rounded-lg text-sm font-medium transition ${
                    p === pagination.page
                      ? 'bg-indigo-600 text-white'
                      : 'border border-gray-200 hover:bg-gray-50 text-gray-600'
                  }`}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setPage(pagination.page + 1)}
                disabled={pagination.page >= pagination.total_pages}
                className="p-2 rounded-lg border border-gray-200 hover:bg-gray-50 disabled:opacity-30 transition"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
