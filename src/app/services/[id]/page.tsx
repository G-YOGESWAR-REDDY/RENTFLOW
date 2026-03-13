'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

// Reference MOCK_SERVICES from Browse for consistency
const STATIC_MOCK_SERVICES: any[] = [];

export default function ServiceDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [message, setMessage] = useState('');
  const [screenshot, setScreenshot] = useState<File | null>(null);
  const [bookingStatus, setBookingStatus] = useState<'initial' | 'pending_verification'>('initial');
  
  const [service, setService] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // Load correct service based on ID
  useEffect(() => {
    const fetchService = () => {
      let foundService = null;
      
      // 1. Check local storage for custom created services
      if (typeof window !== 'undefined') {
        const storedServices = localStorage.getItem('rentflow_mock_services');
        if (storedServices) {
          try {
            const customServices = JSON.parse(storedServices);
            foundService = customServices.find((s: any) => String(s.id) === String(params.id));
          } catch(e) {}
        }
      }
      
      // 2. Fallback to static mock data
      if (!foundService) {
        foundService = STATIC_MOCK_SERVICES.find(s => String(s.id) === String(params.id));
      }
      
      // Format missing fields for mock UI display
      if (foundService) {
        setService({
          ...foundService,
          providerId: foundService.providerId || 'Provider123',
          description: (foundService.description && foundService.description.trim() !== '') ? foundService.description : `High-quality ${foundService.title} available for rent in ${foundService.location}. Perfect for your next project or event. Contact me for more details.`,
          terms: (foundService.terms && foundService.terms.trim() !== '') ? foundService.terms : 'Late fee applies. Handle with care. Valid ID required.',
          upiId: foundService.upiId || 'provider@upi',
          phone: foundService.phone || '+91 9999999999',
          imageUrl: (foundService.imageUrl && foundService.imageUrl.trim() !== '') ? foundService.imageUrl : 'https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fill=crop&w=1000&q=80' // Mock generic image
        });
      }
      
      setLoading(false);
    };
    
    fetchService();
  }, [params.id]);

  const calculateDays = () => {
    if (!startDate || !endDate || !service) return 0;
    const start = new Date(startDate + 'T00:00:00');
    const end = new Date(endDate + 'T00:00:00');
    const diff = end.getTime() - start.getTime();
    return Math.max(1, Math.round(diff / (1000 * 60 * 60 * 24)));
  };

  const totalAmount = service ? calculateDays() * parseInt(String(service.price), 10) : 0;

  const handleBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!screenshot) {
      alert("Please upload payment screenshot before booking");
      return;
    }

    let finalScreenshotUrl = 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?q=80&w=400&auto=format&fit=crop'; // Default Mock
    
    // Compress uploaded screenshot file to base64 to avoid local storage limits
    try {
      finalScreenshotUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (e) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 600;
            const MAX_HEIGHT = 600;
            let width = img.width;
            let height = img.height;

            if (width > height) {
              if (width > MAX_WIDTH) {
                height = Math.round(height * (MAX_WIDTH / width));
                width = MAX_WIDTH;
              }
            } else {
              if (height > MAX_HEIGHT) {
                width = Math.round(width * (MAX_HEIGHT / height));
                height = MAX_HEIGHT;
              }
            }

            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (ctx) ctx.drawImage(img, 0, 0, width, height);
            resolve(canvas.toDataURL('image/jpeg', 0.6));
          };
          img.onerror = reject;
          img.src = e.target?.result as string;
        };
        reader.onerror = reject;
        reader.readAsDataURL(screenshot);
      });
    } catch (err) {
      console.error("Failed to read screenshot file", err);
    }

    // Save mock booking for seeker dashboard and provider requests
    if (typeof window !== 'undefined') {
      const storedTheme = localStorage.getItem('rentflow_mock_requests');
      const requests = storedTheme ? JSON.parse(storedTheme) : [];
      
      const newBooking = {
        id: `b${Date.now()}`,
        serviceTitle: service?.title,
        serviceId: String(params.id),
        providerName: service?.providerName,
        customerName: localStorage.getItem('rentflow_mock_name') || 'Current User', // Seeker's name
        startDate,
        endDate,
        totalPrice: totalAmount,
        message,
        paymentScreenshot: finalScreenshotUrl,
        createdAt: new Date().toISOString(),
        status: 'Pending',
        bookingStatus: 'Pending',
        paymentStatus: 'Pending'
      };
      
      let updatedRequests = [newBooking, ...requests];
      
      try {
        localStorage.setItem('rentflow_mock_requests', JSON.stringify(updatedRequests));
      } catch (e: any) {
        // Handle max local storage limit when user uploads a huge MB file
        if (e.name === 'QuotaExceededError' || e.message?.includes('quota')) {
          alert('Warning: The uploaded payment screenshot is too large for local mock testing storage. Falling back to a compressed standard placeholder image so your booking can proceed.');
          newBooking.paymentScreenshot = 'https://images.unsplash.com/photo-1614680376593-902f74cf0d41?q=80&w=400&auto=format&fit=crop';
          updatedRequests = [newBooking, ...requests];
          try {
             localStorage.setItem('rentflow_mock_requests', JSON.stringify(updatedRequests));
          } catch (e2) {
             console.error("Storage completely full", e2);
             alert("Error: Browser storage is completely full. Please clear your cache.");
             return;
          }
        } else {
          console.error(e);
        }
      }
    }
    
    // Switch to success view
    setBookingStatus('pending_verification');
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex items-center justify-center">
        <div className="animate-pulse flex flex-col items-center">
          <div className="w-12 h-12 bg-orange-200 rounded-full mb-4"></div>
          <div className="h-4 bg-gray-200 rounded w-32"></div>
        </div>
      </div>
    );
  }

  if (!service && !loading) {
    return (
      <div className="min-h-screen bg-gray-50/50 flex flex-col items-center justify-center p-4 text-center">
        <div className="text-6xl mb-4">🔍</div>
        <h2 className="text-2xl font-bold text-gray-900 mb-2">Service Not Found</h2>
        <p className="text-gray-500 mb-6 max-w-md">The rental service you're looking for doesn't exist or has been removed by the provider.</p>
        <Button onClick={() => router.push('/browse')}>Browse other services</Button>
      </div>
    );
  }

  if (bookingStatus === 'pending_verification') {
    return (
      <div className="min-h-screen bg-gray-50/50 py-12 px-4 flex items-center justify-center">
        <div className="bg-white p-8 rounded-2xl border shadow-sm max-w-lg w-full text-center">
          <div className="w-20 h-20 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-6">
            <svg className="w-10 h-10" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Booking Requested!</h2>
          <p className="text-gray-600 mb-6">Your booking status is currently <span className="font-semibold text-orange-600 px-2 py-0.5 bg-orange-50 rounded">Pending Verification</span>.</p>
          <p className="text-sm text-gray-500 mb-8">The provider has been notified and will review your payment screenshot. You will receive an update soon.</p>
          
          <div className="flex gap-4">
             <Button variant="outline" className="flex-1" onClick={() => router.push('/dashboard')}>View Dashboard</Button>
             <Button className="flex-1" onClick={() => router.push('/messages')}>Message Provider</Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50/50 py-8 px-4">
      <div className="container mx-auto max-w-6xl">
        <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
          <Button variant="ghost" size="sm" onClick={() => router.push('/browse')} className="pl-0 hover:bg-transparent">
            ← Back to browse
          </Button>
          <span>/</span>
          <span>{service.category}</span>
          <span>/</span>
          <span className="text-gray-900 font-medium truncate max-w-[200px]">{service.title}</span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Info - Left */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white rounded-2xl border overflow-hidden shadow-sm">
              <div className="aspect-[16/9] w-full relative">
                <img src={service.imageUrl} alt={service.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-6 md:p-8">
                <span className="text-sm font-medium text-primary mb-2 block">{service.category}</span>
                <h1 className="text-3xl font-bold text-gray-900 mb-4">{service.title}</h1>
                
                <div className="flex flex-wrap items-center gap-6 text-sm text-gray-600 border-b pb-6 mb-6">
                  <div className="flex items-center gap-2">
                    <span className="w-6 h-6 rounded-full bg-gray-100 flex items-center justify-center text-xs">👤</span>
                    <span className="font-medium text-gray-900">{service.providerName}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span>📍</span>
                    <span>{service.location}</span>
                  </div>
                </div>

                <div className="mb-8">
                  <h2 className="text-xl font-bold text-gray-900 mb-4 border-l-4 border-primary pl-3 ml-[-1rem]">About this service</h2>
                  <p className="text-gray-600 leading-relaxed whitespace-pre-wrap">{service.description}</p>
                </div>

                <div>
                  <h2 className="text-xl font-bold text-gray-900 mb-4 border-l-4 border-primary pl-3 ml-[-1rem]">Terms & Conditions</h2>
                  <div className="bg-orange-50/50 p-4 rounded-xl border border-orange-100">
                    <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-wrap">{service.terms}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Provider Details Card */}
            <div className="bg-orange-50/60 border border-orange-100 rounded-2xl p-5">
              <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wider mb-4">Provider Details</h3>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-orange-100 to-amber-100 text-primary font-black text-xl flex items-center justify-center flex-shrink-0 shadow-sm">
                  {service.providerName?.charAt(0)?.toUpperCase() || 'P'}
                </div>
                <div>
                  <p className="font-bold text-gray-900 text-lg leading-tight">{service.providerName}</p>
                  <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">📍 {service.location}</p>
                </div>
              </div>
              <div className="space-y-2.5 text-sm">
                {service.phone && (
                  <div className="flex items-center gap-3 bg-white/80 px-4 py-2.5 rounded-xl border border-orange-100">
                    <span className="text-orange-400">📞</span>
                    <div>
                      <p className="text-xs text-gray-400 font-medium">Phone</p>
                      <p className="font-semibold text-gray-800">{service.phone}</p>
                    </div>
                  </div>
                )}
                {service.upiId && (
                  <div className="flex items-center gap-3 bg-white/80 px-4 py-2.5 rounded-xl border border-orange-100">
                    <span className="text-orange-400">💳</span>
                    <div>
                      <p className="text-xs text-gray-400 font-medium">UPI ID (for payment)</p>
                      <p className="font-semibold text-gray-800">{service.upiId}</p>
                    </div>
                  </div>
                )}
              </div>
              <Button
                variant="outline"
                className="w-full mt-4 rounded-xl gap-2 hover:bg-orange-50 hover:border-orange-300"
                onClick={() => router.push('/messages')}
              >
                💬 Send Message
              </Button>
            </div>
          </div>

          {/* Booking Panel - Right */}
          <div className="lg:col-span-1">
            <div className="bg-white p-6 rounded-2xl border shadow-sm sticky top-24">
              <div className="flex items-end justify-between border-b pb-6 mb-6">
                <div>
                  <p className="text-3xl font-bold text-gray-900">₹{service.price}</p>
                  <p className="text-sm text-gray-500 mt-1">per {service.pricingType}</p>
                </div>
              </div>

              <form onSubmit={handleBooking} className="space-y-5">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">Start Date</label>
                    <Input 
                      type="date" 
                      required 
                      value={startDate}
                      onChange={(e) => setStartDate(e.target.value)}
                      className="text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-gray-700 uppercase tracking-wider mb-2">End Date</label>
                    <Input 
                      type="date" 
                      required 
                      value={endDate}
                      onChange={(e) => setEndDate(e.target.value)}
                      className="text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Message to provider (optional)</label>
                  <textarea 
                    className="flex w-full rounded-md border border-gray-300 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary focus:border-transparent min-h-[80px]"
                    placeholder="E.g., What time can I pick this up?"
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                  />
                </div>

                {startDate && endDate && calculateDays() > 0 && (
                  <div className="bg-gray-50 -mx-6 px-6 py-5 border-y border-gray-100">
                    <h3 className="font-bold text-sm text-gray-900 uppercase tracking-wider mb-4">Payment Verification</h3>
                    
                    <div className="bg-white border rounded-xl p-4 mb-4">
                      <p className="text-xs text-gray-500 mb-1">Pay direct using UPI:</p>
                      <div className="flex justify-between items-center mb-2">
                        <span className="font-semibold">{service.upiId}</span>
                        <Button type="button" variant="ghost" size="sm" className="h-6 text-xs text-primary" onClick={() => navigator.clipboard.writeText(service.upiId)}>Copy</Button>
                      </div>
                      <div className="flex justify-between items-center">
                        <span className="font-semibold">{service.phone}</span>
                        <Button type="button" variant="ghost" size="sm" className="h-6 text-xs text-primary" onClick={() => navigator.clipboard.writeText(service.phone)}>Copy</Button>
                      </div>
                    </div>

                    <div className="space-y-2">
                       <label className="block text-sm font-medium text-gray-700">Upload Screenshot</label>
                       <Input 
                          type="file" 
                          accept="image/*"
                          className="text-xs py-1.5 h-auto bg-white"
                          onChange={(e) => setScreenshot(e.target.files?.[0] || null)}
                       />
                       <p className="text-[11px] text-gray-500 leading-tight">Your booking will stay pending until the provider verifies the payment.</p>
                    </div>
                  </div>
                )}

                <div className="pt-2">
                  <div className="flex justify-between items-center mb-4 text-lg">
                    <span className="font-bold text-gray-900">Total Amount</span>
                    <span className="font-bold text-primary">₹{totalAmount}</span>
                  </div>
                  
                  <Button type="submit" className="w-full text-base h-12 shadow-md">
                    Request Booking
                  </Button>
                  <p className="text-center text-xs text-gray-500 mt-3">You will only be charged via your manual UPI transfer.</p>
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
