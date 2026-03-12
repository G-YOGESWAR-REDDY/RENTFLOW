'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import { SeekerDashboard } from '@/components/dashboard/SeekerDashboard';
import { ProviderDashboard } from '@/components/dashboard/ProviderDashboard';
import { Search, MessageSquare, ClipboardList, Briefcase, User, CalendarDays, LayoutDashboard } from 'lucide-react';

const MOCK_USER = { id: 'user-1', name: 'User', email: 'user@example.com', role: 'Provider' };

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUser = async () => {
      let role = 'Seeker', name = 'User';
      if (typeof window !== 'undefined') {
        const storedRole = localStorage.getItem('rentflow_mock_role');
        const storedName = localStorage.getItem('rentflow_mock_name');
        if (storedRole) role = storedRole;
        if (storedName) name = storedName;
      }
      setUser({ ...MOCK_USER, role, name });
      setLoading(false);
    };
    fetchUser();
  }, [router]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 via-white to-orange-100">
        <div className="text-center">
          <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
          <p className="text-gray-500 font-medium">Loading dashboard…</p>
        </div>
      </div>
    );
  }

  if (!user) return null;

  const seekerActions = [
    { icon: Search, label: 'Browse Services', desc: 'Discover listings', path: '/browse', color: 'bg-blue-50 text-blue-600' },
    { icon: MessageSquare, label: 'Messages', desc: 'Chat with providers', path: '/messages', color: 'bg-green-50 text-green-600' },
    { icon: User, label: 'My Profile', desc: 'Manage account', path: '/profile', color: 'bg-purple-50 text-purple-600' },
    { icon: CalendarDays, label: 'My Bookings', desc: 'View all bookings', path: '/dashboard', color: 'bg-orange-50 text-orange-600' },
  ];
  const providerActions = [
    { icon: ClipboardList, label: 'Booking Requests', desc: 'Review requests', path: '/requests', color: 'bg-orange-50 text-orange-600' },
    { icon: Briefcase, label: 'My Services', desc: 'Manage listings', path: '/my-services', color: 'bg-blue-50 text-blue-600' },
    { icon: MessageSquare, label: 'Messages', desc: 'Chat with seekers', path: '/messages', color: 'bg-green-50 text-green-600' },
    { icon: User, label: 'My Profile', desc: 'Edit profile', path: '/profile', color: 'bg-purple-50 text-purple-600' },
  ];
  const quickActions = user.role === 'Seeker' ? seekerActions : providerActions;

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100 py-8 px-4">
      <div className="max-w-7xl mx-auto">

        {/* Welcome banner */}
        <div className="relative overflow-hidden bg-gradient-to-r from-orange-500 to-orange-600 rounded-3xl p-8 mb-8 shadow-2xl shadow-orange-200/60">
          <div className="absolute top-0 right-0 w-72 h-72 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
          <div className="absolute bottom-0 right-28 w-36 h-36 bg-white/5 rounded-full translate-y-1/2 pointer-events-none" />
          <div className="relative">
            <p className="text-orange-200 text-sm font-medium mb-1">{user.role} &middot; RentFlow Dashboard</p>
            <h1 className="text-4xl font-extrabold text-white mb-2">Welcome back, {user.name}! 👋</h1>
            <p className="text-orange-100 text-sm max-w-xl">
              {user.role === 'Seeker'
                ? 'Browse rentals, view your bookings, and manage your account.'
                : 'Manage your listings, verify payments, and respond to booking requests.'}
            </p>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="mb-8">
          <h2 className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-4 flex items-center gap-2">
            <LayoutDashboard size={13} /> Quick Actions
          </h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {quickActions.map(({ icon: Icon, label, desc, path, color }) => (
              <button
                key={label}
                onClick={() => router.push(path)}
                className="group bg-white/60 backdrop-blur-lg border border-white/40 shadow-md rounded-2xl p-5 text-left hover:-translate-y-1 hover:shadow-xl transition-all duration-300"
              >
                <div className={`w-12 h-12 rounded-2xl flex items-center justify-center mb-4 ${color} group-hover:scale-110 transition-transform duration-200`}>
                  <Icon size={22} />
                </div>
                <p className="font-bold text-gray-900 text-sm">{label}</p>
                <p className="text-xs text-gray-400 mt-0.5">{desc}</p>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content */}
        <div className="bg-white/60 backdrop-blur-lg border border-white/40 shadow-xl rounded-3xl p-6 sm:p-8">
          {user.role === 'Seeker' ? <SeekerDashboard user={user} /> : <ProviderDashboard user={user} />}
        </div>
      </div>
    </div>
  );
}
