'use client';

import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  Bell,
  Briefcase,
  Building2,
  Calendar,
  CheckSquare,
  ChevronLeft,
  ChevronRight,
  Cpu,
  CreditCard,
  FileSearch,
  FileText,
  FolderKanban,
  GitBranch,
  Globe,
  Layers,
  LayoutDashboard,
  LogOut,
  Mail,
  Menu,
  PlayCircle,
  Scale,
  Server,
  Settings,
  Shield,
  ShieldAlert,
  Sparkles,
  UserCircle,
  Users,
  X,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import { formatDateFR, NAV_LABELS, ROLE_LABELS, tr } from '@/lib/dossia/i18n';
import { NavRoute, NotificationItem, UserRole } from '@/lib/dossia/types';

interface NavSection {
  titleFr: string;
  titleEn: string;
  items: {
    route: NavRoute;
    icon: React.ComponentType<{ className?: string }>;
    roles?: UserRole[];
  }[];
}

const NAV_SECTIONS: NavSection[] = [
  {
    titleFr: 'Opérations Cabinet',
    titleEn: 'Firm Operations',
    items: [
      { route: 'dashboard', icon: LayoutDashboard, roles: ['firm_admin', 'reviewer', 'case_handler'] },
      { route: 'clients', icon: Users, roles: ['firm_admin', 'reviewer', 'case_handler'] },
      { route: 'cases', icon: FolderKanban, roles: ['firm_admin', 'reviewer', 'case_handler'] },
      { route: 'documents', icon: FileText, roles: ['firm_admin', 'reviewer', 'case_handler'] },
      { route: 'intelligence', icon: FileSearch, roles: ['firm_admin', 'reviewer', 'case_handler'] },
    ],
  },
  {
    titleFr: 'Conformité & Validation',
    titleEn: 'Compliance & Validation',
    items: [
      { route: 'compliance', icon: Scale, roles: ['firm_admin', 'reviewer', 'case_handler'] },
      { route: 'exposure', icon: BarChart3, roles: ['firm_admin', 'reviewer', 'case_handler'] },
      { route: 'validation_queue', icon: CheckSquare, roles: ['firm_admin', 'reviewer', 'case_handler'] },
      { route: 'workflows', icon: GitBranch, roles: ['firm_admin', 'reviewer', 'case_handler'] },
      { route: 'tasks', icon: Calendar, roles: ['firm_admin', 'reviewer', 'case_handler'] },
      { route: 'reports', icon: Activity, roles: ['firm_admin', 'reviewer', 'case_handler'] },
    ],
  },
  {
    titleFr: 'Portail & Gouvernance',
    titleEn: 'Portal & Governance',
    items: [
      { route: 'client_portal', icon: Briefcase },
      { route: 'security_gdpr', icon: Shield },
      { route: 'subscription', icon: CreditCard, roles: ['firm_admin', 'reviewer', 'platform_admin'] },
      { route: 'platform_admin', icon: ShieldAlert, roles: ['platform_admin', 'firm_admin'] },
      { route: 'settings', icon: Settings, roles: ['firm_admin', 'reviewer', 'case_handler'] },
    ],
  },
  {
    titleFr: 'Architecture, IA & Démo',
    titleEn: 'Architecture, AI & Demo',
    items: [
      { route: 'ai_accuracy', icon: Cpu },
      { route: 'architecture', icon: Server },
      { route: 'optional_modules', icon: Layers },
      { route: 'demo_center', icon: PlayCircle },
    ],
  },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    locale,
    setLocale,
    activeOrgId,
    activeUserId,
    activeRole,
    activeRoute,
    selectedCaseId,
    sidebarCollapsed,
    setSidebarCollapsed,
    demoClockDate,
    organizations,
    staff,
    notifications,
    toasts,
    dismissToast,
    navigate,
    switchOrganization,
    switchRole,
    logout,
    markNotificationRead,
    markAllNotificationsRead,
  } = useDossiaStore();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [emailPreview, setEmailPreview] = useState<NotificationItem | null>(null);

  const activeOrg = organizations.find((o) => o.id === activeOrgId) || organizations[0];
  const activeUser = staff.find((s) => s.id === activeUserId) || staff[0];
  const orgNotifications = notifications.filter((n) => n.orgId === activeOrgId);
  const unreadCount = orgNotifications.filter((n) => !n.read).length;

  const isClientRole = activeRole === 'external_client';

  const currentBreadcrumb =
    activeRoute === 'case_detail'
      ? `${NAV_LABELS.cases[locale]} / ${selectedCaseId || ''}`
      : NAV_LABELS[activeRoute]?.[locale] || activeRoute;

  const renderSidebarLinks = (closeOnClick = false) => (
    <div className="flex-1 overflow-y-auto px-3 py-4 space-y-5">
      {NAV_SECTIONS.map((section) => {
        const visibleItems = section.items.filter((item) => {
          if (isClientRole) {
            return item.route === 'client_portal' || item.route === 'demo_center';
          }
          if (!item.roles) return true;
          return item.roles.includes(activeRole);
        });
        if (visibleItems.length === 0) return null;
        return (
          <div key={section.titleFr}>
            {!sidebarCollapsed && (
              <p className="px-2.5 mb-1.5 text-[11px] font-semibold text-slate-400 tracking-wide">
                {locale === 'fr' ? section.titleFr : section.titleEn}
              </p>
            )}
            <nav className="space-y-0.5">
              {visibleItems.map((item) => {
                const Icon = item.icon;
                const isActive =
                  activeRoute === item.route ||
                  (item.route === 'cases' && activeRoute === 'case_detail');
                return (
                  <button
                    key={item.route}
                    type="button"
                    onClick={() => {
                      navigate(item.route);
                      if (closeOnClick) setMobileMenuOpen(false);
                    }}
                    title={NAV_LABELS[item.route]?.[locale]}
                    className={`w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] font-medium transition-colors whitespace-nowrap ${
                      isActive
                        ? 'bg-[#2563EB] text-white'
                        : 'text-slate-300 hover:bg-white/10 hover:text-white'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    {!sidebarCollapsed && (
                      <span className="truncate">{NAV_LABELS[item.route]?.[locale]}</span>
                    )}
                  </button>
                );
              })}
            </nav>
          </div>
        );
      })}
    </div>
  );

  return (
    <div className="h-screen w-screen overflow-hidden flex bg-[#F6F8FB] text-[#172033]">
      {/* Fixed Collapsible Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-[#14263D] text-white border-r border-slate-800 shrink-0 transition-all duration-200 no-print ${
          sidebarCollapsed ? 'w-[68px]' : 'w-[252px]'
        }`}
      >
        <div className="h-14 px-4 flex items-center justify-between border-b border-white/10 shrink-0">
          <button
            type="button"
            onClick={() => navigate(isClientRole ? 'client_portal' : 'dashboard')}
            className="flex items-center gap-2.5 min-w-0"
          >
            <div className="w-8 h-8 rounded-lg bg-[#2563EB] flex items-center justify-center font-bold text-base shrink-0">
              D
            </div>
            {!sidebarCollapsed && (
              <span className="text-base font-bold tracking-tight whitespace-nowrap">DOSSIA</span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
            className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10 transition-colors"
            title={tr(locale, 'Réduire/étendre le menu', 'Collapse/expand sidebar')}
          >
            {sidebarCollapsed ? (
              <ChevronRight className="w-4 h-4" />
            ) : (
              <ChevronLeft className="w-4 h-4" />
            )}
          </button>
        </div>

        {renderSidebarLinks(false)}

        {/* Sidebar Footer: Active User */}
        <div className="p-3 border-t border-white/10 shrink-0">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <UserCircle className="w-7 h-7 text-slate-300 shrink-0" />
              {!sidebarCollapsed && (
                <div className="min-w-0">
                  <p className="text-xs font-semibold text-white truncate">{activeUser?.name}</p>
                  <p className="text-[11px] text-slate-400 truncate">
                    {ROLE_LABELS[activeRole][locale]}
                  </p>
                </div>
              )}
            </div>
            {!sidebarCollapsed && (
              <button
                type="button"
                onClick={logout}
                title={tr(locale, 'Déconnexion (Portail Auth)', 'Sign out (Auth Portal)')}
                className="p-1.5 rounded-md text-slate-400 hover:text-white hover:bg-white/10"
              >
                <LogOut className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="w-[270px] bg-[#14263D] text-white flex flex-col h-full shadow-2xl">
            <div className="h-14 px-4 flex items-center justify-between border-b border-white/10">
              <span className="font-bold text-base">DOSSIA</span>
              <button onClick={() => setMobileMenuOpen(false)} className="p-1.5 text-slate-300">
                <X className="w-5 h-5" />
              </button>
            </div>
            {renderSidebarLinks(true)}
            <div className="p-4 border-t border-white/10">
              <button
                onClick={logout}
                className="w-full flex items-center justify-center gap-2 py-2 bg-white/10 rounded-lg text-xs font-medium"
              >
                <LogOut className="w-4 h-4" />
                {tr(locale, 'Déconnexion / Connexion', 'Sign Out / Auth')}
              </button>
            </div>
          </div>
          <div className="flex-1 bg-black/40" onClick={() => setMobileMenuOpen(false)} />
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Fixed Top Header Bar */}
        <header className="h-14 bg-white border-b border-[#E2E8F0] px-4 lg:px-6 flex items-center justify-between gap-4 shrink-0 no-print">
          {/* Left: Mobile Menu + Breadcrumb */}
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-1.5 rounded-md text-[#64748B] hover:bg-[#F6F8FB]"
              aria-label="Menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="text-[#64748B] hidden sm:inline truncate max-w-[160px]">
                {activeOrg?.name}
              </span>
              <span className="text-[#CBD5E1] hidden sm:inline">/</span>
              <span className="font-semibold text-[#172033] truncate">{currentBreadcrumb}</span>
            </div>
          </div>

          {/* Right: Org Switcher, Role Switcher, Demo Date, Lang Switch, Notifications */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Organization Switcher */}
            {!isClientRole && (
              <div className="hidden xl:flex items-center gap-1.5 border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 bg-[#F6F8FB]">
                <Building2 className="w-3.5 h-3.5 text-[#64748B] shrink-0" />
                <select
                  aria-label={tr(locale, 'Organisation', 'Organization')}
                  value={activeOrgId}
                  onChange={(e) => switchOrganization(e.target.value)}
                  className="text-xs font-medium text-[#172033] bg-transparent focus:outline-none cursor-pointer"
                >
                  {organizations.map((org) => (
                    <option key={org.id} value={org.id}>
                      {org.name}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {/* Role Switcher */}
            <div className="hidden md:flex items-center gap-1.5 border border-[#E2E8F0] rounded-lg px-2.5 py-1.5 bg-[#F6F8FB]">
              <Sparkles className="w-3.5 h-3.5 text-[#2563EB] shrink-0" />
              <select
                aria-label={tr(locale, 'Rôle démo', 'Demo role')}
                value={activeRole}
                onChange={(e) => switchRole(e.target.value as UserRole)}
                className="text-xs font-medium text-[#172033] bg-transparent focus:outline-none cursor-pointer"
              >
                {(Object.keys(ROLE_LABELS) as UserRole[]).map((role) => (
                  <option key={role} value={role}>
                    {ROLE_LABELS[role][locale]}
                  </option>
                ))}
              </select>
            </div>

            {/* Demo Clock Indicator (clickable -> Demo Center) */}
            <button
              type="button"
              onClick={() => navigate('demo_center')}
              title={tr(
                locale,
                'Date de référence de démonstration (Europe/Paris) — Cliquer pour configurer',
                'Demo reference clock (Europe/Paris) — Click to configure'
              )}
              className="hidden sm:flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-mono tabular-nums text-[#64748B] hover:text-[#172033] border border-[#E2E8F0] rounded-lg bg-white hover:bg-[#F6F8FB] transition-colors whitespace-nowrap"
            >
              <Calendar className="w-3.5 h-3.5 text-[#0D9488]" />
              <span>{formatDateFR(demoClockDate)}</span>
            </button>

            {/* FR / EN Language Switch */}
            <button
              type="button"
              onClick={() => setLocale(locale === 'fr' ? 'en' : 'fr')}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#172033] border border-[#E2E8F0] rounded-lg hover:bg-[#F6F8FB] transition-colors whitespace-nowrap"
              title={tr(locale, 'Changer de langue (FR/EN)', 'Switch language (FR/EN)')}
            >
              <Globe className="w-3.5 h-3.5 text-[#2563EB]" />
              <span>{locale.toUpperCase()}</span>
            </button>

            {/* Notification Bell */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen(!notifOpen)}
                className="relative p-2 rounded-lg border border-[#E2E8F0] text-[#64748B] hover:text-[#172033] hover:bg-[#F6F8FB] transition-colors"
                aria-label={tr(locale, 'Notifications', 'Notifications')}
              >
                <Bell className="w-4 h-4" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-4 px-1 rounded-full bg-[#DC2626] text-white text-[10px] font-bold flex items-center justify-center font-mono">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-[360px] max-w-[92vw] bg-white border border-[#E2E8F0] rounded-xl shadow-xl z-40 overflow-hidden">
                  <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
                    <span className="text-xs font-bold text-[#172033]">
                      {tr(locale, 'Centre de notifications', 'Notification Center')} ({unreadCount})
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-medium text-[#2563EB] hover:underline"
                    >
                      {tr(locale, 'Tout marquer lu', 'Mark all read')}
                    </button>
                  </div>
                  <div className="max-h-[360px] overflow-y-auto divide-y divide-[#E2E8F0]">
                    {orgNotifications.length === 0 ? (
                      <p className="p-4 text-xs text-[#64748B] text-center">
                        {tr(locale, 'Aucune notification.', 'No notifications.')}
                      </p>
                    ) : (
                      orgNotifications.slice(0, 10).map((n) => (
                        <div
                          key={n.id}
                          className={`p-3.5 text-xs transition-colors ${
                            n.read ? 'bg-white' : 'bg-[#F6F8FB]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className="font-semibold text-[#172033]">{n.title}</p>
                            <span className="font-mono text-[10px] text-[#64748B] shrink-0">
                              {formatDateFR(n.createdAt)}
                            </span>
                          </div>
                          <p className="mt-1 text-[#64748B] leading-relaxed">{n.message}</p>
                          <div className="mt-2 flex items-center gap-3">
                            {n.targetRoute && (
                              <button
                                type="button"
                                onClick={() => {
                                  markNotificationRead(n.id);
                                  setNotifOpen(false);
                                  navigate(n.targetRoute!, n.targetId);
                                }}
                                className="text-[#2563EB] font-semibold hover:underline"
                              >
                                {tr(locale, 'Ouvrir l’élément', 'Open record')}
                              </button>
                            )}
                            {n.emailPreviewSubject && (
                              <button
                                type="button"
                                onClick={() => {
                                  markNotificationRead(n.id);
                                  setEmailPreview(n);
                                  setNotifOpen(false);
                                }}
                                className="inline-flex items-center gap-1 text-[#0D9488] font-semibold hover:underline"
                              >
                                <Mail className="w-3 h-3" />
                                {tr(locale, 'Aperçu e-mail', 'Email preview')}
                              </button>
                            )}
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Independently Scrollable Main Viewport */}
        <main className="flex-1 overflow-y-auto p-4 lg:p-6">
          <div className="max-w-[1440px] mx-auto">{children}</div>
        </main>
      </div>

      {/* Simulated Email Preview Modal */}
      {emailPreview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14263D]/45 p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-lg w-full p-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <div className="flex items-center gap-2">
                <Mail className="w-4 h-4 text-[#2563EB]" />
                <h3 className="text-sm font-bold text-[#172033]">
                  {tr(locale, 'Aperçu e-mail simulé (aucun envoi réel)', 'Simulated Email Preview (No Real Dispatch)')}
                </h3>
              </div>
              <button onClick={() => setEmailPreview(null)} className="text-[#64748B] hover:text-[#172033]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="mt-4 space-y-2 text-xs">
              <p>
                <span className="font-semibold text-[#64748B]">De : </span>
                notifications@dossia-demo.local
              </p>
              <p>
                <span className="font-semibold text-[#64748B]">À : </span>
                <span className="font-mono">{emailPreview.recipientEmail || 'destinataire@demo.fr'}</span>
              </p>
              <p>
                <span className="font-semibold text-[#64748B]">Objet : </span>
                <span className="font-semibold text-[#172033]">{emailPreview.emailPreviewSubject}</span>
              </p>
              <pre className="mt-3 p-4 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg whitespace-pre-wrap font-sans text-xs text-[#172033] leading-relaxed">
                {emailPreview.emailPreviewBody}
              </pre>
            </div>
            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setEmailPreview(null)}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#14263D] rounded-lg"
              >
                {tr(locale, 'Fermer', 'Close')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast Notifications Stack */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2 max-w-sm w-full pointer-events-none no-print">
        {toasts.map((t) => {
          const borderTone =
            t.tone === 'success'
              ? 'border-[#16A34A]'
              : t.tone === 'error'
              ? 'border-[#DC2626]'
              : t.tone === 'warning'
              ? 'border-[#D97706]'
              : 'border-[#2563EB]';
          return (
            <div
              key={t.id}
              className={`pointer-events-auto bg-white border ${borderTone} rounded-lg p-3.5 shadow-lg flex items-start justify-between gap-3`}
            >
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#172033]">{t.title}</p>
                {t.description && (
                  <p className="text-xs text-[#64748B] mt-0.5 leading-snug">{t.description}</p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                className="text-[#64748B] hover:text-[#172033] shrink-0"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
