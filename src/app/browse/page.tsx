'use client';

import { useState, useEffect } from 'react';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { ServiceCard } from '@/components/ui/ServiceCard';
import { Search, SlidersHorizontal, X, MapPin } from 'lucide-react';

const MOCK_SERVICES: any[] = [];

export default function BrowsePage() {
  const [searchTerm, setSearchTerm] = useState('');
  const [category, setCategory] = useState('');
  const [minPrice, setMinPrice] = useState('');
  const [maxPrice, setMaxPrice] = useState('');
  const [location, setLocation] = useState('');
  const [allServices, setAllServices] = useState(MOCK_SERVICES);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedServices = localStorage.getItem('rentflow_mock_services');
      if (storedServices) {
        try {
          const customServices = JSON.parse(storedServices);
          const existingIds = new Set(MOCK_SERVICES.map(s => s.id));
          const newCustom = customServices.filter((s: any) => !existingIds.has(s.id));
          setAllServices([...newCustom, ...MOCK_SERVICES]);
        } catch (e) {}
      }
    }
  }, []);

  const filteredServices = allServices.filter(service => {
    if (searchTerm && !service.title.toLowerCase().includes(searchTerm.toLowerCase())) return false;
    if (category && category !== 'All' && service.category !== category) return false;
    if (minPrice && service.price < parseInt(minPrice)) return false;
    if (maxPrice && service.price > parseInt(maxPrice)) return false;
    if (location && !service.location.toLowerCase().includes(location.toLowerCase())) return false;
    return true;
  });

  const hasFilters = searchTerm || (category && category !== 'All') || minPrice || maxPrice || location;

  const clearFilters = () => {
    setSearchTerm('');
    setCategory('All');
    setMinPrice('');
    setMaxPrice('');
    setLocation('');
  };

  const categories = ['All', 'Vehicles', 'Cameras', 'Tools', 'Electronics', 'Party Equipment', 'Home Services'];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100 py-8 px-4">
      <div className="container mx-auto max-w-7xl">
        {/* Page header */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">Browse Services</h1>
          <p className="text-gray-500 mt-1">Discover trusted rentals near you</p>
        </div>

        <div className="flex flex-col lg:flex-row gap-6">
          {/* Filters Sidebar */}
          <div className="w-full lg:w-72 flex-shrink-0">
            <div className="bg-white/60 backdrop-blur-lg border border-white/40 shadow-lg p-5 rounded-2xl sticky top-24">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-bold text-gray-900 flex items-center gap-2">
                  <SlidersHorizontal size={16} className="text-primary" /> Filters
                </h2>
                {hasFilters && (
                  <button onClick={clearFilters} className="text-xs text-red-500 hover:text-red-600 flex items-center gap-1 font-medium">
                    <X size={12} /> Clear all
                  </button>
                )}
              </div>

              <div className="space-y-5">
                {/* Search */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Search</label>
                  <div className="relative">
                    <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="Keywords..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-9 text-sm"
                    />
                  </div>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Category</label>
                  <div className="space-y-1">
                    {categories.map((cat) => (
                      <button
                        key={cat}
                        onClick={() => setCategory(cat === 'All' ? '' : cat)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-sm transition-all duration-150 ${
                          (cat === 'All' && !category) || category === cat
                            ? 'bg-orange-50 text-primary font-semibold'
                            : 'text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {cat}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Location */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Location</label>
                  <div className="relative">
                    <MapPin size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                    <Input
                      placeholder="City, area..."
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      className="pl-9 text-sm"
                    />
                  </div>
                </div>

                {/* Price range */}
                <div>
                  <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Price Range (₹)</label>
                  <div className="grid grid-cols-2 gap-2">
                    <Input type="number" placeholder="Min" value={minPrice} onChange={(e) => setMinPrice(e.target.value)} className="text-sm" />
                    <Input type="number" placeholder="Max" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} className="text-sm" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Results */}
          <div className="flex-1">
            <div className="mb-4 flex justify-between items-center">
              <p className="text-sm text-gray-500">
                <span className="font-bold text-gray-900 text-base">{filteredServices.length}</span> {filteredServices.length === 1 ? 'service' : 'services'} found
              </p>
            </div>

            {filteredServices.length === 0 ? (
              <div className="bg-white/60 backdrop-blur-lg border border-white/40 shadow-xl p-16 rounded-3xl text-center">
                <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-3xl">🔍</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">No services found</h3>
                <p className="text-gray-500 mb-6 text-sm">Try adjusting your filters or search terms.</p>
                {hasFilters && (
                  <Button variant="outline" onClick={clearFilters} className="rounded-xl">Clear All Filters</Button>
                )}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {filteredServices.map((service) => (
                  <ServiceCard key={service.id} {...service} />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
