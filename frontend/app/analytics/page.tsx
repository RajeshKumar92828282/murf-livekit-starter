import React from 'react';
import Link from 'next/link';
import { AnalyticsDashboard } from '@/components/health/analytics-dashboard';
import { HealthDisclaimer } from '@/components/landing/health-disclaimer';
import { HeartPulse, ArrowLeft } from 'lucide-react';

export default function AnalyticsPage() {
  return (
    <div className="min-h-screen w-full flex flex-col bg-linear-to-b from-slate-50 via-teal-50/20 to-slate-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 text-slate-800 dark:text-slate-100 font-sans">
      {/* Header for Analytics Page */}
      <header className="sticky top-0 z-40 w-full backdrop-blur-md bg-white/80 dark:bg-slate-950/80 border-b border-slate-200/60 dark:border-slate-800/60 h-[75px] flex items-center">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 w-full flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="flex h-9 w-9 items-center justify-center rounded-2xl bg-teal-600 text-white shadow-xs group-hover:bg-teal-700 transition-colors">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-bold tracking-tight text-slate-900 dark:text-white flex items-center gap-1.5">
                CareConnect
              </span>
            </div>
          </Link>

          <Link
            href="/"
            className="flex items-center gap-2 text-xs font-semibold text-slate-600 hover:text-teal-600 dark:text-slate-300 dark:hover:text-teal-400 transition-colors bg-slate-100 dark:bg-slate-800/80 px-3.5 py-1.5 rounded-full border border-slate-200 dark:border-slate-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>Back to CareConnect</span>
          </Link>
        </div>
      </header>

      {/* Main Analytics Content */}
      <main className="flex-1 w-full py-6">
        <AnalyticsDashboard />
      </main>

      <HealthDisclaimer />
    </div>
  );
}
