'use client';

import React, { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { Activity, CheckCircle2, XCircle, PhoneCall, RefreshCw, Shield, Sparkles, ArrowLeft, Percent, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/shadcn/utils';

export interface AnalyticsData {
  total_calls: number;
  successful_calls: number;
  failed_calls: number;
  recent_calls?: Array<{
    call_id: string;
    user_id?: string;
    channel?: string;
    language?: string;
    outcome: string;
    started_at: string;
    ended_at?: string;
  }>;
}

export function AnalyticsDashboard() {
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);
  const [autoRefresh, setAutoRefresh] = useState<boolean>(true);

  const fetchAnalytics = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    setError(null);
    try {
      const res = await fetch('/api/analytics', { cache: 'no-store' });
      if (res.ok) {
        const data: AnalyticsData = await res.json();
        setAnalytics(data);
        setLastUpdated(new Date().toLocaleTimeString());
      } else {
        throw new Error('Failed to load analytics response from server.');
      }
    } catch (err: any) {
      console.error('Error loading CareConnect call analytics:', err);
      setError('Unable to load call analytics. Please try again.');
    } finally {
      setLoading(false);
      if (isManual) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  // Automatic polling every 5 seconds
  useEffect(() => {
    if (!autoRefresh) return;
    const interval = setInterval(() => {
      fetchAnalytics(false);
    }, 5000);
    return () => clearInterval(interval);
  }, [autoRefresh, fetchAnalytics]);

  const totalCalls = analytics?.total_calls ?? 0;
  const successfulCalls = analytics?.successful_calls ?? 0;
  const failedCalls = analytics?.failed_calls ?? 0;

  // Calculate dynamic success rate percentage
  const successRate = totalCalls > 0 ? ((successfulCalls / totalCalls) * 100).toFixed(0) : '0';

  return (
    <section id="analytics-section" className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-6 md:py-10">
      {/* Top Back Navigation Link */}
      <div className="mb-6">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-xs font-semibold text-slate-500 hover:text-teal-600 dark:text-slate-400 dark:hover:text-teal-400 transition-colors cursor-pointer"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>Back to CareConnect</span>
        </Link>
      </div>

      {/* Dashboard Section Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-teal-500/10 text-teal-700 dark:text-teal-400 text-xs font-semibold border border-teal-500/20 mb-2">
            <Activity className="h-3.5 w-3.5 animate-pulse" />
            <span>SQLite Voice Analytics</span>
          </div>
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            CareConnect Analytics
          </h1>
          <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 mt-1 font-medium">
            Monitor voice agent performance and call outcomes.
          </p>
        </div>

        {/* Action Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={cn(
              "flex items-center gap-2 text-xs font-medium px-3.5 py-1.5 rounded-full border transition-all cursor-pointer",
              autoRefresh
                ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800"
                : "bg-slate-100 dark:bg-slate-800 text-slate-500 border-slate-200 dark:border-slate-700"
            )}
          >
            <span className={cn("h-2 w-2 rounded-full", autoRefresh ? "bg-emerald-500 animate-ping" : "bg-slate-400")} />
            {autoRefresh ? "Live Polling On" : "Polling Off"}
          </button>

          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchAnalytics(true)}
            disabled={refreshing}
            className="rounded-xl border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 font-semibold gap-2 shadow-2xs active:scale-95 transition-all cursor-pointer"
          >
            <RefreshCw className={cn("h-4 w-4", refreshing && "animate-spin text-teal-600 dark:text-teal-400")} />
            Refresh Analytics
          </Button>
        </div>
      </div>

      {/* STATE: LOADING */}
      {loading && !analytics && (
        <div className="w-full bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-12 text-center my-8 shadow-xl shadow-slate-900/5">
          <RefreshCw className="h-8 w-8 animate-spin text-teal-600 dark:text-teal-400 mx-auto mb-4" />
          <h3 className="text-lg font-bold text-slate-900 dark:text-white">Loading analytics...</h3>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">Fetching metrics from SQLite database</p>
        </div>
      )}

      {/* STATE: ERROR */}
      {error && !loading && (
        <div className="w-full bg-rose-50/80 dark:bg-rose-950/40 backdrop-blur-md rounded-3xl border border-rose-200 dark:border-rose-800 p-8 text-center my-8 shadow-xl">
          <AlertCircle className="h-10 w-10 text-rose-600 dark:text-rose-400 mx-auto mb-3" />
          <h3 className="text-lg font-bold text-rose-900 dark:text-rose-200">Unable to load call analytics. Please try again.</h3>
          <p className="text-xs text-rose-700 dark:text-rose-300 mt-1 mb-4">{error}</p>
          <Button
            size="sm"
            onClick={() => fetchAnalytics(true)}
            className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold px-6 cursor-pointer"
          >
            Retry
          </Button>
        </div>
      )}

      {/* MAIN METRIC CARDS & CONTENT */}
      {!loading && !error && (
        <>
          {/* PRIMARY METRIC CARDS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
            {/* CARD 1: TOTAL CALLS */}
            <div className="group relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-6 shadow-xl shadow-slate-900/5 transition-all hover:shadow-2xl hover:border-slate-300 dark:hover:border-slate-700">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <PhoneCall className="h-20 w-20 text-slate-900 dark:text-white" />
              </div>
              <div className="flex items-center gap-2.5 text-slate-500 dark:text-slate-400 font-bold text-xs tracking-wider uppercase mb-2">
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                  <PhoneCall className="h-4 w-4" />
                </div>
                <span>Total Calls</span>
              </div>
              <div className="text-4xl font-black text-slate-900 dark:text-white tracking-tight">
                {totalCalls}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">
                Total CareConnect voice sessions
              </p>
            </div>

            {/* CARD 2: SUCCESSFUL CALLS */}
            <div className="group relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-teal-500/30 dark:border-teal-500/20 p-6 shadow-xl shadow-teal-900/5 transition-all hover:shadow-2xl hover:border-teal-500/50">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <CheckCircle2 className="h-20 w-20 text-teal-600 dark:text-teal-400" />
              </div>
              <div className="flex items-center gap-2.5 text-teal-700 dark:text-teal-400 font-bold text-xs tracking-wider uppercase mb-2">
                <div className="p-2 rounded-xl bg-teal-100/80 dark:bg-teal-950 text-teal-700 dark:text-teal-400">
                  <CheckCircle2 className="h-4 w-4" />
                </div>
                <span>Successful Calls</span>
              </div>
              <div className="text-4xl font-black text-teal-700 dark:text-teal-400 tracking-tight">
                {successfulCalls}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">
                Task completed or escalation created
              </p>
            </div>

            {/* CARD 3: FAILED CALLS */}
            <div className="group relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-rose-500/30 dark:border-rose-500/20 p-6 shadow-xl shadow-rose-900/5 transition-all hover:shadow-2xl hover:border-rose-500/50">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <XCircle className="h-20 w-20 text-rose-600 dark:text-rose-400" />
              </div>
              <div className="flex items-center gap-2.5 text-rose-700 dark:text-rose-400 font-bold text-xs tracking-wider uppercase mb-2">
                <div className="p-2 rounded-xl bg-rose-100/80 dark:bg-rose-950 text-rose-700 dark:text-rose-400">
                  <XCircle className="h-4 w-4" />
                </div>
                <span>Failed Calls</span>
              </div>
              <div className="text-4xl font-black text-rose-700 dark:text-rose-400 tracking-tight">
                {failedCalls}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">
                Incomplete task or early disconnect
              </p>
            </div>

            {/* CARD 4: SUCCESS RATE */}
            <div className="group relative overflow-hidden bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-sky-500/30 dark:border-sky-500/20 p-6 shadow-xl shadow-sky-900/5 transition-all hover:shadow-2xl hover:border-sky-500/50">
              <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
                <Percent className="h-20 w-20 text-sky-600 dark:text-sky-400" />
              </div>
              <div className="flex items-center gap-2.5 text-sky-700 dark:text-sky-400 font-bold text-xs tracking-wider uppercase mb-2">
                <div className="p-2 rounded-xl bg-sky-100/80 dark:bg-sky-950 text-sky-700 dark:text-sky-400">
                  <Percent className="h-4 w-4" />
                </div>
                <span>Success Rate</span>
              </div>
              <div className="text-4xl font-black text-sky-700 dark:text-sky-400 tracking-tight">
                {successRate}%
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-2 font-medium">
                Successful vs total calls ratio
              </p>
            </div>
          </div>

          {/* STATE: EMPTY DATA */}
          {totalCalls === 0 ? (
            <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-12 text-center shadow-xl shadow-slate-900/5 my-6">
              <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-slate-100 dark:bg-slate-800 text-slate-400 mx-auto mb-4">
                <PhoneCall className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-bold text-slate-900 dark:text-white">No calls recorded yet.</h3>
              <p className="text-sm text-slate-500 dark:text-slate-400 mt-1 max-w-md mx-auto font-medium">
                Start a voice conversation on the main CareConnect page to log real calls in the SQLite database.
              </p>
              <div className="mt-6">
                <Link href="/">
                  <Button className="rounded-full bg-teal-600 hover:bg-teal-700 text-white font-bold px-6 cursor-pointer">
                    Start a Call
                  </Button>
                </Link>
              </div>
            </div>
          ) : (
            /* RECENT CALL LOGS TABLE (SAFE METADATA ONLY) */
            analytics?.recent_calls && analytics.recent_calls.length > 0 ? (
              <div className="bg-white/80 dark:bg-slate-900/80 backdrop-blur-md rounded-3xl border border-slate-200/80 dark:border-slate-800/80 p-6 md:p-8 shadow-xl shadow-slate-900/5">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-teal-600 dark:text-teal-400" />
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      Recent Call Sessions
                    </h3>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400 font-medium">
                    <Shield className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Privacy Verified (No PII / Transcripts)</span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse text-xs sm:text-sm">
                    <thead>
                      <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-400 font-semibold uppercase tracking-wider">
                        <th className="py-3 px-4">Call ID</th>
                        <th className="py-3 px-4">Channel</th>
                        <th className="py-3 px-4">Language</th>
                        <th className="py-3 px-4">Outcome</th>
                        <th className="py-3 px-4">Started At</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 font-medium text-slate-700 dark:text-slate-300">
                      {analytics.recent_calls.map((call) => (
                        <tr key={call.call_id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40 transition-colors">
                          <td className="py-3 px-4 font-mono font-bold text-teal-600 dark:text-teal-400">
                            {call.call_id}
                          </td>
                          <td className="py-3 px-4 capitalize">
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 text-xs font-semibold">
                              {call.channel || 'web'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            {call.language || 'Hindi / English'}
                          </td>
                          <td className="py-3 px-4">
                            {call.outcome === 'success' ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-400 text-xs font-bold border border-emerald-300 dark:border-emerald-800">
                                <CheckCircle2 className="h-3 w-3" /> Success
                              </span>
                            ) : call.outcome === 'failed' ? (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-100 dark:bg-rose-950/60 text-rose-700 dark:text-rose-400 text-xs font-bold border border-rose-300 dark:border-rose-800">
                                <XCircle className="h-3 w-3" /> Failed
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-700 dark:text-amber-400 text-xs font-bold border border-amber-300 dark:border-amber-800">
                                In Progress
                              </span>
                            )}
                          </td>
                          <td className="py-3 px-4 font-mono text-xs text-slate-500 dark:text-slate-400">
                            {call.started_at ? new Date(call.started_at).toLocaleString() : 'N/A'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ) : null
          )}

          {lastUpdated && (
            <div className="text-center mt-6 text-xs text-slate-400 dark:text-slate-500 font-medium">
              Last updated from SQLite at {lastUpdated}
            </div>
          )}
        </>
      )}
    </section>
  );
}
