'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { MapPin, Trash2, Eye, Plus, Package, AlertTriangle, X } from 'lucide-react';

export default function MyServicesPage() {
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedServices = localStorage.getItem('rentflow_mock_services');
      const currentUser = localStorage.getItem('rentflow_mock_name');
      if (storedServices) {
        const parsed = JSON.parse(storedServices);
        setServices(parsed.filter((svc: any) => svc.providerName === currentUser));
      }
      setLoading(false);
    }
  }, []);

  const confirmDelete = (id: string) => {
    // Remove from FULL localStorage list
    const allRaw = localStorage.getItem('rentflow_mock_services');
    const allServices: any[] = allRaw ? JSON.parse(allRaw) : [];
    const allUpdated = allServices.filter((svc: any) => svc.id !== id);
    localStorage.setItem('rentflow_mock_services', JSON.stringify(allUpdated));
    // Update local UI state
    setServices(prev => prev.filter(svc => svc.id !== id));
    setConfirmDeleteId(null);
  };

  if (loading) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">My Services</h1>
            <p className="text-gray-500 mt-1">Manage your rental listings</p>
          </div>
          <Link href="/dashboard">
            <Button className="rounded-2xl gap-2 shadow-lg shadow-orange-200/50">
              <Plus size={16} /> Create New Service
            </Button>
          </Link>
        </div>

        {services.length === 0 ? (
          <div className="bg-white/60 backdrop-blur-lg border border-white/40 shadow-xl rounded-3xl p-16 text-center">
            <div className="w-20 h-20 bg-orange-50 rounded-3xl flex items-center justify-center mx-auto mb-5">
              <Package size={36} className="text-orange-400" />
            </div>
            <h3 className="text-2xl font-extrabold text-gray-900 mb-2">No active services</h3>
            <p className="text-gray-500 mb-8 max-w-md mx-auto leading-relaxed">
              You haven&apos;t listed any services yet. Start earning by creating your first rental listing today.
            </p>
            <Link href="/dashboard">
              <Button className="h-12 px-10 rounded-2xl gap-2 shadow-lg shadow-orange-200/50">
                <Plus size={18} /> Create Service Now
              </Button>
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {services.map(svc => (
              <div
                key={svc.id}
                className="group bg-white/50 backdrop-blur-lg border border-white/30 shadow-lg rounded-2xl overflow-hidden hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 flex flex-col"
              >
                {/* Image */}
                <div className="h-48 relative overflow-hidden bg-gray-100">
                  <img
                    src={svc.imageUrl || 'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&w=1000&q=80'}
                    alt={svc.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-3 left-3 bg-white/80 backdrop-blur-sm px-2.5 py-1 rounded-full text-xs font-semibold text-gray-700 shadow-sm">
                    {svc.category}
                  </div>
                  <div className="absolute top-3 right-3 bg-orange-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-md">
                    &#8377;{svc.price}<span className="opacity-80 font-normal text-xs"> /{svc.pricingType}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-5 flex-1 flex flex-col">
                  <h4 className="text-base font-bold text-gray-900 group-hover:text-primary transition-colors line-clamp-1 mb-2">
                    {svc.title}
                  </h4>
                  <p className="text-xs text-gray-500 flex items-center gap-1.5 mb-4">
                    <MapPin size={12} className="text-orange-400 flex-shrink-0" />
                    <span className="truncate">{svc.location}</span>
                  </p>

                  {/* Inline delete confirmation */}
                  {confirmDeleteId === svc.id ? (
                    <div className="mt-auto pt-4 border-t border-red-100 bg-red-50/60 rounded-xl p-3">
                      <div className="flex items-center gap-1.5 mb-3 text-red-600">
                        <AlertTriangle size={14} />
                        <p className="text-xs font-semibold">Delete this service?</p>
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => confirmDelete(svc.id)}
                          className="flex-1 h-8 text-xs font-bold bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                        >
                          Yes, Delete
                        </button>
                        <button
                          onClick={() => setConfirmDeleteId(null)}
                          className="flex-1 h-8 text-xs font-semibold border border-gray-200 bg-white text-gray-600 rounded-lg hover:bg-gray-50 transition-colors"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-auto pt-4 border-t border-gray-100 flex items-center gap-2">
                      <Link href={`/services/${svc.id}`} className="flex-1">
                        <Button variant="outline" size="sm" className="w-full rounded-xl gap-1.5 hover:bg-orange-50">
                          <Eye size={13} /> View
                        </Button>
                      </Link>
                      <button
                        onClick={() => setConfirmDeleteId(svc.id)}
                        className="h-9 w-9 flex items-center justify-center rounded-xl border border-gray-200 text-gray-400 hover:text-red-500 hover:border-red-200 hover:bg-red-50 transition-all duration-200 bg-white/80"
                        title="Delete Service"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
