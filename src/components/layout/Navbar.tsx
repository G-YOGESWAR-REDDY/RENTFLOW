'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { cn } from '../ui/Button';
import { LayoutDashboard, MessageSquare, User, LogOut, ChevronLeft, Menu, X, Briefcase, ClipboardList } from 'lucide-react';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<{name: string, role: string} | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const storedRole = localStorage.getItem('rentflow_mock_role');
      const storedName = localStorage.getItem('rentflow_mock_name');
      if (storedRole || storedName) {
        setUser({ name: storedName || 'User', role: storedRole || 'Seeker' });
      }
    }
  }, [pathname]);

  const handleLogout = () => {
    if (typeof window !== 'undefined') {
      localStorage.removeItem('rentflow_mock_role');
      localStorage.removeItem('rentflow_mock_name');
      setUser(null);
      router.push('/');
    }
  };

  const isActive = (path: string) => pathname === path;

  const navLinks = user ? [
    ...(user.role === 'Provider' ? [
      { href: '/requests', label: 'Requests', icon: ClipboardList },
      { href: '/my-services', label: 'My Services', icon: Briefcase },
    ] : []),
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/messages', label: 'Messages', icon: MessageSquare },
    { href: '/profile', label: 'Profile', icon: User },
  ] : [];

  return (
    <nav className={cn(
      'sticky top-0 z-50 w-full transition-all duration-300',
      scrolled
        ? 'bg-white/80 backdrop-blur-xl border-b border-white/40 shadow-lg'
        : 'bg-white/70 backdrop-blur-lg border-b border-white/40 shadow-sm'
    )}>
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        {/* Left: Back + Logo */}
        <div className="flex items-center gap-3">
          {pathname !== '/' && (
            <button
              onClick={() => router.back()}
              className="text-gray-400 hover:text-primary transition-all duration-200 flex items-center justify-center w-8 h-8 rounded-full hover:bg-orange-50"
            >
              <ChevronLeft size={20} />
            </button>
          )}
          <Link href="/" className="flex items-center gap-2 group">
            <div className="bg-gradient-to-br from-orange-500 to-orange-600 text-white w-9 h-9 rounded-xl flex items-center justify-center font-black text-lg shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all duration-200">
              R
            </div>
            <span className="font-black text-xl tracking-tight hidden sm:block text-gray-900">
              Rent<span className="text-primary">Flow</span>
            </span>
          </Link>
        </div>

        {/* Center: Nav Links */}
        <div className="hidden md:flex items-center gap-1">
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={cn(
                'flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200',
                isActive(href)
                  ? 'bg-orange-50 text-primary'
                  : 'text-gray-600 hover:text-orange-500 hover:bg-orange-50/60'
              )}
            >
              <Icon size={15} />
              {label}
            </Link>
          ))}
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          <Link
            href="/browse"
            className={cn(
              'hidden sm:flex items-center px-3 py-2 rounded-xl text-sm font-medium transition-all duration-200',
              isActive('/browse') ? 'bg-orange-50 text-primary' : 'text-gray-600 hover:text-orange-500 hover:bg-orange-50/60'
            )}
          >
            Browse
          </Link>

          {user ? (
            <div className="flex items-center gap-2 border-l border-gray-100 pl-3 ml-1">
              <Link href="/profile" className="hidden sm:flex items-center gap-2 group">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-orange-100 to-amber-100 text-primary font-bold text-sm flex items-center justify-center group-hover:shadow-md transition-all">
                  {user.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-semibold text-gray-700 hidden lg:block">{user.name}</span>
              </Link>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-xs font-medium text-gray-500 hover:text-red-500 px-2 py-1.5 rounded-lg hover:bg-red-50 transition-all duration-200"
              >
                <LogOut size={14} />
                <span className="hidden sm:block">Logout</span>
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 border-l border-gray-100 pl-3 ml-1">
              <Link href="/login" className="text-sm font-medium text-gray-600 hover:text-orange-500 transition-colors px-3 py-2 rounded-xl hover:bg-orange-50/60">
                Login
              </Link>
              <Link href="/signup" className="text-sm font-semibold bg-gradient-to-r from-orange-500 to-orange-600 text-white px-4 py-2 rounded-xl hover:shadow-lg hover:scale-105 transition-all duration-200 shadow">
                Get Started
              </Link>
            </div>
          )}

          <button
            className="md:hidden ml-1 p-2 rounded-xl text-gray-600 hover:bg-gray-50 transition-colors"
            onClick={() => setMobileOpen(o => !o)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/40 bg-white/80 backdrop-blur-xl px-4 py-3 space-y-1 shadow-xl">
          <Link href="/browse" className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-gray-700 hover:bg-orange-50 hover:text-orange-500 transition-colors" onClick={() => setMobileOpen(false)}>
            Browse
          </Link>
          {navLinks.map(({ href, label, icon: Icon }) => (
            <Link key={href} href={href} className={cn('flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium transition-colors', isActive(href) ? 'bg-orange-50 text-primary' : 'text-gray-700 hover:bg-orange-50 hover:text-orange-500')} onClick={() => setMobileOpen(false)}>
              <Icon size={16} /> {label}
            </Link>
          ))}
          {user && (
            <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="flex items-center gap-2 px-3 py-2.5 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 w-full transition-colors">
              <LogOut size={16} /> Logout
            </button>
          )}
        </div>
      )}
    </nav>
  );
}
