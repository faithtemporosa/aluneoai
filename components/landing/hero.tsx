'use client';

import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

const avatars = [
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
  'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
];

export function Hero() {
  return (
    <section className="relative min-h-[90vh] flex items-center">
      <div className="container relative mx-auto px-6 md:px-12 lg:px-20 py-20 md:py-28">
        <div className="max-w-4xl">
          {/* Social Proof */}
          <div className="flex items-center gap-3 mb-8">
            <div className="flex -space-x-2">
              {avatars.map((src, i) => (
                <img
                  key={i}
                  src={src}
                  alt=""
                  className="w-8 h-8 rounded-full border-2 border-[#FAFAF8] object-cover"
                />
              ))}
            </div>
            <span className="text-sm text-slate-600">
              Trusted by <span className="font-medium text-slate-900">500+</span> sales teams
            </span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold tracking-tight text-slate-900 mb-6 leading-[1.1]">
            Everyone does outreach.
            <br />
            <span className="text-teal-600">Almost nobody gets replies.</span>
          </h1>

          {/* Subheadline */}
          <p className="text-lg md:text-xl text-slate-600 max-w-2xl mb-10 leading-relaxed">
            AluneoAi finds your ideal prospects and writes personalized messages that actually sound human — so you stop getting ignored and start booking calls.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-start gap-4 mb-16">
            <Link href="/signup">
              <button className="bg-slate-900 text-white font-medium px-6 py-3.5 rounded-lg hover:bg-slate-800 transition-colors flex items-center gap-2">
                Start Free Trial
                <ArrowRight className="h-4 w-4" />
              </button>
            </Link>
            <Link href="#features">
              <button className="text-slate-600 font-medium px-6 py-3.5 hover:text-slate-900 transition-colors">
                See what&apos;s inside
              </button>
            </Link>
          </div>

          {/* Stats */}
          <div className="flex flex-wrap gap-8">
            <div>
              <div className="text-2xl font-bold text-teal-600">10K+</div>
              <div className="text-sm text-slate-500">Leads found</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-teal-600">35%</div>
              <div className="text-sm text-slate-500">Reply rate</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-teal-600">24/7</div>
              <div className="text-sm text-slate-500">AI available</div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
