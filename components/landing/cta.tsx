'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export function CTA() {
  return (
    <section className="py-24 bg-white/80">
      <div className="container mx-auto px-6 md:px-12 lg:px-20">
        {/* Centered Content */}
        <div className="max-w-4xl mx-auto">
          {/* Lime Green Card */}
          <div className="relative overflow-hidden bg-lime-400 rounded-2xl p-8 md:p-12">
            {/* Grid Pattern Overlay */}
            <div className="absolute inset-0 opacity-20" style={{
              backgroundImage: 'linear-gradient(rgba(0, 0, 0, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0, 0, 0, 0.1) 1px, transparent 1px)',
              backgroundSize: '24px 24px'
            }} />

            <div className="relative flex flex-col md:flex-row items-center justify-between gap-8">
              {/* Left Side - Text Content */}
              <div className="flex-1 text-center md:text-left">
                <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">
                  Ready to start getting replies?
                </h2>
                <p className="text-lg text-slate-800 mb-2">
                  Join 500+ sales teams shipping AI-powered outreach.
                </p>
                <p className="text-sm text-slate-700">
                  New members every week.
                </p>

                <div className="mt-8 flex flex-col sm:flex-row items-center md:items-start md:justify-start justify-center gap-4">
                  <Link href="/signup">
                    <button className="bg-slate-900 text-white font-medium px-6 py-3.5 rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2">
                      Start Free Trial
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  </Link>
                </div>

                <div className="mt-4 flex items-center justify-center md:justify-start gap-6 text-sm text-slate-700">
                  <span>No credit card required</span>
                  <span>14-day free trial</span>
                </div>
              </div>

              {/* Right Side - Avatar Stack */}
              <div className="flex-shrink-0">
                <div className="flex -space-x-3">
                  <img
                    src="https://i.pravatar.cc/150?img=1"
                    alt="User avatar"
                    className="w-12 h-12 rounded-full border-2 border-lime-400 object-cover"
                  />
                  <img
                    src="https://i.pravatar.cc/150?img=5"
                    alt="User avatar"
                    className="w-12 h-12 rounded-full border-2 border-lime-400 object-cover"
                  />
                  <img
                    src="https://i.pravatar.cc/150?img=8"
                    alt="User avatar"
                    className="w-12 h-12 rounded-full border-2 border-lime-400 object-cover"
                  />
                  <img
                    src="https://i.pravatar.cc/150?img=12"
                    alt="User avatar"
                    className="w-12 h-12 rounded-full border-2 border-lime-400 object-cover"
                  />
                  <img
                    src="https://i.pravatar.cc/150?img=16"
                    alt="User avatar"
                    className="w-12 h-12 rounded-full border-2 border-lime-400 object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
