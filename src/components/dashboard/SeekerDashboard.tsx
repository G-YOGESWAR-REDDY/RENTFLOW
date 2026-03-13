'use client';

import Link from 'next/link';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { AlertTriangle, Trash2 } from 'lucide-react';

export function SeekerDashboard({ user }: { user: any }) {
  const router = useRouter();
  const [bookings, setBookings] = useState<any[]>([]);
  const [expandedBookingId, setExpandedBookingId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedRequests = localStorage.getItem('rentflow_mock_requests');
      const currentUser = localStorage.getItem('rentflow_mock_name');
      if (storedRequests) {
        const allRequests = JSON.parse(storedRequests);
        const myBookings = allRequests.filter((req: any) => req.customerName === currentUser);
        setBookings(myBookings);
      }
    }
  }, [user]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Confirmed': return 'bg-green-100 text-green-800 border-green-200';
      case 'Pending': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Rejected': return 'bg-red-100 text-red-800 border-red-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const toggleBooking = (id: string) => {
    if (confirmDeleteId === id) return; // don't toggle if confirm is open
    setExpandedBookingId(prev => (prev === id ? null : id));
  };

  const doDeleteBooking = (id: string) => {
    const allRaw = localStorage.getItem('rentflow_mock_requests');
    const all: any[] = allRaw ? JSON.parse(allRaw) : [];
    const updated = all.filter((r: any) => r.id !== id);
    localStorage.setItem('rentflow_mock_requests', JSON.stringify(updated));
    setBookings(prev => prev.filter(b => b.id !== id));
    if (expandedBookingId === id) setExpandedBookingId(null);
    setConfirmDeleteId(null);
  };

  return (
    <div className="max-w-3xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-gray-900">My Bookings</h2>
        <Link href="/browse" className="text-sm text-primary font-medium hover:underline">
          + Book a new service
        </Link>
      </div>

      {bookings.length === 0 ? (
        <div className="bg-white/60 backdrop-blur-lg border border-white/40 shadow-xl p-12 rounded-3xl text-center">
          <div className="w-16 h-16 bg-orange-50 rounded-2xl flex items-center justify-center mx-auto mb-4 text-4xl">📋</div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">No bookings yet</h3>
          <p className="text-gray-500 mb-6 text-sm">Browse available services and make your first booking.</p>
          <Link href="/browse" className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-2xl font-semibold hover:scale-105 hover:shadow-lg transition-all duration-200 shadow">
            Browse Services
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {bookings.map((booking) => {
            const isExpanded = expandedBookingId === booking.id;
            const isConfirmingDelete = confirmDeleteId === booking.id;
            return (
              <div
                key={booking.id}
                className={`bg-white/60 backdrop-blur-lg border border-white/40 shadow-md rounded-2xl transition-all duration-300 overflow-hidden ${isExpanded ? 'border-orange-300 shadow-xl' : 'hover:shadow-xl'}`}
              >
                {/* Booking Summary Row */}
                <div
                  role="button"
                  tabIndex={0}
                  className="w-full text-left p-5 cursor-pointer"
                  onClick={() => toggleBooking(booking.id)}
                  onKeyDown={(e) => e.key === 'Enter' && toggleBooking(booking.id)}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-lg text-gray-900">{booking.serviceTitle}</h3>
                        <span className={`text-xs px-2 py-0.5 rounded-full font-medium border ${getStatusColor(booking.bookingStatus)}`}>
                          {booking.bookingStatus}
                        </span>
                      </div>
                      <p className="text-sm text-gray-500 mb-1">Provider: <span className="font-medium text-gray-700">{booking.providerName}</span></p>
                      {booking.createdAt && (
                        <p className="text-xs text-gray-400 mb-2">
                          🕐 Booked on {new Date(booking.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}{' '}
                          at {new Date(booking.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      )}
                      <div className="flex gap-2 text-sm text-gray-600 bg-gray-50 px-3 py-1.5 rounded-lg inline-flex">
                        <span>{booking.startDate}</span>
                        <span className="text-gray-400">→</span>
                        <span>{booking.endDate}</span>
                      </div>
                    </div>

                    <div className="flex flex-row sm:flex-col items-center sm:items-end gap-3 sm:gap-2">
                      <p className="font-bold text-xl text-primary">&#8377;{booking.totalPrice}</p>
                      <span className={`text-xs px-2 py-1 rounded-md font-medium border ${getStatusColor(booking.paymentStatus)}`}>
                        Payment: {booking.paymentStatus}
                      </span>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-gray-400">
                          {isExpanded ? '▲ Hide' : '▼ Details'}
                        </span>
                        {/* Trash icon — stops propagation so it doesn't toggle expand */}
                        <button
                          onClick={(e) => { e.stopPropagation(); setConfirmDeleteId(booking.id); }}
                          title="Delete booking"
                          className="text-gray-300 hover:text-red-500 hover:bg-red-50 p-1.5 rounded-xl transition-all duration-200"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Inline delete confirmation (replaces window.confirm) */}
                {isConfirmingDelete && (
                  <div className="border-t border-red-100 bg-red-50/60 px-5 py-4">
                    <div className="flex items-center gap-2 mb-3 text-red-600">
                      <AlertTriangle size={14} />
                      <p className="text-xs font-semibold">Remove this booking from your list?</p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        onClick={() => doDeleteBooking(booking.id)}
                        className="flex-1 h-9 text-xs font-bold bg-red-500 text-white rounded-xl hover:bg-red-600 transition-colors"
                      >
                        Yes, Delete
                      </button>
                      <button
                        onClick={() => setConfirmDeleteId(null)}
                        className="flex-1 h-9 text-xs font-semibold border border-gray-200 bg-white text-gray-600 rounded-xl hover:bg-gray-50 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                )}

                {/* Expanded Provider Details */}
                {isExpanded && !isConfirmingDelete && (
                  <div className="border-t border-orange-100 bg-orange-50/40 backdrop-blur-sm px-5 py-5 space-y-4">
                    <h4 className="text-sm font-bold text-gray-700 uppercase tracking-wider">Provider Details</h4>
                    <div className="bg-white rounded-xl border border-orange-100 p-4 flex items-center gap-4">
                      <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-primary font-bold text-xl flex-shrink-0">
                        {booking.providerName ? booking.providerName.charAt(0).toUpperCase() : '?'}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-gray-900">{booking.providerName || 'Unknown Provider'}</p>
                        <p className="text-sm text-gray-500">Service: {booking.serviceTitle}</p>
                        {booking.upiId && <p className="text-xs text-gray-400 mt-1">UPI: {booking.upiId}</p>}
                        {booking.phone && <p className="text-xs text-gray-400">Phone: {booking.phone}</p>}
                      </div>
                    </div>

                    {booking.message && (
                      <div className="bg-white/80 rounded-xl border border-orange-100 p-4">
                        <p className="text-xs text-orange-400 uppercase tracking-wider font-bold mb-1.5">Your Message</p>
                        <p className="text-sm text-gray-700 italic">"{booking.message}"</p>
                      </div>
                    )}

                    <div className="flex gap-3 flex-wrap">
                      <button
                        onClick={() => router.push('/messages')}
                        className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-orange-500 to-orange-600 text-white rounded-2xl text-sm font-semibold hover:scale-105 hover:shadow-lg transition-all duration-200 shadow"
                      >
                        💬 Message Provider
                      </button>
                      {booking.serviceId && (
                        <button
                          onClick={() => router.push(`/services/${booking.serviceId}`)}
                          className="flex items-center gap-2 px-5 py-2.5 border border-gray-200 bg-white/80 text-gray-700 rounded-2xl text-sm font-semibold hover:bg-orange-50 hover:border-orange-200 transition-all duration-200"
                        >
                          🔍 View Service
                        </button>
                      )}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
