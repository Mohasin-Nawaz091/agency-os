'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Brain,
  Building2,
  CheckSquare,
  ChevronDown,
  FileText,
  FolderKanban,
  GitBranch,
  LayoutDashboard,
  LogOut,
  Menu,
  PanelLeftClose,
  PanelLeftOpen,
  Plus,
  Settings,
  Users,
  X,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import type { Organization } from '@/types/database';

export interface AppShellProps {
  children: React.ReactNode;
  userEmail?: string | null;
  organizations: Organization[];
  activeOrg: Organization | null;
  pendingApprovalsCount?: number;
  supabaseConfigured: boolean;
  configuredProviders: string[];
}

const NAV_ITEMS = [
  { href: '/app', label: 'Command Center', icon: LayoutDashboard, exact: true },
  { href: '/app/workflows', label: 'Workflows', icon: GitBranch },
  { href: '/app/agents', label: 'AI Workforce', icon: Users },
  { href: '/app/knowledge', label: 'Company Brain', icon: Brain },
  { href: '/app/projects', label: 'Projects', icon: FolderKanban },
  { href: '/app/deliverables', label: 'Deliverables', icon: FileText },
  { href: '/app/approvals', label: 'Approvals', icon: CheckSquare, badgeKey: 'approvals' },
  { href: '/app/settings', label: 'Settings', icon: Settings },
];

export function AppShell({
  children,
  userEmail,
  organizations,
  activeOrg,
  pendingApprovalsCount = 0,
  supabaseConfigured,
  configuredProviders,
}: AppShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [orgMenuOpen, setOrgMenuOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
    setOrgMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMobileOpen(false);
        setOrgMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  async function handleSwitchOrg(orgId: string) {
    setOrgMenuOpen(false);
    await fetch('/api/organizations/switch', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ organizationId: orgId }),
    });
    router.refresh();
  }

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await fetch('/api/auth/signout', { method: 'POST' });
      router.push('/login');
      router.refresh();
    } finally {
      setSigningOut(false);
    }
  }

  function isActive(href: string, exact?: boolean) {
    if (exact) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  const sidebarContent = (isMobileDrawer = false) => (
    <div className="flex flex-col h-full bg-canvas-subtle border-r border-line select-none">
      {/* Brand + Collapse Toggle */}
      <div className="h-14 px-3.5 border-b border-line flex items-center justify-between gap-2 shrink-0">
        <Link
          href="/app"
          className="flex items-center gap-2.5 min-w-0"
          title="AGENCY OS Command Center"
        >
          <div className="w-7 h-7 rounded-md bg-ink text-white flex items-center justify-center text-xs font-semibold tracking-tight shrink-0">
            AO
          </div>
          {(!collapsed || isMobileDrawer) && (
            <span className="font-semibold text-sm tracking-tight text-ink truncate">
              AGENCY OS
            </span>
          )}
        </Link>

        {isMobileDrawer ? (
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="p-1.5 rounded-md text-ink-secondary hover:text-ink hover:bg-canvas-muted"
          >
            <X className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setCollapsed((c) => !c)}
            aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            className="hidden md:inline-flex p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-canvas-muted"
          >
            {collapsed ? (
              <PanelLeftOpen className="w-4 h-4" />
            ) : (
              <PanelLeftClose className="w-4 h-4" />
            )}
          </button>
        )}
      </div>

      {/* Organization Switcher */}
      {(!collapsed || isMobileDrawer) && (
        <div className="p-3 border-b border-line relative">
          <button
            type="button"
            onClick={() => setOrgMenuOpen((o) => !o)}
            aria-expanded={orgMenuOpen}
            className="w-full flex items-center justify-between gap-2 px-2.5 py-2 rounded-md bg-canvas border border-line hover:border-line-strong text-left transition-colors"
          >
            <div className="flex items-center gap-2 min-w-0">
              <Building2 className="w-3.5 h-3.5 text-ink-secondary shrink-0" />
              <div className="min-w-0">
                <p className="text-xs font-semibold text-ink truncate">
                  {activeOrg ? activeOrg.name : 'No Workspace Yet'}
                </p>
                <p className="text-[10px] text-ink-muted truncate">
                  {activeOrg ? `/${activeOrg.slug}` : 'Setup required'}
                </p>
              </div>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-ink-muted shrink-0" />
          </button>

          {orgMenuOpen && (
            <div className="absolute left-3 right-3 top-[calc(100%-4px)] z-40 bg-canvas border border-line rounded-md shadow-card py-1">
              <div className="px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-ink-muted">
                Workspaces
              </div>
              {organizations.length === 0 ? (
                <div className="px-2.5 py-1.5 text-xs text-ink-secondary">
                  No organizations found
                </div>
              ) : (
                organizations.map((org) => (
                  <button
                    key={org.id}
                    type="button"
                    onClick={() => handleSwitchOrg(org.id)}
                    className={cn(
                      'w-full px-2.5 py-1.5 text-left text-xs flex items-center justify-between hover:bg-canvas-subtle',
                      activeOrg?.id === org.id ? 'font-semibold text-accent' : 'text-ink'
                    )}
                  >
                    <span className="truncate">{org.name}</span>
                    {activeOrg?.id === org.id && (
                      <span className="text-[10px] text-accent">Active</span>
                    )}
                  </button>
                ))
              )}
              <div className="border-t border-line mt-1 pt-1">
                <Link
                  href="/app/settings?newWorkspace=1"
                  onClick={() => setOrgMenuOpen(false)}
                  className="w-full px-2.5 py-1.5 text-left text-xs text-ink-secondary hover:text-ink hover:bg-canvas-subtle flex items-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5" />
                  Create workspace
                </Link>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Primary Navigation */}
      <nav aria-label="Workspace navigation" className="flex-1 overflow-y-auto p-2.5 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = isActive(item.href, item.exact);
          const showBadge = item.badgeKey === 'approvals' && pendingApprovalsCount > 0;

          return (
            <Link
              key={item.href}
              href={item.href}
              title={collapsed && !isMobileDrawer ? item.label : undefined}
              className={cn(
                'flex items-center justify-between gap-2.5 px-2.5 py-2 rounded-md text-xs font-medium transition-colors',
                active
                  ? 'bg-canvas text-ink border border-line shadow-subtle'
                  : 'text-ink-secondary hover:text-ink hover:bg-canvas-muted/70 border border-transparent'
              )}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={cn(
                    'w-4 h-4 shrink-0',
                    active ? 'text-accent' : 'text-ink-muted'
                  )}
                />
                {(!collapsed || isMobileDrawer) && (
                  <span className="truncate">{item.label}</span>
                )}
              </div>
              {(!collapsed || isMobileDrawer) && showBadge && (
                <span className="px-1.5 py-0.2 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-[10px] font-semibold">
                  {pendingApprovalsCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* System Status & User Footer */}
      <div className="p-3 border-t border-line space-y-2.5 shrink-0">
        {(!collapsed || isMobileDrawer) && (
          <div className="px-2.5 py-2 rounded-md bg-canvas border border-line text-[11px] space-y-1">
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">Database</span>
              <span
                className={cn(
                  'font-medium',
                  supabaseConfigured ? 'text-emerald-700' : 'text-amber-700'
                )}
              >
                {supabaseConfigured ? 'Connected' : 'Env Required'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-ink-muted">AI Providers</span>
              <span
                className={cn(
                  'font-medium truncate max-w-[110px]',
                  configuredProviders.length > 0 ? 'text-ink' : 'text-amber-700'
                )}
              >
                {configuredProviders.length > 0
                  ? configuredProviders.map((p) => p.toUpperCase()).join(' → ')
                  : 'Not Configured'}
              </span>
            </div>
          </div>
        )}

        {userEmail ? (
          <div className="flex items-center justify-between gap-2 px-1">
            {(!collapsed || isMobileDrawer) && (
              <div className="min-w-0">
                <p className="text-xs font-medium text-ink truncate">{userEmail}</p>
              </div>
            )}
            <button
              type="button"
              onClick={handleSignOut}
              disabled={signingOut}
              title="Sign out"
              className="p-1.5 rounded-md text-ink-muted hover:text-ink hover:bg-canvas-muted transition-colors shrink-0"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        ) : (
          (!collapsed || isMobileDrawer) && (
            <Link
              href="/login"
              className="block w-full text-center px-3 py-1.5 rounded-md border border-line bg-canvas text-xs font-medium text-ink hover:bg-canvas-muted"
            >
              Sign in
            </Link>
          )
        )}
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-canvas text-ink flex">
      {/* Desktop & Tablet Sidebar */}
      <aside
        className={cn(
          'hidden md:block shrink-0 sticky top-0 h-screen transition-[width] duration-150',
          collapsed ? 'w-16' : 'w-60'
        )}
      >
        {sidebarContent(false)}
      </aside>

      {/* Mobile Drawer Overlay */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex">
          <div
            className="fixed inset-0 bg-ink/30 backdrop-blur-[1px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-72 max-w-[85vw] h-full shadow-card">
            {sidebarContent(true)}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Mobile & Tablet Top Header */}
        <header className="md:hidden h-14 px-4 border-b border-line bg-canvas sticky top-0 z-30 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation menu"
              className="p-1.5 -ml-1.5 rounded-md text-ink-secondary hover:text-ink hover:bg-canvas-subtle"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="w-6 h-6 rounded bg-ink text-white flex items-center justify-center text-[11px] font-semibold shrink-0">
              AO
            </div>
            <span className="font-semibold text-sm text-ink truncate">
              {activeOrg ? activeOrg.name : 'AGENCY OS'}
            </span>
          </div>
          {pendingApprovalsCount > 0 && (
            <Link
              href="/app/approvals"
              className="px-2 py-0.5 rounded-full bg-amber-50 border border-amber-200 text-amber-800 text-[11px] font-medium shrink-0"
            >
              {pendingApprovalsCount} pending
            </Link>
          )}
        </header>

        <main className="flex-1 min-w-0 overflow-x-hidden">{children}</main>
      </div>
    </div>
  );
}
