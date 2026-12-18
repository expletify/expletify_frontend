import React from 'react';
import { motion } from 'framer-motion';
import { Zap, Chrome, Twitter, Linkedin, Github, Mail } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const footerLinks = {
  Product: [
    { label: 'Features', href: '#features' },
    { label: 'How It Works', href: '#how-it-works' },
    { label: 'Pricing', href: '#pricing' },
    { label: 'Security', href: '#security' },
    { label: 'FAQ', href: '#faq' },
  ],
  Resources: [
    { label: 'Documentation', href: '#' },
    //{ label: 'Help Center', href: '#' },
    //{ label: 'Blog', href: '#' },
    //{ label: 'Changelog', href: '#' },
  ],
  Company: [
    { label: 'About', href: '#' },
    { label: 'Contact', href: 'mailto:support@expletify.com' },
    { label: 'Privacy Policy', href: '/privacy-policy' },
    { label: 'Terms of Service', href: '/terms-and-conditions' },
  ],
};

{/*const socialLinks = [
  { Icon: Twitter, href: '#', label: 'Twitter' },
  { Icon: Linkedin, href: '#', label: 'LinkedIn' },
  { Icon: Github, href: '#', label: 'GitHub' },
  { Icon: Mail, href: 'mailto:support@expletify.com', label: 'Email' },
];*/}

const socialLinks = [
  { Icon: Linkedin, href: '#', label: 'LinkedIn' },
  { Icon: Mail, href: 'mailto:support@expletify.com', label: 'Email' },
];

function Footer() {
  const navigate = useNavigate();
  const handleDownloadExtension = () => {
    window.open('https://chromewebstore.google.com/search/expletify', '_blank');
  };

  return (
    <footer className="bg-dc-surface border-t border-dc-border">
      {/* Main footer content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-12">
          {/* Brand column */}
          <div className="lg:col-span-2 space-y-5">
            <div className="flex items-center gap-2">
              <img src="/logo.svg" alt="Expletify Logo" className="h-24 object-contain -ml-2" />
            </div>
            <p className="text-dc-muted text-sm leading-relaxed max-w-xs">
              A smarter way to fill online forms. Let Expletify read your documents and fill your forms for you.
            </p>

            {/* Chrome CTA */}
            <motion.button
              onClick={handleDownloadExtension}
              whileHover={{ scale: 1.03 }}
              whileTap={{ scale: 0.97 }}
              className="inline-flex items-center gap-2.5 px-4 py-2.5 rounded-lg text-sm font-semibold text-white
                bg-gradient-to-r from-dc-accent to-dc-accent-2
                shadow-[0_0_16px_rgba(99,102,241,0.3)]
                hover:shadow-[0_0_24px_rgba(99,102,241,0.5)]
                transition-all duration-300"
            >
              <Chrome className="w-4 h-4" />
              Add to Chrome — Free
            </motion.button>

            {/* Social links */}
            <div className="flex items-center gap-3 pt-1">
              {socialLinks.map(({ Icon, href, label }) => (
                <a
                  key={label}
                  href={href}
                  target={href.startsWith('mailto') ? undefined : '_blank'}
                  rel="noopener noreferrer"
                  aria-label={label}
                  className="w-8 h-8 rounded-md border border-dc-border flex items-center justify-center
                    text-dc-faint hover:text-dc-text hover:border-dc-faint
                    transition-colors duration-200"
                >
                  <Icon className="w-4 h-4" />
                </a>
              ))}
            </div>
          </div>

          {/* Link columns */}
          {Object.entries(footerLinks).map(([category, links]) => (
            <div key={category} className="space-y-4">
              <h4 className="text-dc-text text-sm font-semibold">{category}</h4>
              <ul className="space-y-3">
                {links.map((link) => {
                  const isInternal = link.href.startsWith('/');
                  return (
                    <li key={link.label}>
                      {isInternal ? (
                        <span
                          onClick={() => navigate(link.href)}
                          className="text-dc-muted text-sm hover:text-dc-text transition-colors duration-200 cursor-pointer"
                        >
                          {link.label}
                        </span>
                      ) : (
                        <a
                          href={link.href}
                          className="text-dc-muted text-sm hover:text-dc-text transition-colors duration-200"
                        >
                          {link.label}
                        </a>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="mt-12 pt-6 border-t border-dc-border flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-dc-faint text-xs">
            © 2026 Expletify. All rights reserved.{' '}
            <span className="ml-1">Made in India 🇮🇳</span>
          </p>
          <div className="flex items-center gap-5 text-xs text-dc-faint">
            <span onClick={() => navigate('/privacy-policy')} className="hover:text-dc-muted transition-colors cursor-pointer">Privacy</span>
            <span onClick={() => navigate('/terms-and-conditions')} className="hover:text-dc-muted transition-colors cursor-pointer">Terms</span>
            <a href="#" className="hover:text-dc-muted transition-colors">Cookies</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

export { Footer };
