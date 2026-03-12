'use client';

import { useState, useRef, useEffect } from 'react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { User, Phone, MapPin, CreditCard, FileText, Camera, Save } from 'lucide-react';

export default function ProfilePage() {
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({
    name: 'User',
    phone: '+91 9876543210',
    location: 'Hyderabad, India',
    upiId: 'user@upi',
    bio: '',
    avatar: 'https://images.unsplash.com/photo-1599566150163-29194dcaad36?q=80&w=200&auto=format&fit=crop'
  });

  // Load saved profile from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('rentflow_mock_profile');
    if (saved) {
      try { setFormData(JSON.parse(saved)); } catch {}
    } else {
      // First time: at least pre-fill name from login
      const name = localStorage.getItem('rentflow_mock_name') || 'User';
      setFormData(prev => ({ ...prev, name }));
    }
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleAvatarChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({ ...prev, avatar: reader.result as string }));
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      // Persist all profile fields to localStorage
      localStorage.setItem('rentflow_mock_profile', JSON.stringify(formData));
      // Also keep the name key in sync (used by other parts of the app)
      localStorage.setItem('rentflow_mock_name', formData.name);
      setLoading(false);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    }, 400);
  };

  const fields = [
    { name: 'name', label: 'Full Name', icon: User, placeholder: 'Your full name', type: 'text' },
    { name: 'phone', label: 'Phone Number', icon: Phone, placeholder: '+91 XXXXXXXXXX', type: 'tel' },
    { name: 'location', label: 'Location', icon: MapPin, placeholder: 'City, Area', type: 'text' },
    { name: 'upiId', label: 'UPI ID', icon: CreditCard, placeholder: 'you@upi', type: 'text', hint: 'Seekers will send payments to this UPI ID.' },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100 py-8 px-4">
      <div className="container mx-auto max-w-2xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900">Profile Settings</h1>
          <p className="text-gray-500 mt-1">Manage your public profile and account details</p>
        </div>

        <div className="bg-white/60 backdrop-blur-xl border border-white/40 shadow-2xl rounded-3xl overflow-hidden">
          {/* Avatar banner */}
          <div className="h-28 bg-gradient-to-r from-orange-500 to-orange-400 relative" />

          <form onSubmit={handleSave} className="p-6 sm:p-8">
            {/* Avatar */}
            <div className="flex flex-col sm:flex-row items-start sm:items-end gap-5 -mt-16 mb-8">
              <div className="relative flex-shrink-0">
                <div className="w-24 h-24 rounded-2xl overflow-hidden border-4 border-white shadow-xl">
                  <img src={formData.avatar} alt="Avatar" className="w-full h-full object-cover" />
                </div>
                <button
                  type="button"
                  className="absolute -bottom-2 -right-2 w-8 h-8 bg-primary text-white rounded-xl flex items-center justify-center shadow-lg border-2 border-white hover:bg-primary-hover transition-all duration-200 hover:scale-110"
                  onClick={() => fileInputRef.current?.click()}
                  title="Change photo"
                >
                  <Camera size={14} />
                </button>
                <input
                  type="file"
                  ref={fileInputRef}
                  className="hidden"
                  accept="image/*"
                  onChange={handleAvatarChange}
                />
              </div>
              <div className="sm:mb-2">
                <h2 className="text-xl font-black text-gray-900">{formData.name}</h2>
                <p className="text-sm text-gray-500 flex items-center gap-1 mt-0.5">
                  <MapPin size={12} /> {formData.location}
                </p>
              </div>
            </div>

            {/* Fields */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5 mb-5">
              {fields.slice(0, 2).map(({ name, label, icon: Icon, placeholder, type }) => (
                <div key={name}>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                    <Icon size={13} className="text-gray-400" /> {label}
                  </label>
                  <Input name={name} type={type} value={(formData as any)[name]} onChange={handleChange} placeholder={placeholder} />
                </div>
              ))}
            </div>

            <div className="space-y-5 mb-5">
              {fields.slice(2).map(({ name, label, icon: Icon, placeholder, type, hint }: any) => (
                <div key={name}>
                  <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                    <Icon size={13} className="text-gray-400" /> {label}
                  </label>
                  <Input name={name} type={type} value={(formData as any)[name]} onChange={handleChange} placeholder={placeholder} />
                  {hint && <p className="text-xs text-gray-400 mt-1">{hint}</p>}
                </div>
              ))}

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-1.5 flex items-center gap-1.5">
                  <FileText size={13} className="text-gray-400" /> Bio
                </label>
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  className="flex w-full rounded-xl border border-gray-200 bg-white/80 px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 focus:border-transparent min-h-[100px] resize-none transition-all"
                  placeholder="Tell others a bit about yourself..."
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" size="lg" disabled={loading} className="px-8 rounded-2xl gap-2">
                <Save size={16} />
                {loading ? 'Saving...' : saved ? '✓ Saved!' : 'Save Changes'}
              </Button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
