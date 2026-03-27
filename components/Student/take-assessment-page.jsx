"use client";

import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useRouter, useSearchParams } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  ArrowLeft,
  ArrowRight,
  FileText,
  Trophy,
  Target,
  AlertTriangle,
  Play,
  Volume2,
  Pause,
  File,
  Download,
  Layers,
  ExternalLink,
  BookOpen,
  Mic,
  Square,
  Eye,
  PenTool,
} from "lucide-react";

const API_BASE_URL = process.env.NEXT_PUBLIC_BACKEND_URL;

/* ─── tiny design tokens injected as a style tag ─── */
const STYLES = `
  @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,500;0,9..40,600;0,9..40,700;1,9..40,400&family=DM+Mono:wght@400;500&display=swap');

  :root {
    --ink:    #0f172a;
    --ink-2:  #334155;
    --ink-3:  #64748b;
    --surface:#ffffff;
    --surface-2:#f8fafc;
    --surface-3:#f1f5f9;
    --border: #e2e8f0;
    --accent: #2563eb;
    --accent-soft:#dbeafe;
    --accent-glow:rgba(37,99,235,.12);
    --green:  #16a34a;
    --green-soft:#dcfce7;
    --orange: #ea580c;
    --orange-soft:#ffedd5;
    --purple: #7c3aed;
    --purple-soft:#ede9fe;
    --cyan:   #0891b2;
    --cyan-soft:#cffafe;
    --red:    #dc2626;
    --red-soft:#fee2e2;
    --radius: 12px;
    --radius-sm: 8px;
    --shadow-sm: 0 1px 3px rgba(0,0,0,.06),0 1px 2px rgba(0,0,0,.04);
    --shadow:    0 4px 16px rgba(0,0,0,.08),0 1px 4px rgba(0,0,0,.04);
    --shadow-lg: 0 12px 40px rgba(0,0,0,.10),0 4px 12px rgba(0,0,0,.06);
    --font: 'DM Sans', sans-serif;
    --mono: 'DM Mono', monospace;
  }

  .ta-page * { font-family: var(--font); box-sizing: border-box; }

  /* ── layout shell ── */
  .ta-shell {
    min-height: 100vh;
    background: linear-gradient(160deg,#f0f7ff 0%,#fafafa 60%,#f5f0ff 100%);
  }
  .ta-shell.dark-mode {
    background: linear-gradient(160deg,#0d1b2a 0%,#111827 60%,#1a1025 100%);
    --ink:#f1f5f9; --ink-2:#cbd5e1; --ink-3:#94a3b8;
    --surface:#1e293b; --surface-2:#0f172a; --surface-3:#1e293b;
    --border:#334155; --accent-soft:rgba(37,99,235,.2); --accent-glow:rgba(37,99,235,.15);
    --green-soft:rgba(22,163,74,.2); --orange-soft:rgba(234,88,12,.2);
    --purple-soft:rgba(124,58,237,.2); --cyan-soft:rgba(8,145,178,.2);
    --red-soft:rgba(220,38,38,.2);
  }

  /* ── top bar ── */
  .ta-topbar {
    position: sticky; top: 0; z-index: 40;
    background: rgba(255,255,255,.85);
    backdrop-filter: blur(20px);
    border-bottom: 1px solid var(--border);
    padding: 0 1.5rem;
    height: 60px;
    display: flex; align-items: center; justify-content: space-between;
    gap: 1rem;
  }
  .dark-mode .ta-topbar { background: rgba(15,23,42,.85); }

  .ta-topbar-left { display:flex; align-items:center; gap:.75rem; min-width:0; }
  .ta-topbar-right { display:flex; align-items:center; gap:1rem; flex-shrink:0; }

  .ta-title {
    font-size:.9375rem; font-weight:600; color:var(--ink);
    white-space:nowrap; overflow:hidden; text-overflow:ellipsis;
  }
  .ta-section-pill {
    font-size:.75rem; font-weight:600; letter-spacing:.04em;
    background:var(--accent-soft); color:var(--accent);
    padding:.25rem .7rem; border-radius:99px;
    white-space:nowrap;
  }

  /* timer */
  .ta-timer {
    display:flex; align-items:center; gap:.4rem;
    font-family:var(--mono); font-size:.875rem; font-weight:500;
    color:var(--ink-2);
  }
  .ta-timer.urgent { color:var(--red); animation: pulse-red 1s ease infinite; }
  @keyframes pulse-red { 0%,100%{opacity:1} 50%{opacity:.55} }

  /* progress row */
  .ta-progress-wrap {
    display:flex; align-items:center; gap:.75rem; min-width: 180px;
  }
  .ta-progress-bar {
    flex:1; height:6px; border-radius:99px;
    background:var(--surface-3);
    overflow:hidden;
  }
  .ta-progress-fill {
    height:100%; border-radius:99px;
    background: linear-gradient(90deg,var(--accent),#818cf8);
    transition: width .4s ease;
  }
  .ta-progress-label { font-size:.75rem; color:var(--ink-3); white-space:nowrap; }

  /* ── main content area ── */
  .ta-body { max-width:860px; margin:0 auto; padding:1.5rem 1.25rem 6rem; }

  /* ── section tabs ── */
  .ta-section-tabs {
    display:flex; gap:.5rem; overflow-x:auto; padding:.25rem 0 .5rem;
    scrollbar-width:none;
  }
  .ta-section-tabs::-webkit-scrollbar { display:none; }
  .ta-stab {
    flex-shrink:0; display:flex; align-items:center; gap:.4rem;
    padding:.4rem .875rem; border-radius:99px; border:1.5px solid var(--border);
    background:var(--surface); cursor:pointer; font-size:.8125rem; font-weight:500;
    color:var(--ink-3); transition:.15s ease; white-space:nowrap;
  }
  .ta-stab:hover { border-color:var(--accent); color:var(--accent); background:var(--accent-soft); }
  .ta-stab.active {
    background:var(--accent); border-color:var(--accent);
    color:#fff; box-shadow:0 2px 10px var(--accent-glow);
  }
  .ta-stab-num {
    width:18px; height:18px; border-radius:99px; font-size:.6875rem; font-weight:700;
    display:flex; align-items:center; justify-content:center;
    background:rgba(255,255,255,.25); flex-shrink:0;
  }
  .ta-stab:not(.active) .ta-stab-num { background:var(--surface-3); color:var(--ink-3); }

  /* ── passage / audio cards ── */
  .ta-passage-card {
    background:var(--surface); border:1px solid var(--border);
    border-radius:var(--radius); padding:1.25rem;
    margin-bottom:1rem; box-shadow:var(--shadow-sm);
  }
  .ta-passage-label {
    display:flex; align-items:center; gap:.5rem;
    font-size:.75rem; font-weight:700; letter-spacing:.08em; text-transform:uppercase;
    color:var(--ink-3); margin-bottom:.75rem;
  }
  .ta-passage-text {
    font-size:.9375rem; line-height:1.75; color:var(--ink-2);
    border-left:3px solid var(--accent); padding-left:1rem;
  }

  .ta-audio-bar {
    background:var(--accent-soft); border:1.5px solid var(--accent);
    border-radius:var(--radius); padding:.875rem 1.25rem;
    display:flex; align-items:center; gap:1rem;
    margin-bottom:1rem;
  }
  .ta-audio-icon {
    width:36px; height:36px; border-radius:99px;
    background:var(--accent); color:#fff;
    display:flex; align-items:center; justify-content:center; flex-shrink:0;
  }
  .ta-audio-meta { flex:1; min-width:0; }
  .ta-audio-title { font-size:.875rem; font-weight:600; color:var(--accent); }
  .ta-audio-sub { font-size:.75rem; color:var(--ink-3); margin-top:.1rem; }
  .ta-audio-btn {
    display:flex; align-items:center; gap:.4rem;
    padding:.45rem 1rem; border-radius:99px; border:none; cursor:pointer;
    font-size:.8125rem; font-weight:600; font-family:var(--font);
    background:var(--accent); color:#fff;
    transition:.15s ease; white-space:nowrap;
  }
  .ta-audio-btn:hover { filter:brightness(1.1); }
  .ta-audio-btn:disabled { opacity:.5; cursor:not-allowed; }
  .ta-audio-btn.playing { background:var(--ink-2); }

  /* ── question card ── */
  .ta-q-card {
    background:var(--surface); border:1.5px solid var(--border);
    border-radius:var(--radius); box-shadow:var(--shadow);
    overflow:hidden; margin-bottom:1rem;
  }
  .ta-q-header {
    padding:.875rem 1.25rem .75rem;
    border-bottom:1px solid var(--border);
    display:flex; align-items:center; justify-content:space-between;
    background:var(--surface-2);
  }
  .ta-q-num {
    font-size:.75rem; font-weight:700; letter-spacing:.08em; text-transform:uppercase;
    color:var(--ink-3);
  }
  .ta-q-type-badge {
    font-size:.6875rem; font-weight:700; letter-spacing:.06em; text-transform:uppercase;
    padding:.2rem .6rem; border-radius:99px;
    background:var(--accent-soft); color:var(--accent);
  }
  .ta-q-body { padding:1.25rem; }
  .ta-q-text {
    font-size:1.0625rem; font-weight:500; line-height:1.65;
    color:var(--ink); margin-bottom:1.25rem;
  }

  /* radio options */
  .ta-options { display:flex; flex-direction:column; gap:.5rem; }
  .ta-option {
    display:flex; align-items:center; gap:.875rem;
    padding:.8rem 1rem; border-radius:var(--radius-sm);
    border:1.5px solid var(--border); cursor:pointer;
    transition:.15s ease; background:var(--surface);
  }
  .ta-option:hover { border-color:var(--accent); background:var(--accent-soft); }
  .ta-option.selected {
    border-color:var(--accent); background:var(--accent-soft);
    box-shadow:0 0 0 3px var(--accent-glow);
  }
  .ta-option-letter {
    width:28px; height:28px; border-radius:99px; flex-shrink:0;
    border:1.5px solid var(--border); font-size:.8125rem; font-weight:700;
    display:flex; align-items:center; justify-content:center;
    color:var(--ink-3); background:var(--surface-2);
    transition:.15s ease;
  }
  .ta-option.selected .ta-option-letter {
    background:var(--accent); border-color:var(--accent); color:#fff;
  }
  .ta-option-text { font-size:.9375rem; color:var(--ink); line-height:1.5; }

  /* textarea */
  .ta-textarea {
    width:100%; border:1.5px solid var(--border); border-radius:var(--radius-sm);
    padding:.875rem 1rem; font-size:.9375rem; font-family:var(--font);
    color:var(--ink); background:var(--surface-2);
    resize:vertical; min-height:160px; outline:none;
    transition:.15s ease; line-height:1.65;
  }
  .ta-textarea:focus { border-color:var(--accent); box-shadow:0 0 0 3px var(--accent-glow); background:var(--surface); }
  .ta-wordcount {
    display:flex; justify-content:space-between; margin-top:.5rem;
    font-size:.75rem; color:var(--ink-3);
  }

  /* speaking card */
  .ta-speaking-card {
    border-radius:var(--radius); overflow:hidden;
    border:1.5px solid var(--cyan);
    background:linear-gradient(135deg,var(--cyan-soft) 0%,var(--accent-soft) 100%);
  }
  .ta-speaking-header {
    padding:1.25rem; display:flex; align-items:center; gap:1rem;
  }
  .ta-speaking-icon {
    width:48px; height:48px; border-radius:99px;
    background:linear-gradient(135deg,var(--cyan),var(--accent));
    display:flex; align-items:center; justify-content:center; flex-shrink:0;
  }
  .ta-speaking-prompt {
    background:var(--surface); border-radius:var(--radius-sm);
    padding:1rem 1.25rem; margin:0 1.25rem 1.25rem;
    font-size:.9375rem; font-weight:500; color:var(--ink); line-height:1.65;
    border-left:3px solid var(--cyan);
  }
  .ta-speaking-meta {
    display:grid; grid-template-columns:repeat(3,1fr);
    gap:.5rem; padding:0 1.25rem 1.25rem;
  }
  .ta-speaking-meta-item {
    background:rgba(255,255,255,.6); border-radius:var(--radius-sm);
    padding:.6rem; text-align:center;
  }
  .ta-speaking-meta-item p:first-child { font-size:.6875rem; color:var(--ink-3); margin-bottom:.2rem; }
  .ta-speaking-meta-item p:last-child { font-size:.875rem; font-weight:700; color:var(--ink); }

  .ta-notice {
    border-radius:var(--radius-sm); padding:.875rem 1rem;
    display:flex; gap:.75rem; align-items:flex-start; margin-top:.75rem;
  }
  .ta-notice.warning { background:var(--orange-soft); border:1px solid #fed7aa; }
  .ta-notice.info    { background:var(--accent-soft); border:1px solid #bfdbfe; }
  .ta-notice-icon { flex-shrink:0; margin-top:.05rem; }
  .ta-notice-text { font-size:.8125rem; line-height:1.55; color:var(--ink-2); }
  .ta-notice-text strong { display:block; margin-bottom:.3rem; font-weight:700; }
  .ta-notice ul { margin:.3rem 0 0 1rem; }
  .ta-notice li { margin-bottom:.25rem; }

  /* ── bottom nav bar ── */
  .ta-nav-bar {
    position:fixed; bottom:0; left:0; right:0; z-index:40;
    background:rgba(255,255,255,.9); backdrop-filter:blur(20px);
    border-top:1px solid var(--border);
    padding:.875rem 1.5rem;
    display:flex; align-items:center; justify-content:space-between; gap:1rem;
  }
  .dark-mode .ta-nav-bar { background:rgba(15,23,42,.9); }

  .ta-btn {
    display:inline-flex; align-items:center; gap:.4rem;
    padding:.55rem 1.25rem; border-radius:99px;
    font-size:.875rem; font-weight:600; font-family:var(--font);
    cursor:pointer; border:none; transition:.15s ease;
  }
  .ta-btn-outline {
    background:var(--surface); border:1.5px solid var(--border); color:var(--ink-2);
  }
  .ta-btn-outline:hover:not(:disabled) { border-color:var(--accent); color:var(--accent); }
  .ta-btn-primary { background:var(--accent); color:#fff; box-shadow:0 2px 8px var(--accent-glow); }
  .ta-btn-primary:hover:not(:disabled) { filter:brightness(1.08); }
  .ta-btn-success { background:var(--green); color:#fff; box-shadow:0 2px 8px rgba(22,163,74,.25); }
  .ta-btn-success:hover:not(:disabled) { filter:brightness(1.08); }
  .ta-btn:disabled { opacity:.45; cursor:not-allowed; }

  /* ── pre-start landing ── */
  .ta-landing { max-width:680px; margin:0 auto; padding:2rem 1.25rem 4rem; }
  .ta-landing-hero {
    background:var(--surface); border:1px solid var(--border);
    border-radius:var(--radius); box-shadow:var(--shadow-lg);
    overflow:hidden;
  }
  .ta-landing-cover {
    height:120px;
    background:linear-gradient(135deg,#1d4ed8 0%,#4f46e5 50%,#7c3aed 100%);
    display:flex; align-items:center; padding:0 1.75rem;
  }
  .ta-landing-cover-icon {
    width:56px; height:56px; border-radius:var(--radius-sm);
    background:rgba(255,255,255,.15); display:flex; align-items:center; justify-content:center;
    margin-right:1rem; flex-shrink:0;
  }
  .ta-landing-cover h1 { color:#fff; font-size:1.375rem; font-weight:700; line-height:1.3; }
  .ta-landing-cover p { color:rgba(255,255,255,.7); font-size:.8125rem; margin-top:.2rem; }

  .ta-landing-body { padding:1.5rem 1.75rem; }

  .ta-stats { display:grid; grid-template-columns:repeat(3,1fr); gap:.75rem; margin-bottom:1.25rem; }
  .ta-stat {
    border:1px solid var(--border); border-radius:var(--radius-sm);
    padding:.875rem; text-align:center; background:var(--surface-2);
  }
  .ta-stat-val { font-size:1.5rem; font-weight:700; line-height:1; margin-top:.4rem; }
  .ta-stat-label { font-size:.6875rem; font-weight:600; letter-spacing:.08em; text-transform:uppercase; color:var(--ink-3); }

  .ta-structure {
    border:1px solid var(--border); border-radius:var(--radius-sm);
    overflow:hidden; margin-bottom:1.25rem;
  }
  .ta-structure-header {
    padding:.625rem 1rem; background:var(--surface-3);
    font-size:.75rem; font-weight:700; letter-spacing:.08em; text-transform:uppercase; color:var(--ink-3);
    display:flex; align-items:center; gap:.5rem;
  }
  .ta-structure-row {
    display:flex; align-items:center; justify-content:space-between;
    padding:.75rem 1rem; border-top:1px solid var(--border);
    font-size:.875rem;
  }
  .ta-structure-row:nth-child(even) { background:var(--surface-2); }
  .ta-structure-left { display:flex; align-items:center; gap:.625rem; }
  .ta-structure-idx {
    width:22px; height:22px; border-radius:99px; font-size:.6875rem; font-weight:700;
    background:var(--accent-soft); color:var(--accent);
    display:flex; align-items:center; justify-content:center;
  }
  .ta-structure-qs { font-size:.75rem; color:var(--ink-3); }

  .ta-instructions {
    background:var(--surface-2); border:1px solid var(--border); border-radius:var(--radius-sm);
    padding:1rem; margin-bottom:1.25rem;
  }
  .ta-instructions-title {
    font-size:.75rem; font-weight:700; letter-spacing:.08em; text-transform:uppercase;
    color:var(--ink-3); display:flex; align-items:center; gap:.4rem; margin-bottom:.625rem;
  }
  .ta-instructions ul { margin:0; padding-left:1.125rem; }
  .ta-instructions li { font-size:.875rem; color:var(--ink-2); margin-bottom:.375rem; line-height:1.5; }
  .ta-instructions li:last-child { color:var(--orange); font-weight:600; }

  .ta-start-btn {
    width:100%; padding:.875rem; border-radius:var(--radius-sm); border:none; cursor:pointer;
    font-size:1rem; font-weight:700; font-family:var(--font);
    background:linear-gradient(135deg,var(--accent),#4f46e5);
    color:#fff; box-shadow:0 4px 16px rgba(37,99,235,.3);
    display:flex; align-items:center; justify-content:center; gap:.5rem;
    transition:.15s ease;
  }
  .ta-start-btn:hover:not(:disabled) { filter:brightness(1.07); box-shadow:0 6px 24px rgba(37,99,235,.4); }
  .ta-start-btn:disabled { opacity:.6; cursor:not-allowed; }

  /* ── results ── */
  .ta-results { max-width:680px; margin:0 auto; padding:2.5rem 1.25rem 4rem; }
  .ta-results-trophy {
    text-align:center; margin-bottom:2rem;
  }
  .ta-trophy-circle {
    width:80px; height:80px; border-radius:99px;
    background:linear-gradient(135deg,#d97706,#f59e0b);
    display:inline-flex; align-items:center; justify-content:center;
    box-shadow:0 8px 32px rgba(245,158,11,.35);
    margin-bottom:1rem;
  }
  .ta-results-heading { font-size:1.625rem; font-weight:700; color:var(--ink); }
  .ta-results-sub { font-size:.9375rem; color:var(--ink-3); margin-top:.3rem; }

  .ta-result-card {
    background:var(--surface); border:1px solid var(--border);
    border-radius:var(--radius); box-shadow:var(--shadow);
    overflow:hidden; margin-bottom:1.25rem;
  }
  .ta-result-card-head {
    padding:.875rem 1.25rem; background:var(--surface-2);
    border-bottom:1px solid var(--border);
    font-size:.875rem; font-weight:700; color:var(--ink);
  }
  .ta-result-grid {
    display:grid; grid-template-columns:repeat(2,1fr); gap:0;
  }
  @media(min-width:480px) { .ta-result-grid { grid-template-columns:repeat(4,1fr); } }
  .ta-result-cell {
    padding:1.125rem; border-right:1px solid var(--border); border-bottom:1px solid var(--border);
  }
  .ta-result-cell:last-child { border-right:none; }
  .ta-result-cell-label { font-size:.6875rem; font-weight:600; text-transform:uppercase; letter-spacing:.08em; color:var(--ink-3); margin-bottom:.375rem; }
  .ta-result-cell-val { font-size:1.375rem; font-weight:700; color:var(--ink); }
  .ta-result-cell-val.accent { color:var(--accent); }
  .ta-result-cell-val.green  { color:var(--green); }
  .ta-result-cell-val.purple { color:var(--purple); }
  .ta-result-cell-val.orange { color:var(--orange); }

  .ta-section-score {
    display:flex; align-items:center; justify-content:space-between;
    padding:.75rem 1.25rem; border-bottom:1px solid var(--border);
    font-size:.9rem;
  }
  .ta-section-score:last-child { border-bottom:none; }
  .ta-section-score-name { font-weight:500; color:var(--ink-2); }
  .ta-section-score-val { font-weight:700; font-family:var(--mono); }

  .ta-timestamp {
    padding:1rem 1.25rem; background:var(--surface-2); border-top:1px solid var(--border);
    font-size:.8125rem; color:var(--ink-3);
  }

  /* ── error / loading states ── */
  .ta-center { display:flex; align-items:center; justify-content:center; min-height:100vh; }
  .ta-status-card {
    background:var(--surface); border:1px solid var(--border);
    border-radius:var(--radius); box-shadow:var(--shadow-lg);
    padding:3rem 2rem; text-align:center; max-width:480px; width:90%;
  }
  .ta-status-icon { margin:0 auto 1.25rem; }
  .ta-status-title { font-size:1.25rem; font-weight:700; color:var(--ink); margin-bottom:.625rem; }
  .ta-status-body  { font-size:.875rem; color:var(--ink-3); line-height:1.6; }

  .ta-spinner {
    width:48px; height:48px; border-radius:99px;
    border:3px solid var(--border); border-top-color:var(--accent);
    animation:spin .8s linear infinite; margin:0 auto 1rem;
  }
  @keyframes spin { to { transform:rotate(360deg) } }

  .ta-error-list {
    background:var(--red-soft); border:1px solid #fecaca; border-radius:var(--radius-sm);
    padding:.875rem 1rem; margin:1rem 0; text-align:left;
  }
  .ta-error-list ul { margin:.5rem 0 0 1rem; padding:0; }
  .ta-error-list li { font-size:.8125rem; color:var(--red); margin-bottom:.3rem; }

  .ta-inline-error {
    display:flex; align-items:flex-start; gap:.625rem;
    background:var(--red-soft); border:1px solid #fecaca; border-radius:var(--radius-sm);
    padding:.75rem 1rem; margin-top:1rem;
    font-size:.8125rem; color:var(--red); line-height:1.5;
  }

  /* dialog overrides */
  .ta-dialog-footer { display:flex; justify-content:flex-end; gap:.625rem; padding-top:.5rem; }

  /* recording */
  .ta-recording-row { display:flex; gap:.5rem; align-items:center; flex-wrap:wrap; margin-top:.25rem; }
  .ta-recording-indicator {
    display:flex; align-items:center; gap:.375rem;
    font-size:.8125rem; color:var(--red); font-weight:500;
  }
  .ta-rec-dot { width:8px; height:8px; border-radius:99px; background:var(--red); animation:pulse-red .8s infinite; }

  /* document preview strip */
  .ta-doc-strip {
    background:var(--accent-soft); border:1px solid #bfdbfe; border-radius:var(--radius-sm);
    padding:.875rem 1rem; display:flex; align-items:center; justify-content:space-between;
    gap:1rem; margin-bottom:1.25rem;
  }
  .ta-doc-strip-left { display:flex; align-items:center; gap:.75rem; }
  .ta-doc-icon { color:var(--accent); flex-shrink:0; }
  .ta-doc-title { font-size:.875rem; font-weight:600; color:var(--ink); }
  .ta-doc-sub   { font-size:.75rem; color:var(--ink-3); }
  .ta-doc-actions { display:flex; gap:.375rem; }

  @media(max-width:600px) {
    .ta-landing-cover h1 { font-size:1.125rem; }
    .ta-stats { grid-template-columns:repeat(3,1fr); }
    .ta-stat-val { font-size:1.125rem; }
    .ta-q-text { font-size:.9375rem; }
  }
`;

export function TakeAssessmentPage() {
  console.log("TakeAssessmentPage rendered");
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const audioRef = useRef();
  const timeoutRef = useRef();

  const assessmentId =
    params?.assessmentId ||
    params?.assessment_id ||
    (typeof params === "object" && params !== null && !Array.isArray(params)
      ? Object.values(params)[0]
      : null) ||
    searchParams?.get("assessmentId") ||
    searchParams?.get("id");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [assessment, setAssessment] = useState(null);
  const [attempt, setAttempt] = useState(null);
  const [currentSectionIndex, setCurrentSectionIndex] = useState(0);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [answers, setAnswers] = useState({});
  const [textAnswers, setTextAnswers] = useState({});
  const [audioRecordings, setAudioRecordings] = useState({});
  const [recordingStates, setRecordingStates] = useState({});
  const [timeRemaining, setTimeRemaining] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isStarting, setIsStarting] = useState(false);
  const [showSubmitDialog, setShowSubmitDialog] = useState(false);
  const [showResults, setShowResults] = useState(false);
  const [results, setResults] = useState(null);
  const [startTime, setStartTime] = useState(null);
  const [showDocument, setShowDocument] = useState(false);
  const [audioRefs, setAudioRefs] = useState({});
  const [audioPlaying, setAudioPlaying] = useState({});
  const [audioPlayCount, setAudioPlayCount] = useState({});

  const timerIntervalRef = useRef(null);
  const audioElementRef = useRef(null);
  const mediaRecorderRef = useRef(null);

  useEffect(() => {
    console.log("TakeAssessmentPage - Assessment ID Debug:", {
      assessmentId,
      paramsKeys: params ? Object.keys(params) : null,
      paramsValues: params ? Object.values(params) : null,
      searchParamsString: searchParams?.toString(),
    });
  }, [assessmentId, params, searchParams]);

  useEffect(() => {
    if (assessmentId) {
      fetchDetailsAssessment();
    } else {
      setError("Assessment ID is missing. Please navigate from the assignments page.");
      setLoading(false);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [assessmentId]);

  useEffect(() => {
    if (timeRemaining !== null && timeRemaining > 0 && !showResults && attempt) {
      timerIntervalRef.current = setInterval(() => {
        setTimeRemaining((prev) => (prev > 1 ? prev - 1 : 0));
      }, 1000);
      return () => { if (timerIntervalRef.current) clearInterval(timerIntervalRef.current); };
    }
  }, [timeRemaining, showResults, attempt]);

  useEffect(() => {
    if (timeRemaining === 0 && attempt && !showResults && !isSubmitting) {
      submitAssessment(true);
    }
  }, [timeRemaining, attempt, showResults, isSubmitting]);

  useEffect(() => {
    if (attempt && !showResults) {
      const handleBeforeUnload = (e) => {
        e.preventDefault();
        e.returnValue = "You are currently taking an assessment. Are you sure you want to leave?";
        return e.returnValue;
      };
      const handlePopState = () => {
        if (!window.confirm("You are currently taking an assessment. Leaving will save your progress but you may lose time. Are you sure you want to leave?")) {
          window.history.pushState(null, "", window.location.href);
        }
      };
      const handleContextMenu = (e) => { e.preventDefault(); return false; };
      const handleCopy  = (e) => { e.preventDefault(); return false; };
      const handleCut   = (e) => { e.preventDefault(); return false; };
      const handlePaste = (e) => { e.preventDefault(); return false; };
      const handleKeyDown = (e) => {
        if (e.key === "F12" || (e.ctrlKey && e.shiftKey && (e.key === "I" || e.key === "J")) || (e.ctrlKey && e.key === "u") || (e.ctrlKey && e.key === "s")) {
          e.preventDefault(); return false;
        }
      };
      window.addEventListener("beforeunload", handleBeforeUnload);
      window.addEventListener("popstate", handlePopState);
      document.addEventListener("contextmenu", handleContextMenu);
      document.addEventListener("copy", handleCopy);
      document.addEventListener("cut", handleCut);
      document.addEventListener("paste", handlePaste);
      document.addEventListener("keydown", handleKeyDown);
      window.history.pushState(null, "", window.location.href);
      return () => {
        window.removeEventListener("beforeunload", handleBeforeUnload);
        window.removeEventListener("popstate", handlePopState);
        document.removeEventListener("contextmenu", handleContextMenu);
        document.removeEventListener("copy", handleCopy);
        document.removeEventListener("cut", handleCut);
        document.removeEventListener("paste", handlePaste);
        document.removeEventListener("keydown", handleKeyDown);
      };
    }
  }, [attempt, showResults]);

  const fetchDetailsAssessment = async () => {
    setLoading(true); setError(null);
    try {
      if (!assessmentId) throw new Error("Assessment ID is missing.");
      let token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      let url = `${API_BASE_URL}/assessments/${assessmentId}/details`;
      let response = await fetch(url, {
        headers: { ...(token ? { Authorization: `Bearer ${token}` } : {}), "Content-Type": "application/json" },
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData?.detail || errorData?.message || "Could not load assessment. Please check your access or try later.");
      }
      const data = await response.json();
      let transformedSections = [];
      let allQuestions = [];
      if (data.sections && Array.isArray(data.sections)) {
        data.sections.forEach((section, sectionIdx) => {
          let questionsArr = [];
          if (Array.isArray(section.listening)) {
            section.listening.forEach((audio, audioIdx) => {
              if (Array.isArray(audio.mcqs)) {
                audio.mcqs.forEach((q) => {
                  let qInternal = { id: q.id, question_text: q.question, question_type: "multiple_choice", marks: 1, section_type: "listening", section_id: section.id, task_id: audio.audio_id, task_number: audioIdx + 1, audio_url: audio.audio_url, options: (q.options || []).map((optionText, optIdx) => ({ id: `${q.id}-opt-${optIdx}`, option_text: optionText, is_correct: optIdx === q.correct_option })), correct_option_index: q.correct_option, original_question: q };
                  questionsArr.push(qInternal); allQuestions.push(qInternal);
                });
              }
            });
          }
          if (Array.isArray(section.reading)) {
            section.reading.forEach((para) => {
              if (Array.isArray(para.mcqs)) {
                para.mcqs.forEach((q) => {
                  let qInternal = { id: q.id, question_text: q.question, question_type: "multiple_choice", marks: 1, section_type: "reading", section_id: section.id, paragraph_id: para.paragraph_id, paragraph_text: para.paragraph, options: (q.options || []).map((optionText, optIdx) => ({ id: `${q.id}-opt-${optIdx}`, option_text: optionText, is_correct: optIdx === q.correct_option })), correct_option_index: q.correct_option, original_question: q };
                  questionsArr.push(qInternal); allQuestions.push(qInternal);
                });
              }
            });
          }
          if (Array.isArray(section.writing)) {
            section.writing.forEach((task) => {
              let wInternal = { id: task.id, question_text: task.prompt, question_type: "text_input", marks: task.max_score || 1, section_type: "writing", section_id: section.id, task_number: task.task_number, word_limit: 250, original_task: task };
              questionsArr.push(wInternal); allQuestions.push(wInternal);
            });
          }
          if (Array.isArray(section.speaking) && section.speaking.length > 0) {
            section.speaking.forEach((task) => {
              let sInternal = { id: task.id, question_text: task.prompt, question_type: "speaking", marks: task.max_score || 9, section_type: "speaking", section_id: section.id, task_number: task.task_number, original_task: task };
              questionsArr.push(sInternal); allQuestions.push(sInternal);
            });
          }
          let determinedSectionType = "general";
          if (section.reading?.length > 0) determinedSectionType = "reading";
          else if (section.listening?.length > 0) determinedSectionType = "listening";
          else if (section.writing?.length > 0) determinedSectionType = "writing";
          else if (section.speaking?.length > 0 || section.title?.toLowerCase().includes("speaking")) determinedSectionType = "speaking";
          if (questionsArr.length > 0 || determinedSectionType === "speaking") {
            transformedSections.push({ id: section.id, name: section.title || `Section ${sectionIdx + 1}`, description: section.description, section_type: determinedSectionType, audio_url: section.listening?.[0]?.audio_url || null, text_passage: section.reading?.[0]?.paragraph || null, speaking_tasks: section.speaking || [], questions: questionsArr });
          }
        });
      }
      setAssessment({ ...data, sections: transformedSections, questions: allQuestions, duration_minutes: data.duration || data.duration_minutes || null, total_marks: data.total_score || data.total_marks, passing_percentage: data.passing_score || data.passing_percentage || 50 });
    } catch (err) {
      setError(err.message || "Failed to load assessment. Please try again or contact support.");
      setAssessment(null);
    } finally {
      setLoading(false);
    }
  };

  const stopAllAudio = useCallback(() => {
    Object.values(audioRefs).forEach((audio) => { if (audio) { audio.pause(); audio.currentTime = 0; } });
    setAudioPlaying({}); setAudioRefs({});
  }, [audioRefs]);

  const startAttempt = async () => {
    try {
      setIsStarting(true); setError(null);
      if (!assessment) throw new Error("Assessment data not loaded. Please wait and try again.");
      const hasQuestions = (assessment.sections && assessment.sections.some((s) => s.questions?.length > 0)) || (assessment.questions && assessment.questions.length > 0);
      if (!hasQuestions) throw new Error("This assessment has no questions available.");
      const attemptData = { id: `attempt-${Date.now()}`, assessment_id: assessmentId, started_at: new Date().toISOString(), status: "in_progress" };
      setAttempt(attemptData); setStartTime(new Date());
      if (assessment.duration_minutes) setTimeRemaining(assessment.duration_minutes * 60);
      else if (assessment.duration) setTimeRemaining(assessment.duration * 60);
      setCurrentSectionIndex(0); setCurrentQuestionIndex(0);
      setAnswers({}); setTextAnswers({}); setAudioRecordings({}); setRecordingStates({}); setAudioPlayCount({});
      stopAllAudio();
      if (mediaRecorderRef.current) {
        const { mediaRecorder } = mediaRecorderRef.current;
        if (mediaRecorder && mediaRecorder.state !== "inactive") mediaRecorder.stop();
      }
    } catch (err) {
      setError(err.message || "Failed to start assessment");
    } finally {
      setIsStarting(false);
    }
  };

  const submitAssessment = useCallback(async (autoSubmit = false) => {
    if (!attempt) { setError("No active attempt found. Please start the assessment again."); return; }
    if (!assessment) { setError("Assessment data not available. Please refresh and try again."); return; }
    if (!autoSubmit) setShowSubmitDialog(false);
    try {
      setIsSubmitting(true); setError(null);
      const token = localStorage.getItem("access_token") || localStorage.getItem("authToken");
      if (!token) throw new Error("Authentication required. Please login again.");
      if (!assessmentId) throw new Error("Assessment ID is missing.");
      const allQuestions = assessment.questions || [];

      const writingQuestions = allQuestions.filter((q) => q.question_type === "text_input");
      const writingSubmissions = [];
      for (const writingQuestion of writingQuestions) {
        const studentText = textAnswers[writingQuestion.id] || "";
        if (writingQuestion.id && studentText.trim()) {
          try {
            const writingResponse = await fetch(`${API_BASE_URL}/assessments/sections/writing/submit`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ task_id: writingQuestion.id, student_text: studentText }) });
            if (writingResponse.ok) { const writingData = await writingResponse.json(); writingSubmissions.push(writingData); }
          } catch (err) { console.warn("Error submitting writing task:", err); }
        }
      }

      const listeningAnswersMap = new Map();
      const readingAnswersMap = new Map();
      let sectionId = null;
      allQuestions.forEach((question) => {
        if (!sectionId && question.section_id) sectionId = question.section_id;
        if (question.question_type === "multiple_choice") {
          const selectedOptionId = answers[question.id];
          if (selectedOptionId !== undefined && selectedOptionId !== null) {
            const optIdx = question.options?.findIndex((opt) => opt.id === selectedOptionId);
            if (optIdx !== undefined && optIdx !== -1) {
              const answerObj = { mcq_id: question.id, selected_option: optIdx };
              if (question.section_type === "listening" && question.task_id) {
                if (!listeningAnswersMap.has(question.task_id)) listeningAnswersMap.set(question.task_id, []);
                listeningAnswersMap.get(question.task_id).push(answerObj);
              } else if (question.section_type === "reading" && question.paragraph_id) {
                if (!readingAnswersMap.has(question.paragraph_id)) readingAnswersMap.set(question.paragraph_id, []);
                readingAnswersMap.get(question.paragraph_id).push(answerObj);
              }
            }
          }
        }
      });

      const listeningAnswers = Array.from(listeningAnswersMap.entries()).map(([audio_id, answers]) => ({ audio_id, answers }));
      const readingAnswers   = Array.from(readingAnswersMap.entries()).map(([paragraph_id, answers]) => ({ paragraph_id, answers }));
      if (!sectionId && assessment.sections?.length > 0) sectionId = assessment.sections[0].id;

      const speakingSubmissions = [];
      const allSpeakingTasks = [];
      if (assessment.sections) {
        assessment.sections.forEach((sec) => {
          if (sec.speaking_tasks && Array.isArray(sec.speaking_tasks)) allSpeakingTasks.push(...sec.speaking_tasks);
        });
      }
      for (const speakingTask of allSpeakingTasks) {
        try {
          const speakingResponse = await fetch(`${API_BASE_URL}/assessments/sections/speaking/submit`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify({ task_id: speakingTask.task_id }) });
          if (speakingResponse.ok) { const speakingData = await speakingResponse.json(); speakingSubmissions.push(speakingData); }
        } catch (err) { console.warn("Error submitting speaking task:", err); }
      }

      const payload = { assessment_id: assessmentId, section_id: sectionId, listening_answers: listeningAnswers.length > 0 ? listeningAnswers : null, reading_answers: readingAnswers.length > 0 ? readingAnswers : null, writing_tasks: null };
      const response = await fetch(`${API_BASE_URL}/assessments/${assessmentId}/submit-answers`, { method: "POST", headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" }, body: JSON.stringify(payload) });
      if (!response.ok) { const errorData = await response.json().catch(() => ({})); throw new Error(errorData.detail || errorData.message || "Failed to submit assessment"); }
      const data = await response.json();
      setResults({ submission_id: data.submission_id, assessment_id: data.assessment_id, score: data.mcq_score || 0, total_marks: data.mcq_total || 0, obtained_marks: data.mcq_score || 0, listening_score: data.listening?.score || 0, listening_total: data.listening?.total || 0, reading_score: data.reading?.score || 0, reading_total: data.reading?.total || 0, writing_score: data.writing?.score || 0, submitted_at: data.submitted_at, writing_submissions: writingSubmissions, speaking_submissions: speakingSubmissions, ...data });
      setShowResults(true);
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      setTimeRemaining(null);
    } catch (err) {
      setError(err.message || "Failed to submit assessment");
    } finally {
      setIsSubmitting(false);
    }
  }, [attempt, assessmentId, assessment, answers, textAnswers, router]);

  const saveAnswer     = (questionId, optionId) => { if (!attempt) return; setAnswers((prev) => ({ ...prev, [questionId]: optionId })); };
  const saveTextAnswer = (questionId, text) => {
    if (!attempt) return;
    setTextAnswers((prev) => ({ ...prev, [questionId]: text }));
    setAnswers((prev) => ({ ...prev, [questionId]: text }));
  };
  const handleAnswerChange     = (questionId, optionId) => saveAnswer(questionId, optionId);
  const handleTextAnswerChange = (questionId, text) => saveTextAnswer(questionId, text);

  const startRecording = async (questionId) => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new window.MediaRecorder(stream);
      const chunks = [];
      mediaRecorder.ondataavailable = (e) => { if (e.data.size > 0) chunks.push(e.data); };
      mediaRecorder.onstop = () => {
        const blob = new Blob(chunks, { type: "audio/webm" });
        const audioUrl = URL.createObjectURL(blob);
        setAudioRecordings((prev) => ({ ...prev, [questionId]: blob }));
        setAnswers((prev) => ({ ...prev, [questionId]: audioUrl }));
        setRecordingStates((prev) => ({ ...prev, [questionId]: { ...prev[questionId], isRecording: false, audioUrl } }));
        stream.getTracks().forEach((track) => track.stop());
      };
      mediaRecorder.start();
      setRecordingStates((prev) => ({ ...prev, [questionId]: { isRecording: true, mediaRecorder, audioUrl: null } }));
      mediaRecorderRef.current = { questionId, mediaRecorder };
    } catch (err) { setError("Failed to start audio recording. Please check microphone permissions."); }
  };
  const stopRecording    = (questionId) => { const state = recordingStates[questionId]; if (state?.mediaRecorder && state.isRecording) state.mediaRecorder.stop(); };
  const playRecording    = (questionId) => {
    const state = recordingStates[questionId];
    if (state?.audioUrl) {
      const audio = new Audio(state.audioUrl);
      audio.play();
      setAudioPlaying((prev) => ({ ...prev, [questionId]: true }));
      audio.addEventListener("ended", () => setAudioPlaying((prev) => ({ ...prev, [questionId]: false })));
    }
  };
  const deleteRecording = (questionId) => {
    const state = recordingStates[questionId];
    if (state?.audioUrl) URL.revokeObjectURL(state.audioUrl);
    setAudioRecordings((prev) => { const n = { ...prev }; delete n[questionId]; return n; });
    setAnswers((prev) => { const n = { ...prev }; delete n[questionId]; return n; });
    setRecordingStates((prev) => { const n = { ...prev }; delete n[questionId]; return n; });
  };

  const getWordCount    = (text) => !text ? 0 : text.trim().split(/\s+/).filter((w) => w.length > 0).length;
  const getCurrentSection   = () => assessment?.sections?.length ? (assessment.sections[currentSectionIndex] || assessment.sections[0]) : null;
  const getCurrentQuestions = () => { const s = getCurrentSection(); return s?.questions || assessment?.questions || []; };
  const getTotalQuestions   = () => assessment?.sections?.length > 0 ? assessment.sections.reduce((sum, s) => sum + (s.questions?.length || 0), 0) : (assessment?.questions?.length || 0);

  const handleNext = () => {
    stopAllAudio();
    const cq = getCurrentQuestions();
    if (currentQuestionIndex < cq.length - 1) setCurrentQuestionIndex((p) => p + 1);
    else if (currentSectionIndex < (assessment?.sections?.length || 1) - 1) { setCurrentSectionIndex((p) => p + 1); setCurrentQuestionIndex(0); }
  };
  const handlePrevious = () => {
    stopAllAudio();
    if (currentQuestionIndex > 0) setCurrentQuestionIndex((p) => p - 1);
    else if (currentSectionIndex > 0) { const prevSec = assessment.sections[currentSectionIndex - 1]; setCurrentSectionIndex((p) => p - 1); setCurrentQuestionIndex(prevSec?.questions?.length - 1 || 0); }
  };
  const handleSectionJump = (index) => { if (!assessment?.sections?.[index]) return; stopAllAudio(); setCurrentSectionIndex(index); setCurrentQuestionIndex(0); };
  const toggleAudio = (sectionId, audioUrl) => {
    const playsUsed = audioPlayCount[sectionId] || 0;
    if (audioPlaying[sectionId]) {
      const audio = audioRefs[sectionId]; if (audio) { audio.pause(); audio.currentTime = 0; } setAudioPlaying((p) => ({ ...p, [sectionId]: false })); return;
    }
    if (playsUsed >= 2) { setError("Audio for this section can be played only twice."); return; }
    stopAllAudio();
    const audio = new Audio(audioUrl);
    audio.play().then(() => setAudioPlayCount((p) => ({ ...p, [sectionId]: (p[sectionId] || 0) + 1 }))).catch(() => setError("Failed to play audio. Please check your connection."));
    audio.addEventListener("ended", () => setAudioPlaying((p) => ({ ...p, [sectionId]: false })));
    audio.addEventListener("pause", () => setAudioPlaying((p) => ({ ...p, [sectionId]: false })));
    setAudioRefs((p) => ({ ...p, [sectionId]: audio }));
    setAudioPlaying((p) => ({ ...p, [sectionId]: true }));
  };
  const formatTime = (seconds) => {
    if (seconds === null || seconds === undefined) return "N/A";
    const h = Math.floor(seconds / 3600), m = Math.floor((seconds % 3600) / 60), s = seconds % 60;
    if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
    return `${m}:${String(s).padStart(2, "0")}`;
  };
  const getAnsweredCount = () => {
    const mcq = Object.keys(answers).filter((key) => answers[key] !== null && answers[key] !== undefined && assessment?.questions?.find((q) => q.id === key)?.question_type === "multiple_choice").length;
    const txt = Object.keys(textAnswers).filter((key) => textAnswers[key]?.trim().length > 0).length;
    const aud = Object.keys(recordingStates).filter((key) => recordingStates[key]?.audioUrl).length;
    return mcq + txt + aud;
  };
  const getQuestionNumber = () => {
    let n = 1;
    for (let i = 0; i < currentSectionIndex; i++) n += assessment?.sections?.[i]?.questions?.length || 0;
    return n + currentQuestionIndex;
  };

  useEffect(() => {
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
      Object.values(audioRefs).forEach((audio) => { if (audio) { audio.pause(); audio.currentTime = 0; } });
    };
  }, [audioRefs]);

  const OPTION_LETTERS = ["A", "B", "C", "D", "E", "F"];

  /* ──────────────────────────── RENDER STATES ──────────────────────────── */

  // Loading
  if (loading) return (
    <div className="ta-shell">
      <style>{STYLES}</style>
      <div className="ta-center">
        <div className="ta-status-card">
          <div className="ta-spinner" />
          <div className="ta-status-title">Loading Assessment</div>
          <div className="ta-status-body">Please wait while we prepare your assessment…</div>
        </div>
      </div>
    </div>
  );

  // Error (no assessment loaded)
  if (error && !assessment) return (
    <div className="ta-shell">
      <style>{STYLES}</style>
      <div className="ta-center">
        <div className="ta-status-card">
          <div className="ta-status-icon"><AlertCircle size={40} style={{ color: "var(--red)" }} /></div>
          <div className="ta-status-title">Unable to Load Assessment</div>
          <div className="ta-status-body">{error}</div>
          <div className="ta-error-list">
            <p style={{ fontSize: ".75rem", fontWeight: 700, color: "var(--red)", marginBottom: ".375rem" }}>Possible reasons:</p>
            <ul>
              <li>The assessment may not be published yet</li>
              <li>You may not have permission to access this assessment</li>
              <li>The assessment ID may be incorrect</li>
              <li>There may be a network connection issue</li>
            </ul>
          </div>
          <div style={{ display: "flex", gap: ".625rem", justifyContent: "center", marginTop: "1rem" }}>
            <button className="ta-btn ta-btn-outline" onClick={() => router.push("/student/dashboard/assignment")}><ArrowLeft size={15} /> Back</button>
            <button className="ta-btn ta-btn-primary" onClick={fetchDetailsAssessment}><Loader2 size={15} /> Try Again</button>
          </div>
        </div>
      </div>
    </div>
  );

  // Results
  if (showResults && results) return (
    <div className="ta-shell">
      <style>{STYLES}</style>
      <div className="ta-results">
        <div className="ta-results-trophy">
          <div className="ta-trophy-circle"><Trophy size={36} color="#fff" /></div>
          <div className="ta-results-heading">Assessment Submitted!</div>
          <div className="ta-results-sub">Your submission has been received and recorded.</div>
        </div>

        <div className="ta-result-card">
          <div className="ta-result-card-head">Submission Summary</div>
          <div className="ta-result-grid">
            <div className="ta-result-cell">
              <div className="ta-result-cell-label">Submission ID</div>
              <div style={{ fontFamily: "var(--mono)", fontSize: ".75rem", color: "var(--accent)", wordBreak: "break-all", marginTop: ".25rem" }}>{results.submission_id || "N/A"}</div>
            </div>
            <div className="ta-result-cell">
              <div className="ta-result-cell-label">Your Score</div>
              <div className="ta-result-cell-val green">{results.score || 0}</div>
            </div>
            <div className="ta-result-cell">
              <div className="ta-result-cell-label">Total Marks</div>
              <div className="ta-result-cell-val purple">{results.total_marks || 0}</div>
            </div>
            <div className="ta-result-cell">
              <div className="ta-result-cell-label">Percentage</div>
              <div className="ta-result-cell-val orange">{results.total_marks > 0 ? Math.round((results.score / results.total_marks) * 100) : 0}%</div>
            </div>
          </div>
        </div>

        {(results.listening_total > 0 || results.reading_total > 0 || results.writing_score > 0) && (
          <div className="ta-result-card">
            <div className="ta-result-card-head">Section-wise Performance</div>
            {results.listening_total > 0 && (
              <div className="ta-section-score">
                <span className="ta-section-score-name">🎧 Listening</span>
                <span className="ta-section-score-val" style={{ color: "var(--accent)" }}>{results.listening_score} / {results.listening_total}</span>
              </div>
            )}
            {results.reading_total > 0 && (
              <div className="ta-section-score">
                <span className="ta-section-score-name">📖 Reading</span>
                <span className="ta-section-score-val" style={{ color: "var(--green)" }}>{results.reading_score} / {results.reading_total}</span>
              </div>
            )}
            {results.writing_score > 0 && (
              <div className="ta-section-score">
                <span className="ta-section-score-name">✍️ Writing</span>
                <span className="ta-section-score-val" style={{ color: "var(--purple)" }}>{results.writing_score} pts</span>
              </div>
            )}
          </div>
        )}

        {results.submitted_at && (
          <div className="ta-result-card">
            <div className="ta-timestamp">Submitted at {new Date(results.submitted_at).toLocaleString()}</div>
          </div>
        )}

        <div style={{ display: "flex", justifyContent: "center", marginTop: "1.5rem" }}>
          <button className="ta-btn ta-btn-primary" style={{ padding: ".65rem 2rem", fontSize: "1rem" }} onClick={() => router.push("/student/dashboard/assignment")}>
            <ArrowLeft size={16} /> Back to Assignments
          </button>
        </div>
      </div>
    </div>
  );

  // Pre-start landing
  if (!attempt && assessment) return (
    <div className="ta-shell">
      <style>{STYLES}</style>
      <div className="ta-landing">
        <button className="ta-btn ta-btn-outline" style={{ marginBottom: "1.25rem" }} onClick={() => router.back()}><ArrowLeft size={15} /> Back</button>

        <div className="ta-landing-hero">
          <div className="ta-landing-cover">
            <div className="ta-landing-cover-icon"><FileText size={26} color="#fff" /></div>
            <div>
              <h1>{assessment.title}</h1>
              <p>Assessment Details</p>
            </div>
          </div>

          <div className="ta-landing-body">
            {assessment.description && (
              <div style={{ marginBottom: "1.25rem", padding: "1rem", background: "var(--surface-2)", borderRadius: "var(--radius-sm)", border: "1px solid var(--border)", fontSize: ".9rem", color: "var(--ink-2)", lineHeight: 1.65 }}>
                {assessment.description}
              </div>
            )}

            <div className="ta-stats">
              <div className="ta-stat">
                <div className="ta-stat-label">Questions</div>
                <div className="ta-stat-val" style={{ color: "var(--accent)" }}>{getTotalQuestions()}</div>
              </div>
              <div className="ta-stat">
                <div className="ta-stat-label">Duration</div>
                <div className="ta-stat-val" style={{ color: "var(--orange)" }}>
                  {assessment.duration_minutes ? `${assessment.duration_minutes}m` : assessment.duration ? `${assessment.duration}m` : "∞"}
                </div>
              </div>
              <div className="ta-stat">
                <div className="ta-stat-label">Passing</div>
                <div className="ta-stat-val" style={{ color: "var(--green)" }}>{assessment.passing_percentage || 50}%</div>
              </div>
            </div>

            {assessment.sections?.length > 0 && (
              <div className="ta-structure">
                <div className="ta-structure-header"><Layers size={13} /> Assessment Structure</div>
                {assessment.sections.map((section, idx) => (
                  <div className="ta-structure-row" key={section.id || idx}>
                    <div className="ta-structure-left">
                      <div className="ta-structure-idx">{idx + 1}</div>
                      <span style={{ fontWeight: 500, color: "var(--ink)", fontSize: ".875rem" }}>{section.name || `Section ${idx + 1}`}</span>
                      {section.audio_url && <span style={{ fontSize: ".7rem", fontWeight: 600, background: "var(--purple-soft)", color: "var(--purple)", padding: ".15rem .5rem", borderRadius: "99px" }}>Audio</span>}
                    </div>
                    <span className="ta-structure-qs">{section.questions?.length || 0} questions</span>
                  </div>
                ))}
              </div>
            )}

            {assessment.document_url && (
              <div className="ta-doc-strip">
                <div className="ta-doc-strip-left">
                  <File size={20} className="ta-doc-icon" />
                  <div>
                    <div className="ta-doc-title">Assessment Document</div>
                    <div className="ta-doc-sub">Reference material available during assessment</div>
                  </div>
                </div>
                <div className="ta-doc-actions">
                  <button className="ta-btn ta-btn-outline" style={{ padding: ".35rem .875rem", fontSize: ".8125rem" }} onClick={() => setShowDocument(true)}><Eye size={13} /> View</button>
                  <button className="ta-btn ta-btn-outline" style={{ padding: ".35rem .875rem", fontSize: ".8125rem" }} onClick={() => window.open(assessment.document_url, "_blank")}><Download size={13} /> Download</button>
                </div>
              </div>
            )}

            {assessment.is_mandatory && (
              <div className="ta-notice warning" style={{ marginBottom: "1rem" }}>
                <AlertTriangle size={16} color="var(--orange)" className="ta-notice-icon" />
                <div className="ta-notice-text"><strong>Mandatory Assessment</strong>This assessment is compulsory and must be completed.</div>
              </div>
            )}

            <div className="ta-instructions">
              <div className="ta-instructions-title"><AlertCircle size={13} /> Instructions</div>
              <ul>
                <li>Read each question carefully before answering</li>
                <li>Navigate between questions using Previous / Next buttons</li>
                {assessment.sections?.some((s) => s.audio_url) && <li>Some sections include audio — use the play button before answering</li>}
                {assessment.document_url && <li>You can view the assessment document during the test</li>}
                {assessment.duration_minutes && <li>The assessment will auto-submit when time runs out</li>}
                <li>Your answers are saved automatically as you select them</li>
                <li>Review all your answers before submitting</li>
                <li>Once submitted, you cannot change your answers</li>
              </ul>
            </div>

            <button className="ta-start-btn" onClick={startAttempt} disabled={isStarting || !assessment}>
              {isStarting ? <><Loader2 size={18} style={{ animation: "spin .8s linear infinite" }} /> Starting…</> : <><Play size={18} /> Start Assessment</>}
            </button>

            {error && !isStarting && (
              <div className="ta-inline-error" style={{ marginTop: ".875rem" }}>
                <AlertCircle size={15} style={{ flexShrink: 0 }} />
                {error}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );

  // ── ACTIVE ATTEMPT ──
  if (attempt && assessment) {
    const section   = getCurrentSection();
    const questions = getCurrentQuestions();
    const question  = questions?.[currentQuestionIndex];
    const totalQ    = getTotalQuestions();
    const qNum      = getQuestionNumber();
    const isUrgent  = timeRemaining !== null && timeRemaining <= 60;
    const isLastQ   = currentSectionIndex === assessment.sections.length - 1 && currentQuestionIndex === questions.length - 1;
    const isFirstQ  = currentSectionIndex === 0 && currentQuestionIndex === 0;

    // Helper: Speaking-only section (no regular questions)
    const SpeakingSection = ({ speakingTask }) => (
      <div>
        <div className="ta-q-card">
          <div className="ta-q-header">
            <span className="ta-q-num">Speaking Task {speakingTask?.task_number || 1}</span>
            <span className="ta-q-type-badge" style={{ background: "var(--cyan-soft)", color: "var(--cyan)" }}>Live Class</span>
          </div>
          <div className="ta-q-body">
            <div className="ta-speaking-card">
              <div className="ta-speaking-header">
                <div className="ta-speaking-icon"><Mic size={22} color="#fff" /></div>
                <div>
                  <p style={{ fontWeight: 700, color: "var(--ink)", fontSize: ".9375rem" }}>Speaking Task {speakingTask?.task_number || 1}</p>
                  <p style={{ fontSize: ".8125rem", color: "var(--ink-3)", marginTop: ".2rem" }}>Evaluated during your live class session</p>
                </div>
              </div>
              <div className="ta-speaking-prompt">{speakingTask?.prompt}</div>
              <div className="ta-speaking-meta">
                <div className="ta-speaking-meta-item"><p>Max Score</p><p>{speakingTask?.max_score || 9}</p></div>
                <div className="ta-speaking-meta-item"><p>Format</p><p>Audio</p></div>
                <div className="ta-speaking-meta-item"><p>Medium</p><p>Oral</p></div>
              </div>
            </div>
            <div className="ta-notice warning" style={{ marginTop: ".875rem" }}>
              <AlertTriangle size={16} color="var(--orange)" className="ta-notice-icon" />
              <div className="ta-notice-text">
                <strong>Important</strong>
                <ul>
                  <li>This task will be conducted during your scheduled live class</li>
                  <li>Your teacher will guide you through the task during the session</li>
                  <li>Evaluated on pronunciation, fluency, and content understanding</li>
                </ul>
              </div>
            </div>
            <div className="ta-notice info" style={{ marginTop: ".625rem" }}>
              <Eye size={16} color="var(--accent)" className="ta-notice-icon" />
              <div className="ta-notice-text">
                <strong>What to Expect</strong>
                During your live class, your teacher will present this prompt and give you time to respond verbally. You'll be assessed on pronunciation, grammar, vocabulary, and fluency in real-time.
              </div>
            </div>
          </div>
        </div>
      </div>
    );

    // No questions fallback
    if (!section || !questions.length || !question) {
      if (section?.speaking_tasks?.length > 0) {
        const speakingTask = section.speaking_tasks[currentQuestionIndex] || section.speaking_tasks[0];
        return (
          <div className="ta-shell">
            <style>{STYLES}</style>
            <div className="ta-topbar">
              <div className="ta-topbar-left">
                <span className="ta-section-pill">Section {currentSectionIndex + 1} of {assessment.sections.length}</span>
                <span className="ta-title">{section.name}</span>
              </div>
              <div className="ta-topbar-right">
                {timeRemaining !== null && <div className={`ta-timer${isUrgent ? " urgent" : ""}`}><Clock size={14} />{formatTime(timeRemaining)}</div>}
              </div>
            </div>
            <div className="ta-body">
              <SpeakingSection speakingTask={speakingTask} />
            </div>
            <div className="ta-nav-bar">
              <button className="ta-btn ta-btn-outline" onClick={handlePrevious} disabled={isFirstQ}><ArrowLeft size={15} /> Previous</button>
              {isLastQ
                ? <button className="ta-btn ta-btn-success" onClick={() => setShowSubmitDialog(true)} disabled={isSubmitting}><CheckCircle size={15} /> Submit Assessment</button>
                : <button className="ta-btn ta-btn-primary" onClick={handleNext}>Next <ArrowRight size={15} /></button>}
            </div>
          </div>
        );
      }

      if (section?.section_type === "speaking" && (!section.questions || section.questions.length === 0)) {
        return (
          <div className="ta-shell">
            <style>{STYLES}</style>
            <div className="ta-topbar">
              <div className="ta-topbar-left">
                <span className="ta-section-pill">Section {currentSectionIndex + 1} of {assessment.sections.length}</span>
                <span className="ta-title">{section.name}</span>
              </div>
              <div className="ta-topbar-right">
                {timeRemaining !== null && <div className={`ta-timer${isUrgent ? " urgent" : ""}`}><Clock size={14} />{formatTime(timeRemaining)}</div>}
              </div>
            </div>
            <div className="ta-body">
              <div className="ta-q-card">
                <div className="ta-q-header">
                  <span className="ta-q-num">Speaking Section</span>
                  <span className="ta-q-type-badge" style={{ background: "var(--cyan-soft)", color: "var(--cyan)" }}>Live Class</span>
                </div>
                <div className="ta-q-body">
                  <div style={{ textAlign: "center", padding: "2rem 1rem" }}>
                    <div style={{ width: 64, height: 64, borderRadius: "99px", background: "linear-gradient(135deg,var(--cyan),var(--accent))", display: "inline-flex", alignItems: "center", justifyContent: "center", marginBottom: "1rem" }}>
                      <Mic size={28} color="#fff" />
                    </div>
                    <p style={{ fontWeight: 700, fontSize: "1rem", color: "var(--ink)", marginBottom: ".5rem" }}>Speaking Section</p>
                    <p style={{ fontSize: ".875rem", color: "var(--ink-3)" }}>This section will be conducted during your live class session.</p>
                  </div>
                  <div className="ta-notice info">
                    <Eye size={16} color="var(--accent)" className="ta-notice-icon" />
                    <div className="ta-notice-text">Your teacher will provide speaking tasks during the live class. You'll be evaluated on pronunciation, fluency, grammar, and content understanding in real-time.</div>
                  </div>
                </div>
              </div>
            </div>
            <div className="ta-nav-bar">
              <button className="ta-btn ta-btn-outline" onClick={handlePrevious} disabled={currentSectionIndex === 0}><ArrowLeft size={15} /> Previous</button>
              {currentSectionIndex === assessment.sections.length - 1
                ? <button className="ta-btn ta-btn-success" onClick={() => setShowSubmitDialog(true)} disabled={isSubmitting}><CheckCircle size={15} /> Submit Assessment</button>
                : <button className="ta-btn ta-btn-primary" onClick={handleNext}>Next <ArrowRight size={15} /></button>}
            </div>
          </div>
        );
      }

      return (
        <div className="ta-shell">
          <style>{STYLES}</style>
          <div className="ta-center">
            <div className="ta-status-card">
              <AlertCircle size={36} style={{ color: "var(--red)", marginBottom: "1rem" }} />
              <div className="ta-status-title">No Questions Available</div>
              <div className="ta-status-body">There are no questions found for this assessment section.</div>
            </div>
          </div>
        </div>
      );
    }

    // ── MAIN QUESTION VIEW ──
    const progressPct = ((qNum - 1) / Math.max(totalQ, 1)) * 100;

    return (
      <div className="ta-shell">
        <style>{STYLES}</style>

        {/* Top bar */}
        <div className="ta-topbar">
          <div className="ta-topbar-left">
            <span className="ta-section-pill">Section {currentSectionIndex + 1}/{assessment.sections.length}</span>
            <span className="ta-title">{section.name}</span>
          </div>
          <div className="ta-topbar-right">
            {timeRemaining !== null && (
              <div className={`ta-timer${isUrgent ? " urgent" : ""}`}>
                <Clock size={14} />{formatTime(timeRemaining)}
              </div>
            )}
            <div className="ta-progress-wrap">
              <div className="ta-progress-bar"><div className="ta-progress-fill" style={{ width: `${progressPct}%` }} /></div>
              <span className="ta-progress-label">{qNum}/{totalQ}</span>
            </div>
          </div>
        </div>

        <div className="ta-body">
          {/* Section tabs */}
          <div className="ta-section-tabs">
            {assessment.sections.map((sec, idx) => (
              <button key={sec.id || idx} className={`ta-stab${idx === currentSectionIndex ? " active" : ""}`} onClick={() => handleSectionJump(idx)}>
                <span className="ta-stab-num">{idx + 1}</span>
                {sec.name || `Section ${idx + 1}`}
              </button>
            ))}
          </div>

          {/* Reading passage */}
          {section.section_type === "reading" && question?.paragraph_text && (
            <div className="ta-passage-card">
              <div className="ta-passage-label"><BookOpen size={13} /> Reading Passage</div>
              <div className="ta-passage-text">{question.paragraph_text}</div>
            </div>
          )}

          {/* Audio bar */}
          {question?.audio_url && (
            <div className="ta-audio-bar">
              <div className="ta-audio-icon"><Volume2 size={18} /></div>
              <div className="ta-audio-meta">
                <div className="ta-audio-title">Audio {question.task_number}</div>
                <div className="ta-audio-sub">
                  {(() => { const playsLeft = Math.max(0, 2 - (audioPlayCount[question.task_id] || 0)); return `${playsLeft} play${playsLeft !== 1 ? "s" : ""} remaining`; })()}
                </div>
              </div>
              <button
                className={`ta-audio-btn${audioPlaying[question.task_id] ? " playing" : ""}`}
                onClick={() => toggleAudio(question.task_id, question.audio_url)}
                disabled={(audioPlayCount[question.task_id] || 0) >= 2 && !audioPlaying[question.task_id]}
              >
                {audioPlaying[question.task_id] ? <><Pause size={14} /> Pause</> : <><Play size={14} /> Play Audio</>}
              </button>
            </div>
          )}

          {/* Question card */}
          <div className="ta-q-card">
            <div className="ta-q-header">
              <span className="ta-q-num">Question {qNum} of {totalQ} · {getAnsweredCount()} answered</span>
              <span className="ta-q-type-badge">{section.section_type.charAt(0).toUpperCase() + section.section_type.slice(1)}</span>
            </div>
            <div className="ta-q-body">
              <div className="ta-q-text">{question.question_text}</div>

              {/* MCQ */}
              {question.question_type === "multiple_choice" && (
                <div className="ta-options">
                  {question.options?.map((option, optIdx) => {
                    const isSelected = answers[question.id] === option.id;
                    return (
                      <label key={option.id} className={`ta-option${isSelected ? " selected" : ""}`} onClick={() => handleAnswerChange(question.id, option.id)}>
                        <div className="ta-option-letter">{OPTION_LETTERS[optIdx] || optIdx + 1}</div>
                        <span className="ta-option-text">{option.option_text}</span>
                        {/* hidden radio for accessibility */}
                        <input type="radio" name={`q-${question.id}`} value={option.id} checked={isSelected} onChange={() => {}} style={{ position: "absolute", opacity: 0 }} />
                      </label>
                    );
                  })}
                </div>
              )}

              {/* Text input */}
              {question.question_type === "text_input" && (
                <div>
                  <textarea
                    className="ta-textarea"
                    value={textAnswers[question.id] || ""}
                    onChange={(e) => handleTextAnswerChange(question.id, e.target.value)}
                    rows={7}
                    placeholder="Type your answer here…"
                  />
                  <div className="ta-wordcount">
                    <span>{getWordCount(textAnswers[question.id] || "")} words</span>
                    {question.word_limit && <span>Max {question.word_limit} words</span>}
                  </div>
                </div>
              )}

              {/* Audio input */}
              {question.question_type === "audio_input" && (
                <div>
                  <div className="ta-recording-row">
                    {!recordingStates[question.id]?.isRecording ? (
                      <button className="ta-btn ta-btn-primary" onClick={() => startRecording(question.id)}><Mic size={14} /> Start Recording</button>
                    ) : (
                      <button className="ta-btn" style={{ background: "var(--red)", color: "#fff" }} onClick={() => stopRecording(question.id)}><Square size={14} /> Stop</button>
                    )}
                    {recordingStates[question.id]?.audioUrl && (
                      <>
                        <button className="ta-btn ta-btn-outline" onClick={() => playRecording(question.id)}><Play size={14} /> Play</button>
                        <button className="ta-btn ta-btn-outline" onClick={() => deleteRecording(question.id)} style={{ color: "var(--red)", borderColor: "var(--red)" }}><XCircle size={14} /> Delete</button>
                      </>
                    )}
                  </div>
                  {recordingStates[question.id]?.isRecording && (
                    <div className="ta-recording-indicator" style={{ marginTop: ".625rem" }}>
                      <div className="ta-rec-dot" /> Recording…
                    </div>
                  )}
                </div>
              )}

              {/* Speaking */}
              {question.question_type === "speaking" && (
                <div>
                  <div className="ta-speaking-card">
                    <div className="ta-speaking-header">
                      <div className="ta-speaking-icon"><Mic size={22} color="#fff" /></div>
                      <div style={{ flex: 1 }}>
                        <p style={{ fontWeight: 700, color: "var(--ink)", fontSize: ".9375rem" }}>Speaking Task {question.task_number || 1}</p>
                        <p style={{ fontSize: ".8125rem", color: "var(--ink-3)", marginTop: ".2rem" }}>Evaluated during your live class session</p>
                      </div>
                      <span style={{ fontSize: ".7rem", fontWeight: 700, background: "var(--cyan)", color: "#fff", padding: ".25rem .625rem", borderRadius: "99px", whiteSpace: "nowrap" }}>Live Class</span>
                    </div>
                    <div className="ta-speaking-prompt">{question.question_text}</div>
                    <div className="ta-speaking-meta">
                      <div className="ta-speaking-meta-item"><p>Max Score</p><p>{question.marks}</p></div>
                      <div className="ta-speaking-meta-item"><p>Format</p><p>Audio</p></div>
                      <div className="ta-speaking-meta-item"><p>Medium</p><p>Oral</p></div>
                    </div>
                  </div>
                  <div className="ta-notice warning" style={{ marginTop: ".875rem" }}>
                    <AlertTriangle size={16} color="var(--orange)" className="ta-notice-icon" />
                    <div className="ta-notice-text">
                      <strong>Important</strong>
                      <ul><li>Conducted during your scheduled live class</li><li>Teacher will guide you through the session</li><li>Evaluated on pronunciation, fluency, and content</li></ul>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Inline error */}
          {error && (
            <div className="ta-inline-error">
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              {error}
            </div>
          )}
        </div>

        {/* Bottom nav */}
        <div className="ta-nav-bar">
          <button className="ta-btn ta-btn-outline" onClick={handlePrevious} disabled={isFirstQ}><ArrowLeft size={15} /> Previous</button>
          <div style={{ fontSize: ".8125rem", color: "var(--ink-3)" }}>
            {getAnsweredCount()} of {totalQ} answered
          </div>
          {isLastQ
            ? <button className="ta-btn ta-btn-success" onClick={() => { console.log("Submit clicked"); setShowSubmitDialog(true); }} disabled={isSubmitting}>
                {isSubmitting ? <Loader2 size={15} style={{ animation: "spin .8s linear infinite" }} /> : <CheckCircle size={15} />}
                {isSubmitting ? "Submitting…" : "Submit Assessment"}
              </button>
            : <button className="ta-btn ta-btn-primary" onClick={handleNext}>Next <ArrowRight size={15} /></button>}
        </div>

        {/* Submit dialog */}
        <Dialog open={showSubmitDialog} onOpenChange={setShowSubmitDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Submit Assessment?</DialogTitle>
              <DialogDescription>
                You have answered <strong>{getAnsweredCount()}</strong> of <strong>{totalQ}</strong> questions. Once submitted, you cannot change your answers.
              </DialogDescription>
            </DialogHeader>
            <div className="ta-dialog-footer">
              <button className="ta-btn ta-btn-outline" onClick={() => setShowSubmitDialog(false)} disabled={isSubmitting}>Cancel</button>
              <button className="ta-btn ta-btn-success" onClick={() => submitAssessment(false)} disabled={isSubmitting}>
                {isSubmitting && <Loader2 size={14} style={{ animation: "spin .8s linear infinite" }} />}
                Submit Now
              </button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    );
  }

  // Fallback
  return (
    <div className="ta-shell">
      <style>{STYLES}</style>
      <div className="ta-center">
        <div className="ta-status-card">
          <AlertCircle size={36} style={{ color: "var(--orange)", marginBottom: "1rem" }} />
          <div className="ta-status-title">Assessment State Error</div>
          <div className="ta-status-body">
            Loading: {loading ? "Yes" : "No"} · Assessment: {assessment ? "Yes" : "No"} · Attempt: {attempt ? "Yes" : "No"}
            {error && <><br />Error: {error}</>}
          </div>
          <button className="ta-btn ta-btn-outline" style={{ marginTop: "1.25rem" }} onClick={() => router.reload()}>Refresh Page</button>
        </div>
      </div>
    </div>
  );
}