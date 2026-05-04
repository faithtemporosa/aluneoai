'use client';

import { Quote } from 'lucide-react';

const testimonials = [
  {
    name: 'Sarah Chen',
    role: 'Founder, GrowthLabs',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&h=100&fit=crop&crop=face',
    quote: 'Went from 5% reply rate to 32% in two weeks. The AI messages sound exactly like how I would write them.',
    featured: true,
  },
  {
    name: 'Marcus Johnson',
    role: 'Sales Director',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face',
    quote: 'Finally, a tool that gets cold outreach right. No more spending hours researching prospects.',
  },
  {
    name: 'Emily Rodriguez',
    role: 'Agency Owner',
    avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=100&h=100&fit=crop&crop=face',
    quote: 'Used AluneoAi to build a 6-figure lead gen service. The personalization makes the difference.',
    featured: true,
  },
  {
    name: 'David Park',
    role: 'Startup Founder',
    initial: 'D',
    quote: 'Book 3-4 meetings per week now instead of 1-2. The AI does the hard work.',
  },
  {
    name: 'Lisa Thompson',
    role: 'BDR Manager',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
    quote: 'My team\'s productivity doubled. They focus on calls now, not research.',
  },
  {
    name: 'Michael Brooks',
    role: 'Consultant',
    initial: 'M',
    quote: 'Closed my first client within a week of using it.',
    featured: true,
  },
];

export function Testimonials() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-6 md:px-12 lg:px-20">
        {/* Section Header - Centered */}
        <div className="text-center mb-16">
          <p className="text-sm font-medium text-lime-500 mb-3">Testimonials</p>
          <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
            Don&apos;t take our word for it.
          </h2>
          <p className="text-lg text-slate-600 max-w-xl mx-auto">
            Join 500+ sales teams who transformed their outreach with AluneoAi
          </p>
        </div>

        {/* Testimonials Grid - Creative Layout */}
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 max-w-5xl mx-auto">
          {testimonials.map((testimonial, index) => (
            <div
              key={index}
              className={`
                relative overflow-hidden rounded-2xl p-6
                bg-slate-900 border border-slate-800
                ${testimonial.featured ? 'ring-1 ring-lime-400/30' : ''}
                hover:border-slate-700 transition-all duration-300
                group
              `}
            >
              {/* Decorative quote icon */}
              <Quote className="absolute top-4 right-4 h-8 w-8 text-lime-400/10 group-hover:text-lime-400/20 transition-colors" />

              {/* Neon glow effect on featured cards */}
              {testimonial.featured && (
                <div className="absolute -top-20 -right-20 w-40 h-40 bg-lime-400/5 rounded-full blur-3xl" />
              )}

              <div className="relative">
                {/* Quote */}
                <p className="text-stone-300 leading-relaxed mb-6 text-sm">
                  &ldquo;{testimonial.quote}&rdquo;
                </p>

                {/* Author */}
                <div className="flex items-center gap-3">
                  {testimonial.avatar ? (
                    <img
                      src={testimonial.avatar}
                      alt={testimonial.name}
                      className="w-10 h-10 rounded-full object-cover ring-2 ring-slate-800"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-lime-400/20 text-lime-400 flex items-center justify-center font-semibold text-sm">
                      {testimonial.initial}
                    </div>
                  )}
                  <div>
                    <div className="font-medium text-stone-100 text-sm">{testimonial.name}</div>
                    <div className="text-xs text-lime-400/70">{testimonial.role}</div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
