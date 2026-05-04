import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';

export default function AboutPage() {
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
        <h1 className="text-4xl md:text-5xl font-bold text-slate-900 mb-6">
          About AluneoAi
        </h1>

        <div className="prose prose-slate max-w-none">
          <p className="text-xl text-slate-600 mb-8">
            We're building the future of AI-powered lead generation and outreach.
          </p>

          <div className="space-y-6 text-slate-600">
            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Our Mission</h2>
              <p>
                At AluneoAi, we believe that personalized outreach shouldn't be hard. Our mission is to help sales teams connect with their ideal prospects through AI-powered lead discovery and personalized message generation.
              </p>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">What We Do</h2>
              <p>
                AluneoAi combines advanced AI technology with simple, intuitive tools to help you:
              </p>
              <ul className="list-disc pl-6 space-y-2 my-4">
                <li>Find and verify your ideal prospects in seconds</li>
                <li>Generate personalized messages that actually get replies</li>
                <li>Manage your outreach pipeline in one place</li>
                <li>Track what works and optimize your approach</li>
              </ul>
            </section>

            <section>
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Why Choose Us</h2>
              <p>
                Unlike other tools that just send mass emails, AluneoAi focuses on quality over quantity. Every message is personalized, every lead is qualified, and every conversation is tracked—so you can focus on closing deals instead of chasing leads.
              </p>
            </section>

            <section className="bg-white rounded-2xl p-8 border border-slate-200">
              <h2 className="text-2xl font-bold text-slate-900 mb-4">Get Started Today</h2>
              <p className="mb-6">
                Join 500+ sales teams who are already getting more replies with AluneoAi.
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 bg-slate-900 text-white font-medium px-6 py-3 rounded-lg hover:bg-slate-800 transition-colors"
              >
                Start Free Trial
              </Link>
            </section>
          </div>
        </div>
      </main>
    </div>
  );
}
