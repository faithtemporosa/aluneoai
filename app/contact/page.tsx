import Link from 'next/link';
import { ArrowLeft, Mail, MessageSquare } from 'lucide-react';

export default function ContactPage() {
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
      <main className="container mx-auto px-6 py-16 max-w-4xl">
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-4">
          Contact Us
        </h1>
        <p className="text-xl text-slate-600 mb-12">
          Get in touch with our team
        </p>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Email Contact */}
          <div className="bg-white rounded-2xl p-8 border border-slate-200">
            <div className="w-12 h-12 rounded-lg bg-teal-100 flex items-center justify-center mb-4">
              <Mail className="h-6 w-6 text-teal-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Email Us</h2>
            <p className="text-slate-600 mb-4">
              For general inquiries and support
            </p>
            <a
              href="mailto:support@aluneoai.com"
              className="text-teal-600 hover:text-teal-700 font-medium"
            >
              support@aluneoai.com
            </a>
          </div>

          {/* Sales Contact */}
          <div className="bg-white rounded-2xl p-8 border border-slate-200">
            <div className="w-12 h-12 rounded-lg bg-lime-100 flex items-center justify-center mb-4">
              <MessageSquare className="h-6 w-6 text-lime-600" />
            </div>
            <h2 className="text-xl font-bold text-slate-900 mb-2">Sales</h2>
            <p className="text-slate-600 mb-4">
              Interested in AluneoAi for your team?
            </p>
            <a
              href="mailto:sales@aluneoai.com"
              className="text-lime-600 hover:text-lime-700 font-medium"
            >
              sales@aluneoai.com
            </a>
          </div>
        </div>

        {/* Additional Info */}
        <div className="mt-12 bg-white rounded-2xl p-8 border border-slate-200">
          <h2 className="text-2xl font-bold text-slate-900 mb-4">
            Prefer to try it yourself?
          </h2>
          <p className="text-slate-600 mb-6">
            Start your free trial today and see how AluneoAi can transform your outreach.
          </p>
          <Link
            href="/signup"
            className="inline-flex items-center gap-2 bg-slate-900 text-white font-medium px-6 py-3 rounded-lg hover:bg-slate-800 transition-colors"
          >
            Start Free Trial
          </Link>
        </div>
      </main>
    </div>
  );
}
