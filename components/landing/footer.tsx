'use client';

import Link from 'next/link';

const footerLinks = {
  product: [
    { label: 'Features', href: '#features' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Testimonials', href: '#testimonials' },
  ],
  company: [
    { label: 'About', href: '/about' },
    { label: 'Blog', href: '/blog' },
    { label: 'Contact', href: '/contact' },
  ],
  legal: [
    { label: 'Privacy', href: '/privacy' },
    { label: 'Terms', href: '/terms' },
  ],
};

export function Footer() {
  return (
    <footer className="border-t border-slate-200">
      <div className="container mx-auto px-6 md:px-12 lg:px-20 py-16">
        <div className="grid md:grid-cols-5 gap-12">
          {/* Brand */}
          <div className="md:col-span-2">
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="h-8 w-8 rounded-lg bg-teal-600 flex items-center justify-center">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                  <path d="M4 10 Q8 6, 12 10 T20 10" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" />
                  <path d="M4 14 Q8 10, 12 14 T20 14" stroke="white" strokeWidth="2" strokeLinecap="round" fill="none" opacity="0.6" />
                </svg>
              </div>
              <span className="text-lg font-semibold text-slate-900">AluneoAi</span>
            </Link>
            <p className="text-sm text-slate-600 max-w-xs">
              AI-powered lead generation and personalized outreach for sales teams.
            </p>
          </div>

          {/* Links */}
          <div>
            <h4 className="font-medium text-slate-900 mb-4">Product</h4>
            <ul className="space-y-3">
              {footerLinks.product.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-slate-900 mb-4">Company</h4>
            <ul className="space-y-3">
              {footerLinks.company.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h4 className="font-medium text-slate-900 mb-4">Legal</h4>
            <ul className="space-y-3">
              {footerLinks.legal.map((link) => (
                <li key={link.label}>
                  <a href={link.href} className="text-sm text-slate-600 hover:text-slate-900 transition-colors">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-slate-200 mt-12 pt-8">
          <p className="text-sm text-slate-500">
            &copy; {new Date().getFullYear()} AluneoAi. All rights reserved.
          </p>
        </div>
      </div>
    </footer>
  );
}
