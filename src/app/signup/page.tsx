'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Mail, Lock, User } from 'lucide-react';

export default function SignupPage() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<'Seeker' | 'Provider'>('Seeker');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    if (typeof window !== 'undefined') {
      const usersDb: any[] = JSON.parse(localStorage.getItem('rentflow_mock_users_db') || '[]');
      const exists = usersDb.find((u: any) => u.email === email);
      if (exists) {
        setError('An account with this email already exists.');
        setLoading(false);
        return;
      }
      const newUser = { id: `user-${Date.now()}`, name, email, password, role };
      usersDb.push(newUser);
      localStorage.setItem('rentflow_mock_users_db', JSON.stringify(usersDb));
      localStorage.setItem('rentflow_mock_role', role);
      localStorage.setItem('rentflow_mock_name', name);
      router.push('/dashboard');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-orange-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <div className="bg-white/60 backdrop-blur-xl border border-white/40 shadow-2xl rounded-3xl p-8">
          {/* Logo */}
          <div className="text-center mb-7">
            <div className="w-16 h-16 bg-gradient-to-br from-orange-500 to-orange-600 rounded-2xl flex items-center justify-center text-white font-black text-2xl mx-auto mb-4 shadow-lg shadow-orange-200/60">
              R
            </div>
            <h1 className="text-2xl font-extrabold text-gray-900">Create your account</h1>
            <p className="text-gray-500 text-sm mt-1">Join India&apos;s fastest growing rental marketplace</p>
          </div>

          {/* Tab switcher */}
          <div className="flex rounded-xl bg-gray-100/80 p-1 mb-6">
            <button
              onClick={() => router.push('/login')}
              className="flex-1 py-2 text-sm font-semibold rounded-lg transition-all duration-200 text-gray-500 hover:text-gray-700"
            >
              Login
            </button>
            <button className="flex-1 py-2 text-sm font-semibold rounded-lg bg-white shadow text-primary transition-all duration-200">
              Sign up
            </button>
          </div>

          <form onSubmit={handleSignup} className="space-y-4">
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Full Name</label>
              <div className="relative">
                <User size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <Input type="text" placeholder="Your full name" value={name} onChange={e => setName(e.target.value)} required className="pl-10 h-12 rounded-xl bg-white/80" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Email address</label>
              <div className="relative">
                <Mail size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <Input type="email" placeholder="you@example.com" value={email} onChange={e => setEmail(e.target.value)} required className="pl-10 h-12 rounded-xl bg-white/80" />
              </div>
            </div>
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-1.5">Password</label>
              <div className="relative">
                <Lock size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                <Input type="password" placeholder="••••••••" value={password} onChange={e => setPassword(e.target.value)} required className="pl-10 h-12 rounded-xl bg-white/80" />
              </div>
            </div>

            {/* Role selection */}
            <div>
              <label className="block text-sm font-semibold text-gray-700 mb-2">I want to</label>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { value: 'Seeker', emoji: '🔍', title: 'Seeker', desc: 'Book services' },
                  { value: 'Provider', emoji: '🏠', title: 'Provider', desc: 'List services' },
                ].map(r => (
                  <button
                    key={r.value}
                    type="button"
                    onClick={() => setRole(r.value as 'Seeker' | 'Provider')}
                    className={`p-4 rounded-2xl border-2 text-left transition-all duration-200 hover:-translate-y-0.5 ${role === r.value ? 'border-orange-400 bg-orange-50/80 shadow-md' : 'border-gray-200 bg-white/60 hover:border-orange-200 hover:shadow-sm'}`}
                  >
                    <span className="text-2xl block mb-1">{r.emoji}</span>
                    <p className={`font-bold text-sm ${role === r.value ? 'text-primary' : 'text-gray-800'}`}>{r.title}</p>
                    <p className="text-xs text-gray-500">{r.desc}</p>
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <div className="bg-red-50 border border-red-200 text-red-600 p-3 rounded-xl text-sm font-medium">{error}</div>
            )}

            <Button type="submit" className="w-full h-12 text-base rounded-2xl shadow-lg shadow-orange-200/60 mt-2" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account →'}
            </Button>
          </form>

          <p className="text-center text-sm text-gray-500 mt-5">
            Already have an account?{' '}
            <button onClick={() => router.push('/login')} className="text-primary font-semibold hover:underline">Sign in</button>
          </p>
        </div>
      </div>
    </div>
  );
}
