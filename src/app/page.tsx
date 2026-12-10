import Link from 'next/link';
import {
  ArrowRight,
  Brain,
  CheckCircle2,
  FileText,
  GitBranch,
  ShieldCheck,
  Users,
} from 'lucide-react';

const CAPABILITIES = [
  {
    icon: Brain,
    title: 'Persistent Company Brain',
    description:
      'Store verified company facts, brand voice, decisions, and uploaded documents with selective retrieval and source citations.',
  },
  {
    icon: Users,
    title: 'Coordinated AI Workforce',
    description:
      'A Chief of Staff coordinator plans tasks and delegates bounded work across Research, Product, and Marketing specialists.',
  },
  {
    icon: GitBranch,
    title: 'Resilient Workflow Execution',
    description:
      'Every task state is persisted before and after execution with automatic AI provider failover and single-task retry.',
  },
  {
    icon: FileText,
    title: 'Structured Deliverables',
    description:
      'Generate editable PRDs, research reports, positioning strategies, content calendars, and launch campaigns.',
  },
  {
    icon: ShieldCheck,
    title: 'Founder Approval Center',
    description:
      'External campaigns and company memory promotions remain safe drafts until explicitly reviewed and approved.',
  },
  {
    icon: CheckCircle2,
    title: 'Workspace Isolation (RLS)',
    description:
      'Multi-organization architecture backed by Supabase PostgreSQL, Row Level Security, Storage, Realtime, and pgvector.',
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-canvas text-ink flex flex-col">
      <header className="border-b border-line bg-canvas/95 backdrop-blur-sm sticky top-0 z-30">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-md bg-ink text-white flex items-center justify-center text-xs font-semibold tracking-tight">
              AO
            </div>
            <span className="font-semibold text-sm tracking-tight text-ink">AGENCY OS</span>
            <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-canvas-muted text-ink-secondary border border-line">
              Workforce &amp; Company Brain
            </span>
          </div>
          <nav className="flex items-center gap-2 sm:gap-3">
            <Link
              href="/login"
              className="px-3 py-1.5 text-sm font-medium text-ink-secondary hover:text-ink transition-colors"
            >
              Sign in
            </Link>
            <Link
              href="/signup"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-md bg-ink text-white text-sm font-medium hover:bg-ink/90 transition-colors"
            >
              Get started
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-16 pb-14 sm:pt-24 sm:pb-20">
          <div className="max-w-3xl">
            <p className="text-xs font-mono uppercase tracking-wider text-accent font-medium mb-3">
              Operating System for Founders &amp; Agencies
            </p>
            <h1 className="text-3xl sm:text-5xl font-semibold tracking-tight text-ink leading-[1.12]">
              One workspace. One shared company brain. A coordinated AI workforce.
            </h1>
            <p className="mt-5 text-base sm:text-lg text-ink-secondary leading-relaxed max-w-2xl">
              Submit a business objective once. AGENCY OS retrieves relevant company context,
              orchestrates specialist Research, Product, and Marketing agents, persists every task
              transition, and delivers review-ready outputs under your approval control.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/app"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-accent text-white text-sm font-medium hover:bg-accent-hover transition-colors shadow-subtle"
              >
                Open Command Center
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-canvas border border-line text-ink text-sm font-medium hover:bg-canvas-subtle transition-colors"
              >
                Create Organization Workspace
              </Link>
            </div>
          </div>
        </section>

        <section className="border-t border-line bg-canvas-subtle py-14 sm:py-18">
          <div className="max-w-6xl mx-auto px-4 sm:px-6">
            <div className="mb-8">
              <h2 className="text-lg font-semibold tracking-tight text-ink">
                System Architecture &amp; Core Modules
              </h2>
              <p className="text-sm text-ink-secondary mt-1">
                Built for deterministic execution, strict tenant isolation, and bounded token usage.
              </p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {CAPABILITIES.map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="bg-canvas border border-line rounded-lg p-5 shadow-subtle flex flex-col gap-2.5"
                  >
                    <div className="w-8 h-8 rounded-md bg-canvas-muted border border-line flex items-center justify-center text-ink">
                      <Icon className="w-4 h-4" />
                    </div>
                    <h3 className="text-sm font-semibold text-ink">{item.title}</h3>
                    <p className="text-xs text-ink-secondary leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line bg-canvas py-6">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-ink-muted">
          <span>AGENCY OS · Persistent Company Brain &amp; Coordinated AI Workforce</span>
          <span>Human-in-the-loop by design · External actions require explicit approval</span>
        </div>
      </footer>
    </div>
  );
}
