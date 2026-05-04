'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/button';

export function Header() {
  return (
    <header className="fixed top-0 left-0 right-0 z-50 py-4 px-4 md:px-8">
      <div className="container mx-auto">
        {/* Main nav container - rounded rectangle */}
        <nav className="flex items-center justify-between h-14 px-4 md:px-6 bg-white/80 backdrop-blur-md rounded-full border border-slate-200/60 shadow-sm">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-teal-600 flex items-center justify-center">
              <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                <path d="M4 10 Q8 6, 12 10 T20 10" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
                <path d="M4 14 Q8 10, 12 14 T20 14" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
              </svg>
            </div>
            <span className="text-lg font-semibold text-slate-900">
              AluneoAi
            </span>
          </Link>

          {/* Navigation - Center */}
          <div className="hidden md:flex items-center gap-1 bg-slate-100/80 rounded-full px-2 py-1">
            <a href="#features" className="text-sm text-slate-600 hover:text-slate-900 hover:bg-white px-4 py-1.5 rounded-full transition-all">
              Features
            </a>
            <a href="#testimonials" className="text-sm text-slate-600 hover:text-slate-900 hover:bg-white px-4 py-1.5 rounded-full transition-all">
              Testimonials
            </a>
            <a href="#pricing" className="text-sm text-slate-600 hover:text-slate-900 hover:bg-white px-4 py-1.5 rounded-full transition-all">
              Pricing
            </a>
          </div>

          {/* Auth Buttons */}
          <div className="flex items-center gap-2">
            <Link href="/login">
              <Button variant="ghost" size="sm" className="text-slate-600 hover:text-slate-900 rounded-full">
                Sign in
              </Button>
            </Link>
            <Link href="/signup">
              <Button size="sm" className="bg-slate-900 hover:bg-slate-800 text-white rounded-full px-4">
                Get Started
              </Button>
            </Link>
          </div>
        </nav>
      </div>
    </header>
  );
}
