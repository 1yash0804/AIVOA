import React, { useState } from "react";
import {
  ArrowRight,
  Sun,
  Moon,
  Sparkles,
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  Activity,
  FileCheck2,
  Microscope,
  Binary,
  Layers,
  Database,
} from "lucide-react";

export default function LandingPage({ onLaunchWorkspace, darkMode, onToggleDark }) {
  // Desktop parallax effect for the hero pharmaceutical illustration
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width - 0.5) * 16;
    const y = ((e.clientY - rect.top) / rect.height - 0.5) * 16;
    setParallax({ x, y });
  };

  const handleMouseLeave = () => {
    setParallax({ x: 0, y: 0 });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAFAFC] dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors duration-300 selection:bg-indigo-100 selection:text-indigo-900">

      {/* ── MINIMALIST TOP BAR ────────────────────────────────────────────── */}
      <header className="sticky top-0 z-40 h-16 border-b border-slate-200/80 dark:border-slate-800 bg-[#FAFAFC]/90 dark:bg-slate-950/90 backdrop-blur-md px-6 lg:px-12 flex items-center justify-between transition-colors">
        
        {/* Brand Mark: Flask + Hexagonal Benzene Ring + AIVOA Pharma */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-700 via-indigo-600 to-indigo-500 flex items-center justify-center shadow-md shadow-indigo-600/20 text-white">
            <svg
              className="w-5 h-5 text-white"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              {/* Benzene hexagon ring backdrop */}
              <polygon points="12 2 19 6 19 14 12 18 5 14 5 6" strokeOpacity="0.5" strokeWidth="1.5" />
              {/* Minimalist Pharma Flask */}
              <path d="M10 2v4a3 3 0 0 0-.8 2.2L6 17a3 3 0 0 0 2.6 4h6.8a3 3 0 0 0 2.6-4l-3.2-8.8A3 3 0 0 0 14 6V2" />
              <line x1="9" y1="2" x2="15" y2="2" />
              <line x1="8" y1="14" x2="16" y2="14" strokeDasharray="2 2" strokeOpacity="0.8" />
            </svg>
          </div>
          <div className="flex items-baseline gap-1.5">
            <span className="font-extrabold text-slate-900 dark:text-white text-lg tracking-tight">
              AIVOA
            </span>
            <span className="font-serif italic font-semibold text-indigo-600 dark:text-indigo-400 text-base">
              Pharma
            </span>
            <span className="hidden sm:inline-block ml-1 text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 border border-slate-200/80 dark:border-slate-700">
              eQMS
            </span>
          </div>
        </div>

        {/* Navigation Anchors & Actions */}
        <nav className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-6 text-xs font-semibold text-slate-600 dark:text-slate-300">
            <a
              href="#capabilities"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              Capabilities
            </a>
            <a
              href="#workflow"
              className="hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
            >
              cGMP Workflow
            </a>
          </div>

          <div className="flex items-center gap-3">
            {/* Dark Mode Toggle */}
            <button
              onClick={onToggleDark}
              aria-label="Toggle theme"
              className="w-9 h-9 rounded-full flex items-center justify-center text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-200/60 dark:hover:bg-slate-800 transition"
            >
              {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {/* Minimalist Rounded-full Pill CTA */}
            <button
              onClick={onLaunchWorkspace}
              className="inline-flex items-center gap-2 px-5 py-2 rounded-full border border-slate-300 dark:border-slate-700 hover:border-indigo-600 dark:hover:border-indigo-400 text-xs font-semibold text-slate-800 dark:text-slate-200 hover:text-indigo-600 dark:hover:text-indigo-400 bg-white dark:bg-slate-900 transition-all shadow-sm hover:shadow"
            >
              <span>Open Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </nav>
      </header>

      {/* ── ASYMMETRIC TWO-COLUMN EDITORIAL HERO ──────────────────────────── */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-16 lg:pb-28 px-6 lg:px-12 border-b border-slate-200/80 dark:border-slate-800/80">
        
        {/* Subtle background ambient mesh */}
        <div className="absolute top-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-br from-indigo-500/10 via-purple-500/5 to-transparent rounded-full blur-3xl pointer-events-none" />
        <div className="absolute bottom-10 left-10 w-[350px] h-[350px] bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 items-center">

          {/* Left Column (Editorial Typography + Staggered Entrance) */}
          <div className="lg:col-span-6 space-y-7 animate-reveal-up">
            
            {/* Subtle Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800/80 text-emerald-800 dark:text-emerald-300 text-xs font-semibold tracking-wide">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>cGMP Quality &amp; Deviation Intelligence</span>
            </div>

            {/* Large Editorial Headline */}
            <h1 className="text-5xl sm:text-6xl lg:text-[4rem] leading-[1.06] tracking-tight text-slate-900 dark:text-white font-extrabold">
              The road to <br />
              <span className="font-serif italic font-medium text-indigo-600 dark:text-indigo-400">
                zero-defect batches
              </span>
            </h1>

            {/* Concise 2-line Description */}
            <p className="text-base sm:text-lg text-slate-600 dark:text-slate-300 leading-relaxed max-w-xl">
              Turn raw API deviation emails, batch production logs, and PDF investigation
              reports into audit-ready Root Cause Analyses and human-verified CAPAs in minutes.
            </p>

            {/* Regulatory Alignment Line */}
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-slate-300">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-500" />
              <span>Aligned with ICH Q7 • ICH Q10 • 21 CFR Part 211</span>
            </div>

            {/* Two Rounded-Full Pill Buttons */}
            <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-4">
              <button
                onClick={onLaunchWorkspace}
                className="rounded-full bg-slate-900 hover:bg-indigo-600 text-white px-8 py-4 text-sm font-semibold shadow-lg shadow-indigo-600/15 transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-center gap-2.5 group"
              >
                <span>Launch RCA Workspace</span>
                <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
              </button>

              <button
                onClick={onLaunchWorkspace}
                className="rounded-full border border-slate-300 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 hover:border-slate-900 dark:hover:border-slate-300 text-slate-800 dark:text-slate-200 px-8 py-4 text-sm font-semibold transition-all duration-300 hover:-translate-y-0.5 flex items-center justify-center gap-2 shadow-sm"
              >
                <span className="text-indigo-600 dark:text-indigo-400 text-xs">▶</span>
                <span>View Saved Records</span>
              </button>
            </div>

            {/* Micro Validation Metrics */}
            <div className="pt-4 grid grid-cols-3 gap-6 border-t border-slate-200/80 dark:border-slate-800 text-left">
              <div>
                <p className="text-xl font-extrabold text-slate-900 dark:text-white">99.8%</p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">HPLC Assay Yield</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-indigo-600 dark:text-indigo-400">&lt; 15 min</p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">RCA Turnaround</p>
              </div>
              <div>
                <p className="text-xl font-extrabold text-emerald-600 dark:text-emerald-400">100%</p>
                <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mt-0.5">QP Audit Trail</p>
              </div>
            </div>

          </div>

          {/* Right Column (Interactive API Molecular Structure & HPLC Chromatogram SVG) */}
          <div
            className="lg:col-span-6 relative flex items-center justify-center"
            onMouseMove={handleMouseMove}
            onMouseLeave={handleMouseLeave}
          >
            {/* Interactive container with subtle desktop parallax */}
            <div
              className="w-full max-w-xl relative transition-transform duration-300 ease-out"
              style={{
                transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0)`,
              }}
            >
              {/* Outer Card / SVG Canvas */}
              <div className="relative rounded-3xl bg-white/95 dark:bg-slate-900/95 border border-slate-200/90 dark:border-slate-800 p-6 sm:p-8 shadow-2xl shadow-indigo-500/5 backdrop-blur-xl overflow-hidden">
                
                {/* Subtle Radial Glows inside canvas */}
                <div className="absolute top-1/4 left-1/3 w-64 h-64 bg-indigo-500/10 dark:bg-indigo-500/20 rounded-full blur-2xl pointer-events-none" />
                <div className="absolute bottom-10 right-10 w-52 h-52 bg-emerald-500/10 dark:bg-emerald-500/15 rounded-full blur-2xl pointer-events-none" />

                {/* Card Header Metadata Strip */}
                <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800/80 text-[11px]">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping" />
                    <span className="font-bold text-slate-700 dark:text-slate-300">Active Synthesis Telemetry</span>
                  </div>
                  <span className="font-mono text-slate-400">DEV-2026-089 • Batch #ATV-26</span>
                </div>

                {/* ── Pharmaceutical SVG Graphic ── */}
                <svg
                  viewBox="0 0 540 380"
                  className="w-full h-auto select-none my-2"
                  fill="none"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <defs>
                    {/* Linear Gradient for Bonds */}
                    <linearGradient id="bondGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#4f46e5" />
                      <stop offset="50%" stopColor="#6366f1" />
                      <stop offset="100%" stopColor="#10b981" />
                    </linearGradient>

                    {/* Gradient for HPLC Chromatogram Area Fill */}
                    <linearGradient id="chromAreaGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                      <stop offset="0%" stopColor="#4f46e5" stopOpacity="0.32" />
                      <stop offset="65%" stopColor="#10b981" stopOpacity="0.12" />
                      <stop offset="100%" stopColor="#10b981" stopOpacity="0.0" />
                    </linearGradient>

                    {/* Radial Node Glow */}
                    <radialGradient id="nodeGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity="0.4" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Ambient Node Halos */}
                  <circle cx="210" cy="140" r="45" fill="url(#nodeGlow)" className="animate-pulse-glow" />
                  <circle cx="330" cy="120" r="40" fill="url(#nodeGlow)" className="animate-pulse-glow" />

                  {/* ── API Molecular Structure (Multi-Ring Heterocycle & Chiral Bonds) ── */}
                  <g className="transition-all duration-500">
                    {/* Hexagonal Benzene Ring 1 */}
                    <polygon
                      points="170,110 210,85 250,110 250,155 210,180 170,155"
                      stroke="#94a3b8"
                      strokeWidth="2.5"
                      className="dark:stroke-slate-700"
                    />
                    {/* Double bonds inside Ring 1 */}
                    <line x1="178" y1="115" x2="206" y2="95" stroke="#4f46e5" strokeWidth="2" />
                    <line x1="242" y1="117" x2="242" y2="148" stroke="#4f46e5" strokeWidth="2" />
                    <line x1="178" y1="150" x2="206" y2="170" stroke="#4f46e5" strokeWidth="2" />

                    {/* Bridge Bond to Central Heterocycle / Nitrogen Core */}
                    <line x1="250" y1="132" x2="295" y2="132" stroke="url(#bondGrad)" strokeWidth="3" />
                    {/* Dynamic flowing pulse along the main covalent backbone */}
                    <path
                      d="M 170,110 L 210,85 L 250,110 L 295,132 L 340,110 L 380,135 L 420,115"
                      stroke="#4f46e5"
                      strokeWidth="2.5"
                      fill="none"
                      className="animate-bond-flow"
                    />

                    {/* Central Nitrogen / Pyrrole Core */}
                    <circle cx="295" cy="132" r="14" fill="#ffffff" className="dark:fill-slate-800" stroke="#4f46e5" strokeWidth="2.5" />
                    <text x="295" y="136" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#4f46e5">N</text>

                    {/* Ring 2 (Fluorophenyl Aromatic Ring) */}
                    <polygon
                      points="340,110 380,85 420,110 420,155 380,180 340,155"
                      stroke="#94a3b8"
                      strokeWidth="2.5"
                      className="dark:stroke-slate-700"
                    />
                    <line x1="348" y1="115" x2="376" y2="95" stroke="#10b981" strokeWidth="2" />
                    <line x1="412" y1="117" x2="412" y2="148" stroke="#10b981" strokeWidth="2" />

                    {/* Fluoro group substituent (-F) */}
                    <line x1="420" y1="132" x2="455" y2="132" stroke="#10b981" strokeWidth="2.5" />
                    <circle cx="468" cy="132" r="12" fill="#ecfdf5" className="dark:fill-emerald-950" stroke="#10b981" strokeWidth="2" />
                    <text x="468" y="136" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#059669">F</text>

                    {/* Chiral Solid Wedged Bond to Hydroxyl (-OH) */}
                    <polygon points="210,180 205,215 215,215" fill="#4f46e5" />
                    <text x="210" y="230" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#4f46e5">OH</text>

                    {/* Chiral Hash / Dashed Bond to Carbonyl (C=O) */}
                    <line x1="210" y1="85" x2="210" y2="52" stroke="#ef4444" strokeWidth="3" strokeDasharray="3 3" />
                    <text x="210" y="45" textAnchor="middle" fontSize="11" fontWeight="bold" fill="#ef4444">=O</text>

                    {/* Stereocenter Verification Rings */}
                    <circle cx="210" cy="180" r="18" fill="none" stroke="#10b981" strokeWidth="1.5" strokeDasharray="3 2" className="animate-pulse-glow" />
                  </g>

                  {/* ── HPLC Purity Chromatogram Baseline & Flowing Curve ── */}
                  <g className="translate-y-8">
                    {/* Chromatography Axis Gridlines */}
                    <line x1="40" y1="280" x2="500" y2="280" stroke="#cbd5e1" strokeWidth="1" strokeDasharray="4 4" className="dark:stroke-slate-800" />
                    <line x1="40" y1="230" x2="500" y2="230" stroke="#f1f5f9" strokeWidth="1" strokeDasharray="4 4" className="dark:stroke-slate-800/60" />

                    {/* HPLC Area Fill under Peak */}
                    <path
                      d="M 40,280 L 120,280 Q 180,280 210,278 T 260,265 Q 285,240 295,140 Q 300,90 305,90 Q 310,90 315,140 Q 325,245 350,270 Q 380,280 430,280 Q 450,280 465,274 Q 475,260 482,274 T 500,280 L 500,280 Z"
                      fill="url(#chromAreaGrad)"
                    />

                    {/* Solid Chromatography Curve Line */}
                    <path
                      d="M 40,280 L 120,280 Q 180,280 210,278 T 260,265 Q 285,240 295,140 Q 300,90 305,90 Q 310,90 315,140 Q 325,245 350,270 Q 380,280 430,280 Q 450,280 465,274 Q 475,260 482,274 T 500,280"
                      stroke="#4f46e5"
                      strokeWidth="2.5"
                      fill="none"
                    />

                    {/* Animated Dash overlay along chromatogram curve */}
                    <path
                      d="M 40,280 L 120,280 Q 180,280 210,278 T 260,265 Q 285,240 295,140 Q 300,90 305,90 Q 310,90 315,140 Q 325,245 350,270 Q 380,280 430,280 Q 450,280 465,274 Q 475,260 482,274 T 500,280"
                      stroke="#10b981"
                      strokeWidth="2.5"
                      fill="none"
                      className="animate-bond-flow"
                    />

                    {/* Main Peak Marker (Apex) */}
                    <circle cx="305" cy="90" r="5" fill="#4f46e5" />
                    <circle cx="305" cy="90" r="10" fill="none" stroke="#4f46e5" strokeWidth="1.5" className="animate-ping" />

                    {/* Peak Callout Badge */}
                    <g transform="translate(235, 48)">
                      <rect width="140" height="28" rx="14" fill="#1e1b4b" opacity="0.9" />
                      <text x="70" y="18" textAnchor="middle" fontSize="10" fontWeight="bold" fill="#ffffff">
                        Rt: 4.82 min • 99.82% Purity
                      </text>
                    </g>

                    {/* Secondary Minor Impurity Peak Apex */}
                    <circle cx="475" cy="260" r="3.5" fill="#f59e0b" />
                    <text x="475" y="252" textAnchor="middle" fontSize="9" fontWeight="bold" fill="#d97706">
                      Impurity &lt; 0.05%
                    </text>
                  </g>
                </svg>

                {/* Footer Axis Indicators */}
                <div className="flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500 pt-2 border-t border-slate-100 dark:border-slate-800">
                  <span>Retention Time (min)</span>
                  <span className="text-emerald-600 dark:text-emerald-400 font-semibold">ICH Q3A Impurity Threshold: Passed</span>
                  <span>Absorbance (254 nm)</span>
                </div>

              </div>

              {/* ── 3 Floating Frosted-Glass Pharma Telemetry Pills ── */}

              {/* 1. GC-HS Residual Solvent • ICH Q3C (Top-Left) */}
              <div className="absolute -top-5 -left-4 sm:-left-6 backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-700/90 rounded-2xl p-3 shadow-xl animate-float-slow z-20">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <Microscope className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      ICH Q3C Residual Solvent
                    </p>
                    <p className="text-xs font-extrabold text-slate-800 dark:text-white flex items-center gap-1.5">
                      <span>Ethanol: 42 ppm</span>
                      <span className="text-[10px] font-semibold text-emerald-600 dark:text-emerald-400">(&lt; 5000 ppm)</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* 2. 5 Whys & 6M Fishbone Engine (Right-Center) */}
              <div className="absolute -right-4 sm:-right-6 top-1/3 backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-700/90 rounded-2xl p-3 shadow-xl animate-float-slow-reverse z-20">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-indigo-950/70 border border-indigo-200 dark:border-indigo-800 flex items-center justify-center text-indigo-600 dark:text-indigo-400">
                    <Binary className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      LangGraph Causal Reasoning
                    </p>
                    <p className="text-xs font-extrabold text-slate-800 dark:text-white flex items-center gap-1">
                      <span>5 Whys &amp; 6M Fishbone</span>
                      <span className="w-2 h-2 rounded-full bg-indigo-500" />
                    </p>
                  </div>
                </div>
              </div>

              {/* 3. Human-Verified CAPA Sign-Off (Bottom-Left) */}
              <div className="absolute -bottom-5 left-8 backdrop-blur-md bg-white/90 dark:bg-slate-900/90 border border-slate-200/90 dark:border-slate-700/90 rounded-2xl p-3 shadow-xl animate-float-slow z-20">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center text-emerald-600 dark:text-emerald-400">
                    <FileCheck2 className="w-4 h-4" />
                  </div>
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500">
                      21 CFR Part 211 QP Sign-off
                    </p>
                    <p className="text-xs font-extrabold text-slate-800 dark:text-white">
                      Human-Verified CAPA Approved
                    </p>
                  </div>
                </div>
              </div>

            </div>
          </div>

        </div>
      </section>

      {/* ── CORE CAPABILITIES SECTION ─────────────────────────────────────── */}
      <section id="capabilities" className="max-w-7xl mx-auto w-full px-6 lg:px-12 py-20 lg:py-28">
        
        <div className="text-center max-w-2xl mx-auto mb-16">
          <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2.5">
            Core Pharmaceutical Capabilities
          </p>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            Built Specifically for Active Pharmaceutical Ingredient Quality
          </h2>
          <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-3">
            Every feature is calibrated to the stringent regulatory demands of API batch manufacturing, synthesis scale-up, and cGMP compliance audits.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          
          {/* Card 1: Multi-Source Deviation Intake */}
          <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 flex flex-col justify-between hover:-translate-y-1.5 hover:shadow-xl hover:border-indigo-300 dark:hover:border-indigo-600 transition-all duration-300 group">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z" />
                  <polyline points="14 2 14 8 20 8" />
                  <path d="M9 15h6" />
                  <path d="M9 19h4" />
                  <path d="M9 11h2" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Multi-Source Deviation Intake
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Parse unstructured operator shift emails, batch manufacturing records (BMR), and PDF deviation reports directly via AIVOA Copilot without tedious manual transcription.
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 px-3 py-1 rounded-full uppercase tracking-wider">
                Automated Extraction
              </span>
              <span className="text-xs font-semibold text-slate-400">PDF • Email • Logs</span>
            </div>
          </div>

          {/* Card 2: Structured 5 Whys & 6M Fishbone Engine */}
          <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 flex flex-col justify-between hover:-translate-y-1.5 hover:shadow-xl hover:border-indigo-300 dark:hover:border-indigo-600 transition-all duration-300 group">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M6 3v12" />
                  <circle cx="18" cy="6" r="3" />
                  <circle cx="6" cy="18" r="3" />
                  <path d="M18 9a9 9 0 0 1-9 9" />
                  <path d="M12 12l6 6" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                5 Whys &amp; 6M Fishbone Engine
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                LangGraph-powered causal reasoning maps deviations across Machine, Method, Material, Man, Measurement, and Environment with objective evidence citations at each causal step.
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] font-bold text-indigo-700 dark:text-indigo-400 bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-200 dark:border-indigo-800 px-3 py-1 rounded-full uppercase tracking-wider">
                LangGraph AI
              </span>
              <span className="text-xs font-semibold text-slate-400">Ishikawa 6M Causal</span>
            </div>
          </div>

          {/* Card 3: Human-in-the-Loop QA Governance */}
          <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 flex flex-col justify-between hover:-translate-y-1.5 hover:shadow-xl hover:border-indigo-300 dark:hover:border-indigo-600 transition-all duration-300 group">
            <div className="space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-indigo-50 dark:bg-indigo-950/80 border border-indigo-100 dark:border-indigo-900 flex items-center justify-center text-indigo-600 dark:text-indigo-400 group-hover:scale-110 transition-transform">
                <svg className="w-6 h-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                  <path d="m9 12 2 2 4-4" />
                </svg>
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                Human-in-the-Loop QA Governance
              </h3>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Mandatory Confirm / Reject verification on AI-suggested root causes, missing evidence gap tracking, cGMP-rationale CAPA generation, and tamper-evident PostgreSQL audit trail.
              </p>
            </div>
            <div className="pt-6 mt-6 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between">
              <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/80 border border-emerald-200 dark:border-emerald-800 px-3 py-1 rounded-full uppercase tracking-wider">
                21 CFR Part 211
              </span>
              <span className="text-xs font-semibold text-slate-400">QP Sign-off Gate</span>
            </div>
          </div>

        </div>

      </section>

      {/* ── 4-STEP REGULATORY WORKFLOW SECTION ───────────────────────────── */}
      <section id="workflow" className="border-t border-b border-slate-200/80 dark:border-slate-800 bg-white/60 dark:bg-slate-900/60 py-20 lg:py-28 px-6 lg:px-12">
        <div className="max-w-7xl mx-auto">
          
          <div className="text-center max-w-2xl mx-auto mb-16">
            <p className="text-xs font-bold uppercase tracking-widest text-indigo-600 dark:text-indigo-400 mb-2.5">
              Regulatory Workflow
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              From Batch Anomaly to Inspection-Ready Record
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-3">
              Compliant with ICH Q10 Pharmaceutical Quality System recommendations across all investigation stages.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            
            {/* Step 1 */}
            <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-600 transition-all hover:shadow-lg">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-black text-indigo-600/30 dark:text-indigo-400/30">01</span>
                  <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Layers className="w-4 h-4" />
                  </div>
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-base mb-2">
                  Ingest Deviation
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Upload PDF lab records or paste operator emails and incident details directly into AIVOA Copilot.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-400">
                Multi-format intake
              </div>
            </div>

            {/* Step 2 */}
            <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-600 transition-all hover:shadow-lg">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-black text-indigo-600/30 dark:text-indigo-400/30">02</span>
                  <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <Binary className="w-4 h-4" />
                  </div>
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-base mb-2">
                  AI Causal Structuring
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  LangGraph analyzes facts, correlates equipment tags, and maps 5 Whys and 6M Fishbone chains.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-400">
                Evidence linked at each step
              </div>
            </div>

            {/* Step 3 */}
            <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-600 transition-all hover:shadow-lg">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-black text-indigo-600/30 dark:text-indigo-400/30">03</span>
                  <div className="w-8 h-8 rounded-full bg-indigo-50 dark:bg-indigo-950/80 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-base mb-2">
                  QA Verification &amp; CAPA
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  QA investigators confirm or reject root causes, resolve missing evidence items, and fine-tune CAPAs.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-400">
                Human-in-the-loop review
              </div>
            </div>

            {/* Step 4 */}
            <div className="rounded-3xl border border-slate-200/90 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 flex flex-col justify-between hover:border-indigo-300 dark:hover:border-indigo-600 transition-all hover:shadow-lg">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <span className="text-3xl font-black text-emerald-600/30 dark:text-emerald-400/30">04</span>
                  <div className="w-8 h-8 rounded-full bg-emerald-50 dark:bg-emerald-950/80 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <Database className="w-4 h-4" />
                  </div>
                </div>
                <h4 className="font-bold text-slate-900 dark:text-white text-base mb-2">
                  Commit to eQMS Database
                </h4>
                <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                  Verified investigations are committed to PostgreSQL with complete QA reviewer sign-off audit trail.
                </p>
              </div>
              <div className="mt-6 pt-3 border-t border-slate-100 dark:border-slate-800/80 text-[11px] text-slate-400">
                Audit-ready database state
              </div>
            </div>

          </div>

          {/* CTA Banner Strip */}
          <div className="mt-14 rounded-3xl bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 p-8 sm:p-10 text-white flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
            <div className="space-y-1 text-center sm:text-left">
              <h3 className="text-xl sm:text-2xl font-bold tracking-tight">
                Ready to investigate an active API deviation?
              </h3>
              <p className="text-xs sm:text-sm text-slate-300">
                Open the interactive split-screen workspace and paste your batch incident or PDF.
              </p>
            </div>
            <button
              onClick={onLaunchWorkspace}
              className="rounded-full bg-white hover:bg-slate-100 text-slate-950 px-8 py-3.5 text-xs sm:text-sm font-bold shadow-lg transition-all hover:scale-105 shrink-0"
            >
              Open RCA Investigation Workspace
            </button>
          </div>

        </div>
      </section>

      {/* ── MINIMAL PROFESSIONAL FOOTER ───────────────────────────────────── */}
      <footer className="mt-auto border-t border-slate-200/80 dark:border-slate-800 bg-[#FAFAFC] dark:bg-slate-950 px-6 lg:px-12 py-8 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-lg bg-indigo-600 text-white flex items-center justify-center">
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <polygon points="12 2 19 6 19 14 12 18 5 14 5 6" />
              </svg>
            </div>
            <span className="text-xs font-bold text-slate-800 dark:text-slate-200 tracking-tight">
              AIVOA Quality Management Systems
            </span>
          </div>
          <p className="text-[11px] text-slate-400 dark:text-slate-500 text-center sm:text-right">
            Active Pharmaceutical Ingredient (API) Manufacturing RCA Module • ICH Q7 • ICH Q10 • 21 CFR Part 211
          </p>
        </div>
      </footer>

    </div>
  );
}
