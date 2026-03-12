'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';

const categories = [
  { icon: '🚗', label: 'Vehicles', color: 'from-blue-400 to-blue-600' },
  { icon: '📷', label: 'Cameras', color: 'from-purple-400 to-purple-600' },
  { icon: '🔧', label: 'Tools', color: 'from-green-400 to-green-600' },
  { icon: '💻', label: 'Electronics', color: 'from-cyan-400 to-cyan-600' },
  { icon: '🎉', label: 'Party Equipment', color: 'from-pink-400 to-pink-600' },
  { icon: '🏠', label: 'Home Services', color: 'from-amber-400 to-amber-600' },
];

const stats = [
  { value: '1,240+', label: 'Active Services' },
  { value: '5,000+', label: 'Trusted Users' },
  { value: '12k+', label: 'Bookings Done' },
];

export default function HomePage() {
  const router = useRouter();

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100">

      {/* ── Hero ── */}
      <section className="relative overflow-hidden pt-16 pb-24 px-4">
        {/* Decorative blobs */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-orange-200/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3 pointer-events-none" />
        <div className="absolute bottom-0 left-0 w-72 h-72 bg-amber-200/20 rounded-full blur-3xl translate-y-1/2 -translate-x-1/3 pointer-events-none" />

        <div className="max-w-7xl mx-auto px-6 grid md:grid-cols-2 gap-12 items-center relative">
          {/* Left text */}
          <div>
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-orange-100 text-orange-600 text-sm font-semibold mb-6 border border-orange-200/60">
              ⭐ India&apos;s #1 Rental Marketplace
            </div>
            <h1 className="text-6xl font-extrabold tracking-tight text-gray-900 leading-tight mb-5">
              Rent <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-500 to-amber-500">Anything,</span>{' '}
              Anytime
            </h1>
            <p className="text-lg text-gray-500 max-w-lg mb-8 leading-relaxed">
              Connect with trusted providers for all your rental needs — vehicles, cameras, tools and more.
            </p>
            <div className="flex flex-wrap gap-4 mb-10">
              <Button
                size="lg"
                className="rounded-2xl shadow-lg shadow-orange-200/60 gap-2"
                onClick={() => router.push('/signup')}
              >
                Start for Free &rarr;
              </Button>
              <Button
                variant="outline"
                size="lg"
                className="rounded-2xl gap-2"
                onClick={() => router.push('/browse')}
              >
                Browse Services
              </Button>
            </div>
            {/* Stats */}
            <div className="flex flex-wrap gap-6">
              {stats.map(s => (
                <div key={s.label}>
                  <p className="text-2xl font-extrabold text-primary">{s.value}</p>
                  <p className="text-xs text-gray-500 font-medium">{s.label}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Right image / glass card */}
          <div className="relative hidden md:block">
            <div className="rounded-3xl overflow-hidden shadow-2xl border border-white/40 bg-white/40 backdrop-blur-sm">
              <img
                src="https://images.unsplash.com/photo-1568605117036-5fe5e7bab0b7?auto=format&fit=crop&w=900&q=80"
                alt="Luxury car for rent"
                className="w-full h-80 object-cover"
              />
            </div>
            {/* Floating stats badge */}
            <div className="absolute -bottom-4 -left-4 bg-white/80 backdrop-blur-xl border border-white/50 shadow-xl rounded-2xl px-5 py-3 flex items-center gap-3">
              <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center text-green-600 text-lg">📈</div>
              <div>
                <p className="text-xs text-gray-500">This week</p>
                <p className="text-sm font-bold text-gray-900">500+ bookings made</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Categories ── */}
      <section className="max-w-7xl mx-auto px-6 pb-20">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-2">Browse by Category</h2>
          <p className="text-gray-500 text-lg">Find exactly what you need</p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {categories.map(cat => (
            <Link
              key={cat.label}
              href={`/browse?category=${encodeURIComponent(cat.label)}`}
              className="group flex flex-col items-center justify-center gap-3 p-5 bg-white/60 backdrop-blur-lg border border-white/40 shadow-md rounded-2xl hover:-translate-y-1 hover:shadow-xl transition-all duration-300 cursor-pointer"
            >
              <div className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-2xl shadow-md group-hover:scale-110 transition-transform duration-300`}>
                {cat.icon}
              </div>
              <span className="text-sm font-semibold text-gray-700 group-hover:text-primary transition-colors">{cat.label}</span>
            </Link>
          ))}
        </div>
      </section>

      {/* ── Why RentFlow ── */}
      <section className="bg-gradient-to-r from-orange-50 to-amber-50 border-y border-orange-100/60 py-20">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-extrabold tracking-tight text-gray-900 mb-2">Why RentFlow?</h2>
            <p className="text-gray-500 text-lg">Built for trust, speed, and simplicity</p>
          </div>
          <div className="grid md:grid-cols-3 gap-6">
            {[
              { icon: '✅', title: 'Verified Providers', desc: 'Every service provider is manually reviewed and verified before listing.' },
              { icon: '📦', title: 'Wide Selection', desc: 'From vehicles to cameras to tools — rent anything in minutes.' },
              { icon: '💳', title: 'Secure Payments', desc: 'UPI-based payments with instant confirmation and provider verification.' },
            ].map(f => (
              <div key={f.title} className="bg-white/60 backdrop-blur-lg border border-white/40 shadow-lg rounded-2xl p-7 hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
                <div className="text-4xl mb-4">{f.icon}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">{f.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="max-w-7xl mx-auto px-6 py-20">
        <div className="relative overflow-hidden bg-gradient-to-r from-orange-500 to-orange-600 rounded-3xl p-10 text-center shadow-2xl shadow-orange-200/60">
          <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/4 pointer-events-none" />
          <h2 className="text-4xl font-extrabold text-white mb-3">Ready to Rent or Earn?</h2>
          <p className="text-orange-100 text-lg mb-8 max-w-xl mx-auto">Join thousands of users who trust RentFlow for everyday rentals.</p>
          <div className="flex flex-wrap gap-4 justify-center">
            <Link href="/signup" className="bg-white text-orange-600 font-bold px-8 py-3 rounded-2xl hover:scale-105 hover:shadow-lg transition-all duration-200 shadow">
              Get Started Free
            </Link>
            <Link href="/browse" className="border border-white/40 text-white font-semibold px-8 py-3 rounded-2xl hover:bg-white/10 transition-all duration-200">
              Browse Listings
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
