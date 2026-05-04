import { Header, Hero, Features, Testimonials, CTA, Footer } from '@/components/landing';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAFAF8] relative">
      {/* Grid background */}
      <div className="fixed inset-0 grid-light-pattern pointer-events-none" />

      <Header />
      <main className="pt-16 relative">
        <Hero />
        <section id="features">
          <Features />
        </section>
        <section id="testimonials">
          <Testimonials />
        </section>
        <section id="pricing">
          <CTA />
        </section>
      </main>
      <Footer />
    </div>
  );
}
