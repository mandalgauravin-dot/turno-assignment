import { Search, X, SlidersHorizontal } from 'lucide-react';
import { useState } from 'react';

const FUEL_TYPES = ['Petrol', 'Diesel', 'Electric', 'Hybrid'];

const PRICE_RANGES = [
  { label: 'All Prices', min: '', max: '' },
  { label: 'Under ₹10L', min: '', max: '1000000' },
  { label: '₹10L – ₹20L', min: '1000000', max: '2000000' },
  { label: '₹20L – ₹50L', min: '2000000', max: '5000000' },
  { label: 'Above ₹50L', min: '5000000', max: '' },
];

export default function FilterBar({ filters, setFilters, brands }) {
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const updateFilter = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({ brand: '', fuel_type: '', min_price: '', max_price: '', search: '' });
  };

  const hasFilters = filters.brand || filters.fuel_type || filters.min_price || filters.max_price || filters.search;

  const filterControls = (
    <>
      <div className="relative flex-1 min-w-[200px]">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search vehicles..."
          value={filters.search}
          onChange={(e) => updateFilter('search', e.target.value)}
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition"
        />
      </div>

      <select
        value={filters.brand}
        onChange={(e) => updateFilter('brand', e.target.value)}
        className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition min-w-[140px]"
      >
        <option value="">All Brands</option>
        {brands.map((b) => (
          <option key={b} value={b}>{b}</option>
        ))}
      </select>

      <select
        value={filters.fuel_type}
        onChange={(e) => updateFilter('fuel_type', e.target.value)}
        className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition min-w-[140px]"
      >
        <option value="">All Fuel Types</option>
        {FUEL_TYPES.map((f) => (
          <option key={f} value={f}>{f}</option>
        ))}
      </select>

      <select
        value={`${filters.min_price || ''}-${filters.max_price || ''}`}
        onChange={(e) => {
          const [min, max] = e.target.value.split('-');
          setFilters((prev) => ({ ...prev, min_price: min, max_price: max }));
        }}
        className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition min-w-[140px]"
      >
        {PRICE_RANGES.map((r, i) => (
          <option key={i} value={`${r.min}-${r.max}`}>{r.label}</option>
        ))}
      </select>

      {hasFilters && (
        <button
          onClick={clearFilters}
          className="flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-gray-100 text-gray-600 text-sm font-medium hover:bg-gray-200 transition"
        >
          <X className="w-3.5 h-3.5" /> Clear
        </button>
      )}
    </>
  );

  return (
    <div className="mb-6">
      {/* Desktop */}
      <div className="hidden md:flex items-center gap-3 flex-wrap">
        {filterControls}
      </div>

      {/* Mobile */}
      <div className="md:hidden">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search..."
              value={filters.search}
              onChange={(e) => updateFilter('search', e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
          <button
            onClick={() => setShowMobileFilters(!showMobileFilters)}
            className={`p-2.5 rounded-xl border transition ${showMobileFilters ? 'bg-indigo-50 border-indigo-200 text-indigo-600' : 'border-gray-200 text-gray-500'}`}
          >
            <SlidersHorizontal className="w-5 h-5" />
          </button>
        </div>
        {showMobileFilters && (
          <div className="mt-3 flex flex-col gap-2">
            <select value={filters.brand} onChange={(e) => updateFilter('brand', e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm">
              <option value="">All Brands</option>
              {brands.map((b) => <option key={b} value={b}>{b}</option>)}
            </select>
            <select value={filters.fuel_type} onChange={(e) => updateFilter('fuel_type', e.target.value)}
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm">
              <option value="">All Fuel Types</option>
              {FUEL_TYPES.map((f) => <option key={f} value={f}>{f}</option>)}
            </select>
            <select
              value={`${filters.min_price || ''}-${filters.max_price || ''}`}
              onChange={(e) => {
                const [min, max] = e.target.value.split('-');
                setFilters((prev) => ({ ...prev, min_price: min, max_price: max }));
              }}
              className="px-4 py-2.5 rounded-xl border border-gray-200 bg-white text-sm"
            >
              {PRICE_RANGES.map((r, i) => <option key={i} value={`${r.min}-${r.max}`}>{r.label}</option>)}
            </select>
            {hasFilters && (
              <button onClick={clearFilters} className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gray-100 text-gray-600 text-sm font-medium">
                <X className="w-3.5 h-3.5" /> Clear Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
