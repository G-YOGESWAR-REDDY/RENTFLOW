'use client';

import { useState, useEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function ProviderDashboard({ user }: { user: any }) {
  const [activeTab, setActiveTab] = useState('requests');
  const [successMsg, setSuccessMsg] = useState('');
  const [mounted, setMounted] = useState(false);

  useEffect(() => { setMounted(true); }, []);

  const [requests, setRequests] = useState<any[]>([]);

  const [services, setServices] = useState<any[]>([]);
  
  // Load mock services from local storage on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedServices = localStorage.getItem('rentflow_mock_services');
      if (storedServices) {
        setServices(JSON.parse(storedServices));
      } else {
        // Initial empty data for the provider
        const initial: any[] = [];
        setServices(initial);
        localStorage.setItem('rentflow_mock_services', JSON.stringify(initial));
      }
    }
  }, [user]);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Vehicles',
    pricingType: 'daily',
    price: '',
    location: '',
    imageUrl: '',
    terms: '',
    upiId: '',
    phone: '',
  });

  const [imageFile, setImageFile] = useState<File | null>(null);

  const handleCreateService = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.price || !formData.location) return;

    let finalImageUrl = formData.imageUrl;

    // Handle uploaded file by converting to base64 for local storage mock DB
    if (imageFile) {
      try {
        finalImageUrl = await new Promise((resolve) => {
          const reader = new FileReader();
          reader.onloadend = () => resolve(reader.result as string);
          reader.readAsDataURL(imageFile);
        });
      } catch (err) {
        console.error("Failed to read image file", err);
      }
    }

    const newService = {
      id: `s${Date.now()}`,
      title: formData.title,
      description: formData.description,
      location: formData.location,
      price: parseInt(formData.price, 10) || 0,
      pricingType: formData.pricingType,
      category: formData.category,
      providerName: user?.name || 'Provider',
      imageUrl: finalImageUrl,
      terms: formData.terms,
      upiId: formData.upiId,
      phone: formData.phone,
    };

    let updatedServices = [newService, ...services];
    
    // Save to local storage for Browse page and My Services page to see
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem('rentflow_mock_services', JSON.stringify(updatedServices));
        setServices(updatedServices);
      } catch (e: any) {
        // Handle max local storage limit when user uploads a huge MB file
        if (e.name === 'QuotaExceededError' || e.message?.includes('quota')) {
          alert('Warning: The uploaded image is too large for local storage mock testing. Falling back to a default placeholder image so your service can still be created.');
          // Overwrite the massive base64 string with a short standard URL
          newService.imageUrl = 'https://images.unsplash.com/photo-1542362567-b07e54358753?q=80&w=400&auto=format&fit=crop';
          updatedServices = [newService, ...services];
          try {
            localStorage.setItem('rentflow_mock_services', JSON.stringify(updatedServices));
            setServices(updatedServices);
          } catch (e2) {
             console.error("Storage completely full", e2);
             alert("Error: Browser storage is completely full. Please clear your cache.");
             return;
          }
        } else {
          console.error(e);
        }
      }
    } else {
       setServices(updatedServices);
    }
    
    // Reset form mostly
    setFormData({
      ...formData,
      title: '',
      description: '',
      price: '',
      imageUrl: '',
      terms: '',
      upiId: '',
      phone: '',
    });
    setImageFile(null);
    setSuccessMsg('✅ Service created successfully! It is now live on Browse.');
    setTimeout(() => setSuccessMsg(''), 4000);
  };

  const successModal = successMsg ? (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
      <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-sm w-full text-center border border-green-100">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4 text-4xl text-green-600 font-bold">
          &#10003;
        </div>
        <h3 className="text-xl font-extrabold text-gray-900 mb-2">Service Created!</h3>
        <p className="text-gray-500 text-sm mb-6">Your service is now live and visible to seekers on the Browse page.</p>
        <button
          onClick={() => setSuccessMsg('')}
          className="w-full h-12 bg-gradient-to-r from-orange-500 to-orange-600 text-white font-bold rounded-2xl hover:scale-105 hover:shadow-lg transition-all duration-200 shadow"
        >
          OK
        </button>
      </div>
    </div>
  ) : null;

  return (
    <div className="max-w-3xl mx-auto">

      {/* Portal-rendered modal — escapes backdrop-blur stacking context */}
      {mounted && successModal ? createPortal(successModal, document.body) : null}

      {/* Create Service Form */}
      <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden">
        {/* Form header */}
        <div className="bg-gradient-to-r from-orange-500 to-orange-600 px-8 py-6">
          <h2 className="text-2xl font-black text-white mb-1">Create New Service</h2>
          <p className="text-orange-100 text-sm">List your vehicle, tool, or equipment for rent.</p>
        </div>
        <div className="p-6 sm:p-8">
          <form className="space-y-6" onSubmit={handleCreateService}>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Service Title</label>
              <Input 
                placeholder="e.g., DSLR Camera Canon 90D" 
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                required
                className="h-12"
              />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Description</label>
              <textarea
                className="flex w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary min-h-[120px] resize-none transition-all"
                placeholder="Describe your service, condition, what's included..."
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Category</label>
                <select
                  className="flex h-12 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  value={formData.category}
                  onChange={e => setFormData({...formData, category: e.target.value})}
                >
                  <option value="Vehicles">Vehicles</option>
                  <option value="Cameras">Cameras</option>
                  <option value="Tools">Tools</option>
                  <option value="Electronics">Electronics</option>
                  <option value="Party Equipment">Party Equipment</option>
                  <option value="Home Services">Home Services</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5">Pricing Type</label>
                <select
                  className="flex h-12 w-full rounded-xl border border-gray-200 bg-white px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary transition-all"
                  value={formData.pricingType}
                  onChange={e => setFormData({...formData, pricingType: e.target.value})}
                >
                  <option value="daily">Daily</option>
                  <option value="hourly">Hourly</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Price (₹)</label>
                <Input 
                  type="number" 
                  placeholder="500" 
                  value={formData.price}
                  onChange={e => setFormData({...formData, price: e.target.value})}
                  required
                  className="h-12"
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1">Location</label>
                <Input 
                  placeholder="City, Area" 
                  value={formData.location}
                  onChange={e => setFormData({...formData, location: e.target.value})}
                  required
                  className="h-12"
                />
              </div>
            </div>

            <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 space-y-4">
              <h3 className="font-bold text-gray-900 text-sm uppercase tracking-wider mb-2">Payment Details</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">UPI ID</label>
                  <Input 
                    placeholder="provider@upi" 
                    value={formData.upiId}
                    onChange={e => setFormData({...formData, upiId: e.target.value})}
                    className="h-11 bg-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone Number</label>
                  <Input 
                    placeholder="9876543210" 
                    value={formData.phone}
                    onChange={e => setFormData({...formData, phone: e.target.value})}
                    className="h-11 bg-white"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1">Image</label>
              <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 flex flex-col items-center justify-center bg-gray-50 hover:bg-gray-100 transition-colors">
                <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-sm mb-3">
                  <span className="text-xl">📸</span>
                </div>
                <Input 
                  type="file" 
                  accept="image/*"
                  onChange={(e) => setImageFile(e.target.files?.[0] || null)}
                  className="border-none shadow-none bg-transparent w-full cursor-pointer" 
                />
                <p className="text-xs text-gray-500 mt-2">Maximum file size: 5MB</p>
              </div>
              <p className="text-sm font-medium text-gray-400 my-4 text-center">— OR PROVIDE URL —</p>
              <Input 
                type="url" 
                placeholder="https://example.com/image.jpg" 
                className="h-12" 
                value={formData.imageUrl}
                onChange={e => setFormData({...formData, imageUrl: e.target.value})}
              />
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Terms & Conditions</label>
              <textarea
                className="flex w-full rounded-xl border border-gray-200 bg-white px-3.5 py-3 text-sm placeholder:text-gray-400 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary min-h-[100px] resize-none transition-all"
                placeholder="Late fees, deposits, rules..."
                value={formData.terms}
                onChange={e => setFormData({...formData, terms: e.target.value})}
              />
            </div>

            <Button type="submit" className="w-full text-base font-bold h-14 mt-4 shadow-lg shadow-orange-100 rounded-2xl">
              🚀 Publish Service
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
