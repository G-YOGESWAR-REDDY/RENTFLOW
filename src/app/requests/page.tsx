'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Trash2, Image as ImageIcon, CheckCircle, XCircle, MessageCircle, InboxIcon, Clock, CalendarRange, Banknote } from 'lucide-react';

export default function RequestsPage() {
  const router = useRouter();
  const [requests, setRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedScreenshot, setSelectedScreenshot] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedTheme = localStorage.getItem('rentflow_mock_requests');
      if (storedTheme) {
        setRequests(JSON.parse(storedTheme));
      } else {
        setRequests([]);
        localStorage.setItem('rentflow_mock_requests', JSON.stringify([]));
      }
      setLoading(false);
    }
  }, []);

  const handleRequestAction = (id: string, newStatus: 'Accepted' | 'Rejected') => {
    const updatedRequests = requests.map(req => {
      if (req.id === id) {
        return {
          ...req,
          status: newStatus,
          bookingStatus: newStatus === 'Accepted' ? 'Confirmed' : 'Rejected',
          paymentStatus: newStatus === 'Accepted' ? 'Confirmed' : 'Rejected',
        };
      }
      return req;
    });
    setRequests(updatedRequests);
    if (typeof window !== 'undefined') {
      localStorage.setItem('rentflow_mock_requests', JSON.stringify(updatedRequests));
    }
  };

  const handleDeleteRequest = (id: string) => {
    if (window.confirm('Are you sure you want to delete this booking request?')) {
      const updatedRequests = requests.filter(req => req.id !== id);
      setRequests(updatedRequests);
      if (typeof window !== 'undefined') {
        localStorage.setItem('rentflow_mock_requests', JSON.stringify(updatedRequests));
      }
    }
  };

  if (loading) return null;

  const getStatusStyle = (status: string) => {
    if (status === 'Pending') return 'text-amber-700 bg-amber-50 border-amber-200';
    if (status === 'Accepted') return 'text-green-700 bg-green-50 border-green-200';
    return 'text-red-700 bg-red-50 border-red-200';
  };

  const getResultStyle = (status: string) => {
    if (status === 'Accepted') return 'bg-green-50 text-green-700 border border-green-100';
    return 'bg-red-50 text-red-700 border border-red-100';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-amber-50 py-8 px-4">
      <div className="container mx-auto max-w-4xl">

        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-black text-gray-900">Incoming Booking Requests</h1>
          <p className="text-gray-500 mt-1 text-sm">Review, accept, or reject incoming rental requests</p>
        </div>

        {requests.length === 0 ? (
          <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-16 text-center">
            <div className="w-20 h-20 bg-orange-50 rounded-3xl flex items-center justify-center mx-auto mb-5">
              <InboxIcon size={36} className="text-orange-400" />
            </div>
            <h3 className="text-xl font-black text-gray-900 mb-2">No Requests Yet</h3>
            <p className="text-gray-500 text-sm max-w-sm mx-auto">
              When seekers book your services, their requests will appear here.
            </p>
          </div>
        ) : (
          <div className="space-y-5">
            {requests.map(req => (
              <div key={req.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-md transition-all duration-200 overflow-hidden">

                {/* Card Header */}
                <div className="flex justify-between items-start p-5 border-b border-gray-50">
                  <div>
                    <div className="flex items-center gap-2.5 mb-1">
                      <div className="w-9 h-9 rounded-xl bg-orange-100 text-primary font-black text-sm flex items-center justify-center">
                        {req.customerName?.charAt(0)?.toUpperCase() || 'U'}
                      </div>
                      <span className="font-bold text-gray-900">{req.customerName}</span>
                    </div>
                    <p className="text-sm text-gray-500 pl-11">
                      Requested: <span className="font-semibold text-gray-800">{req.serviceTitle}</span>
                    </p>
                    {req.createdAt && (
                      <p className="text-xs text-gray-400 pl-11 mt-1 flex items-center gap-1">
                        <Clock size={11} />
                        {new Date(req.createdAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                        {' at '}
                        {new Date(req.createdAt).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <span className={`text-xs font-bold px-3 py-1.5 rounded-full border ${getStatusStyle(req.status)}`}>
                      {req.status}
                    </span>
                    <button
                      onClick={() => handleDeleteRequest(req.id)}
                      className="text-gray-300 hover:text-red-500 hover:bg-red-50 p-2 rounded-xl transition-all duration-200"
                      title="Delete Request"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                {/* Booking Details */}
                <div className="grid grid-cols-2 gap-4 p-5 bg-gray-50">
                  <div className="flex items-start gap-2">
                    <CalendarRange size={15} className="text-orange-400 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-0.5">Dates</p>
                      <p className="text-sm font-semibold text-gray-800">
                        {req.startDate} &rarr; {req.endDate}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-2">
                    <Banknote size={15} className="text-green-500 flex-shrink-0 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-0.5">Amount</p>
                      <p className="text-xl font-black text-primary">&#8377;{req.totalPrice}</p>
                    </div>
                  </div>
                </div>

                {/* Message from Seeker */}
                {req.message && (
                  <div className="mx-5 mb-4 p-4 bg-orange-50/50 rounded-2xl border border-orange-100/50">
                    <p className="text-xs text-orange-400 uppercase tracking-wider font-bold mb-1.5 flex items-center gap-1.5">
                      <MessageCircle size={12} /> Message from Seeker
                    </p>
                    <p className="text-sm text-gray-700 leading-relaxed italic">"{req.message}"</p>
                  </div>
                )}

                {/* Payment Verification */}
                <div className="mx-5 my-4 bg-blue-50 p-4 rounded-2xl border border-blue-100 flex items-center justify-between gap-3">
                  <div>
                    <p className="text-sm font-bold text-gray-900">Payment Verification</p>
                    <p className="text-xs text-gray-500 mt-0.5">Review the customer's UPI screenshot to confirm payment.</p>
                  </div>
                  <button
                    onClick={() => setSelectedScreenshot(req.paymentScreenshot)}
                    className="flex items-center gap-1.5 text-sm font-semibold text-blue-600 hover:text-blue-800 bg-white px-3 py-2 rounded-xl border border-blue-200 hover:border-blue-300 transition-all shrink-0 shadow-sm"
                  >
                    <ImageIcon size={14} /> View Screenshot
                  </button>
                </div>

                {/* Actions */}
                <div className="px-5 pb-5 flex gap-3 flex-wrap">
                  {req.status === 'Pending' ? (
                    <>
                      <Button
                        onClick={() => handleRequestAction(req.id, 'Accepted')}
                        className="flex-1 bg-green-600 hover:bg-green-700 shadow-sm gap-1.5 rounded-2xl"
                      >
                        <CheckCircle size={15} /> Accept Booking
                      </Button>
                      <Button
                        variant="outline"
                        onClick={() => handleRequestAction(req.id, 'Rejected')}
                        className="flex-1 text-red-600 border-red-200 hover:bg-red-50 hover:border-red-300 rounded-2xl gap-1.5"
                      >
                        <XCircle size={15} /> Reject
                      </Button>
                    </>
                  ) : (
                    <div className={`flex-1 text-center py-3 rounded-2xl text-sm font-bold ${getResultStyle(req.status)}`}>
                      This booking has been {req.status} by you.
                    </div>
                  )}
                  <Button
                    variant="outline"
                    onClick={() => router.push('/messages')}
                    className="flex items-center gap-1.5 border-gray-200 hover:bg-orange-50 hover:border-orange-200 hover:text-primary rounded-2xl"
                  >
                    <MessageCircle size={14} /> Chat with Seeker
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Screenshot Viewer Modal */}
        {selectedScreenshot && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
            onClick={() => setSelectedScreenshot(null)}
          >
            <div className="relative max-w-4xl max-h-screen w-full flex flex-col items-center justify-center">
              <button
                className="absolute -top-12 right-0 text-white hover:text-orange-400 font-bold bg-white/10 w-10 h-10 rounded-full flex items-center justify-center transition-colors"
                onClick={() => setSelectedScreenshot(null)}
              >
                &times;
              </button>
              <img
                src={selectedScreenshot}
                alt="Payment Screenshot"
                className="max-w-full rounded-xl shadow-2xl object-contain"
                style={{ maxHeight: '85vh' }}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
