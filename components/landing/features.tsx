'use client';

import { Search, Users, MessageSquare, Target, Zap, BarChart3 } from 'lucide-react';

const mainFeatures = [
  {
    number: '01',
    title: 'AI-Powered Lead Discovery',
    description:
      'Find your ideal prospects in seconds. Just describe who you\'re looking for and our AI finds verified contacts with emails and LinkedIn profiles.',
    icon: Search,
  },
  {
    number: '02',
    title: 'Personalized Message Generation',
    description:
      'No more copy-paste templates. Our AI writes messages that reference their company, recent news, and pain points.',
    icon: MessageSquare,
  },
  {
    number: '03',
    title: 'Simple Pipeline Management',
    description:
      'Keep track of every conversation in one place. See who replied and who\'s ready for a follow-up.',
    icon: Users,
    isNew: true,
  },
];

const additionalFeatures = [
  {
    title: 'Smart Targeting',
    description: 'AI learns your ideal customer profile over time.',
    icon: Target,
  },
  {
    title: 'One-Click Research',
    description: 'Get company info and talking points instantly.',
    icon: Zap,
  },
  {
    title: 'Analytics',
    description: 'See what messages work best.',
    icon: BarChart3,
  },
];

export function Features() {
  return (
    <section className="py-24">
      <div className="container mx-auto px-6 md:px-12 lg:px-20">
        {/* Main Card - Dark with neon green accents */}
        <div className="relative overflow-hidden bg-slate-900 rounded-2xl border border-slate-800 p-8 md:p-12 lg:p-16 max-w-5xl mx-auto">
          {/* Animated Wave Background */}
          <div className="absolute inset-0 z-0">
            <svg
              className="absolute bottom-0 left-0 w-full h-full opacity-10"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 1440 320"
              preserveAspectRatio="none"
            >
              <path
                fill="url(#wave-gradient-features-1)"
                fillOpacity="1"
                d="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,122.7C672,117,768,139,864,138.7C960,139,1056,117,1152,96C1248,75,1344,53,1392,42.7L1440,32L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
              >
                <animate
                  attributeName="d"
                  dur="10s"
                  repeatCount="indefinite"
                  values="M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,122.7C672,117,768,139,864,138.7C960,139,1056,117,1152,96C1248,75,1344,53,1392,42.7L1440,32L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z;
                          M0,160L48,170.7C96,181,192,203,288,197.3C384,192,480,160,576,138.7C672,117,768,107,864,122.7C960,139,1056,181,1152,186.7C1248,192,1344,160,1392,144L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z;
                          M0,96L48,112C96,128,192,160,288,160C384,160,480,128,576,122.7C672,117,768,139,864,138.7C960,139,1056,117,1152,96C1248,75,1344,53,1392,42.7L1440,32L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
                />
              </path>
              <defs>
                <linearGradient id="wave-gradient-features-1" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#84cc16" />
                  <stop offset="100%" stopColor="#65a30d" />
                </linearGradient>
              </defs>
            </svg>
            <svg
              className="absolute bottom-0 left-0 w-full h-full opacity-5"
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 1440 320"
              preserveAspectRatio="none"
            >
              <path
                fill="url(#wave-gradient-features-2)"
                fillOpacity="1"
                d="M0,224L48,213.3C96,203,192,181,288,186.7C384,192,480,224,576,224C672,224,768,192,864,165.3C960,139,1056,117,1152,128C1248,139,1344,181,1392,202.7L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
              >
                <animate
                  attributeName="d"
                  dur="15s"
                  repeatCount="indefinite"
                  values="M0,224L48,213.3C96,203,192,181,288,186.7C384,192,480,224,576,224C672,224,768,192,864,165.3C960,139,1056,117,1152,128C1248,139,1344,181,1392,202.7L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z;
                          M0,192L48,181.3C96,171,192,149,288,154.7C384,160,480,192,576,197.3C672,203,768,181,864,154.7C960,128,1056,96,1152,101.3C1248,107,1344,149,1392,170.7L1440,192L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z;
                          M0,224L48,213.3C96,203,192,181,288,186.7C384,192,480,224,576,224C672,224,768,192,864,165.3C960,139,1056,117,1152,128C1248,139,1344,181,1392,202.7L1440,224L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z"
                />
              </path>
              <defs>
                <linearGradient id="wave-gradient-features-2" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#a3e635" />
                  <stop offset="100%" stopColor="#84cc16" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Section Header - Centered */}
          <div className="text-center mb-16 relative z-10">
            <p className="text-sm font-medium text-lime-400 mb-3">Everything included</p>
            <h2 className="text-3xl md:text-4xl font-bold text-stone-100 mb-4">
              One tool. Everything you need.
            </h2>
            <p className="text-lg text-stone-400 max-w-xl mx-auto">
              Find leads, write messages, track conversations — all connected, all AI-powered.
            </p>
          </div>

          {/* Main Features */}
          <div className="grid md:grid-cols-3 gap-8 mb-16 relative z-10">
            {mainFeatures.map((feature) => (
              <div key={feature.number} className="text-center">
                <div className="flex items-center justify-center gap-2 mb-4">
                  <span className="text-sm font-medium text-lime-400">{feature.number}</span>
                  {feature.isNew && (
                    <span className="text-xs font-medium text-slate-900 bg-lime-400 px-2 py-0.5 rounded">New</span>
                  )}
                </div>
                <h3 className="text-lg font-semibold text-stone-100 mb-3">
                  {feature.title}
                </h3>
                <p className="text-stone-400 text-sm leading-relaxed">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>

          {/* Additional Features */}
          <div className="border-t border-slate-700 pt-12 relative z-10">
            <p className="text-sm font-medium text-stone-500 text-center mb-8">Also included</p>
            <div className="grid md:grid-cols-3 gap-6">
              {additionalFeatures.map((feature) => (
                <div key={feature.title} className="flex items-start gap-3">
                  <div className="w-9 h-9 rounded-lg bg-slate-800 flex items-center justify-center flex-shrink-0">
                    <feature.icon className="h-4 w-4 text-lime-400" />
                  </div>
                  <div>
                    <h4 className="font-medium text-stone-100 text-sm mb-1">{feature.title}</h4>
                    <p className="text-xs text-stone-500">{feature.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
