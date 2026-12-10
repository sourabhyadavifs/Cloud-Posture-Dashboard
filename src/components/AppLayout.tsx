import React, { useEffect, useState } from 'react';
import {
  CheckSquare,
  FileSearch,
  LayoutDashboard,
  Menu,
  RotateCcw,
  Shield,
  X,
} from 'lucide-react';
import { AppScreen, usePosture } from '../context/PostureContext';
import { Modal } from './SharedUI';

export function AppLayout({ children }: { children: React.ReactNode }) {
  const { route, navigate, findings, getFindingById, resetDemo } = usePosture();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [resetModalOpen, setResetModalOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileMenuOpen(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  const unresolvedCount = findings.filter((f) => f.status !== 'Resolved').length;
  const activeFinding = getFindingById(route.findingId);

  const navItems: {
    screen: AppScreen;
    label: string;
    Icon: React.ElementType;
    meta?: string;
  }[] = [
    {
      screen: 'overview',
      label: 'Cloud Posture Overview',
      Icon: LayoutDashboard,
    },
    {
      screen: 'investigation',
      label: 'Finding Investigation',
      Icon: FileSearch,
    },
    {
      screen: 'remediation',
      label: 'Remediation Tracking',
      Icon: CheckSquare,
      meta: `${unresolvedCount}`,
    },
  ];

  const handleNav = (screen: AppScreen) => {
    navigate(screen, screen === 'investigation' ? activeFinding.id : undefined);
    setMobileMenuOpen(false);
  };

  const currentBreadcrumb =
    route.screen === 'overview'
      ? 'Cloud Posture Overview'
      : route.screen === 'investigation'
      ? `Finding Investigation / ${activeFinding.id}`
      : 'Remediation Tracking';

  const sidebarContent = (
    <div className="flex h-full flex-col justify-between bg-slate-900 text-slate-100">
      <div>
        <div className="flex items-center justify-between border-b border-slate-800 px-5 py-4">
          <button
            type="button"
            onClick={() => handleNav('overview')}
            className="flex items-center gap-2.5 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 rounded-md"
          >
            <div className="flex h-8 w-8 items-center justify-center rounded-md bg-blue-600 text-white">
              <Shield className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <div className="font-display text-base font-semibold tracking-tight text-white whitespace-nowrap">
                AccuKnox
              </div>
              <div className="text-xs text-slate-400 whitespace-nowrap">
                Cloud Posture Prototype
              </div>
            </div>
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            aria-label="Close navigation menu"
            className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 lg:hidden"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <nav aria-label="Primary navigation" className="px-3 py-5">
          <p className="px-3 pb-2 text-xs font-medium text-slate-400">
            Posture Workflow
          </p>
          <ul className="space-y-1">
            {navItems.map(({ screen, label, Icon, meta }) => {
              const isActive = route.screen === screen;
              return (
                <li key={screen}>
                  <button
                    type="button"
                    onClick={() => handleNav(screen)}
                    aria-current={isActive ? 'page' : undefined}
                    className={`flex w-full items-center justify-between gap-2 rounded-md px-3 py-2.5 text-sm font-medium transition-colors whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 ${
                      isActive
                        ? 'bg-slate-800 text-white'
                        : 'text-slate-300 hover:bg-slate-800/60 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <Icon
                        className={`h-4 w-4 shrink-0 ${
                          isActive ? 'text-blue-400' : 'text-slate-400'
                        }`}
                        aria-hidden="true"
                      />
                      <span className="truncate">{label}</span>
                    </span>
                    {meta !== undefined && (
                      <span className="font-mono text-xs tabular-nums text-slate-300">
                        {meta}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="border-t border-slate-800 px-5 py-4 space-y-3">
        <div className="text-xs leading-relaxed text-slate-400">
          <p className="font-medium text-slate-200">Illustrative Prototype</p>
          <p className="mt-1">
            Synthetic multi-cloud data. Ticketing and verification scans are
            simulated locally.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setResetModalOpen(true)}
          className="flex w-full items-center justify-center gap-2 rounded-md border border-slate-700 bg-slate-800/70 px-3 py-2 text-xs font-medium text-slate-200 transition-colors hover:bg-slate-800 hover:text-white whitespace-nowrap focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400"
        >
          <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>Reset Demo</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 lg:flex">
      {/* Desktop Fixed Sidebar */}
      <aside className="hidden lg:block lg:w-64 lg:shrink-0">
        <div className="sticky top-0 h-screen">{sidebarContent}</div>
      </aside>

      {/* Mobile Drawer Sidebar */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-40 flex lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-slate-950/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-72 max-w-full">{sidebarContent}</div>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-20 flex h-14 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open navigation menu"
              className="rounded-md p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 lg:hidden"
            >
              <Menu className="h-5 w-5" aria-hidden="true" />
            </button>
            <nav aria-label="Breadcrumb" className="flex min-w-0 items-center gap-2 text-sm">
              <span className="font-medium text-slate-500 whitespace-nowrap">
                AccuKnox
              </span>
              <span className="text-slate-400" aria-hidden="true">
                /
              </span>
              <span className="truncate font-medium text-slate-900">
                {currentBreadcrumb}
              </span>
            </nav>
          </div>

          <div className="flex shrink-0 items-center gap-4">
            <span className="hidden text-xs text-slate-500 md:inline whitespace-nowrap">
              Illustrative dataset · Simulated workflow
            </span>
            <button
              type="button"
              onClick={() => setResetModalOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-md border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            >
              <RotateCcw className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span>Reset Demo</span>
            </button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>

      {/* Reset Demo Confirmation Modal */}
      <Modal
        open={resetModalOpen}
        onClose={() => setResetModalOpen(false)}
        title="Reset Demo Data"
        description="Restore all findings, assignments, simulated tickets, verification scans, and active filters back to the initial illustrative prototype state."
      >
        <div className="flex items-center justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => setResetModalOpen(false)}
            className="rounded-md border border-slate-300 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              resetDemo();
              setResetModalOpen(false);
            }}
            className="rounded-md bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
          >
            Confirm Reset
          </button>
        </div>
      </Modal>
    </div>
  );
}
