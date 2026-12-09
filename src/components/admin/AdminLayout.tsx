'use client';

import React, { useState, useEffect } from 'react';
import { AdminSidebar } from './AdminSidebar';
import { AdminHeader } from './AdminHeader';
import { AdminMotion } from './AdminMotion';

interface AdminLayoutProps {
  children: React.ReactNode;
  title?: string;
  subtitle?: string;
  adminEmail?: string;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({
  children,
  title = 'Dashboard',
  subtitle = 'Manage your portfolio content and settings.',
  adminEmail = 'Admin',
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Close mobile drawer on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && mobileMenuOpen) {
        setMobileMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  return (
    <div className="min-h-screen w-full overflow-x-hidden bg-[var(--admin-bg)] text-[var(--admin-text)] flex flex-col font-sans selection:bg-[rgb(var(--admin-accent-fill-rgb)/0.30)] selection:text-[var(--admin-text)]">
      <AdminMotion />
      {/* Desktop Sidebar (Fixed Left) */}
      <div className="hidden lg:fixed lg:inset-y-0 lg:left-0 lg:z-50 lg:flex lg:w-64 lg:flex-col">
        <AdminSidebar />
      </div>

      {/* Mobile Drawer Backdrop & Sidebar */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm transition-opacity"
            onClick={() => setMobileMenuOpen(false)}
            aria-hidden="true"
          />

          {/* Drawer Panel */}
          <div className="fixed inset-y-0 left-0 w-64 max-w-full bg-[var(--admin-surface)] shadow-2xl flex flex-col z-50 animate-in slide-in-from-left duration-200">
            <AdminSidebar onItemClick={() => setMobileMenuOpen(false)} />
          </div>
        </div>
      )}

      {/* Main Content Area (Offset by Sidebar on Desktop) */}
      <div className="relative z-10 lg:pl-64 flex flex-col flex-1 min-h-screen">
        <AdminHeader
          title={title}
          subtitle={subtitle}
          adminEmail={adminEmail}
          onMobileMenuToggle={() => setMobileMenuOpen(!mobileMenuOpen)}
          mobileMenuOpen={mobileMenuOpen}
        />

        <main className="flex-1 w-full p-4 sm:p-6 lg:p-8 xl:p-10 admin-rise">
          {children}
        </main>
      </div>
    </div>
  );
};
