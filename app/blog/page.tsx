import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function BlogPage() {
  return (
    <div className="min-h-screen bg-[#FAFAF8]">
      {/* Header */}
      <header className="border-b border-slate-200 bg-white/80 backdrop-blur-md">
        <div className="container mx-auto px-6 py-4">
          <Link href="/" className="inline-flex items-center gap-2 text-slate-600 hover:text-slate-900 transition-colors">
            <ArrowLeft className="h-4 w-4" />
            Back to Home
          </Link>
        </div>
      </header>

      {/* Content */}
      <main className="container mx-auto px-6 py-16 max-w-6xl">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
          Blog
        </h1>
        <p className="text-xl text-slate-600 mb-12">
          Tips, insights, and best practices for AI-powered outreach
        </p>

        {/* Coming Soon Message */}
        <div className="bg-white rounded-2xl p-12 border border-slate-200 text-center">
          <div className="max-w-2xl mx-auto">
            <h2 className="text-2xl font-bold text-slate-900 mb-4">
              Coming Soon
            </h2>
            <p className="text-slate-600 mb-8">
              We're working on bringing you valuable content about lead generation, AI-powered outreach, and sales best practices. Check back soon!
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 bg-slate-900 text-white font-medium px-6 py-3 rounded-lg hover:bg-slate-800 transition-colors"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}
