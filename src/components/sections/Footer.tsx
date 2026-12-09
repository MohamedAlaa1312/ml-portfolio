import React from 'react';
import { buildSectionNavLinks } from '@/lib/nav-links';
import { getInitials } from '@/lib/initials';
import type { Section } from '@/lib/supabase/types';

interface FooterProps {
  name?: string;
  role?: string;
  sections?: Section[];
}

export const Footer: React.FC<FooterProps> = ({
  name = 'Mohamed Alaa',
  role = 'Machine Learning Engineer',
  sections,
}) => {
  // Anchors follow the CMS section list so a disabled section never leaves a dead link.
  const navLinks = buildSectionNavLinks(sections);

  return (
    <footer className="border-t border-white/10 bg-[#080B11] py-14 px-6 mt-20">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
        {/* Brand & Identity */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-amber-700 flex items-center justify-center font-bold text-black text-sm shadow-md shadow-amber-500/20">
            {getInitials(name)}
          </div>
          <div>
            <p className="text-sm font-bold text-slate-200 leading-tight">
              {name}
            </p>
            <p className="text-[11px] text-amber-500/90 font-mono">
              {role}
            </p>
          </div>
        </div>

        {/* Quick Nav Anchors */}
        {navLinks.length > 0 && (
          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-slate-400 font-mono">
            {navLinks.map((link) => (
              <a
                key={link.href}
                href={link.href}
                className="hover:text-amber-400 focus-ring rounded transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>
        )}

        {/* Technical Status & Copyright */}
        <div className="flex items-center gap-4 text-xs font-mono text-slate-500">
          <span>© {new Date().getFullYear()} {name}. All rights reserved.</span>
        </div>
      </div>
    </footer>
  );
};
