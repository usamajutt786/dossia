'use client';

import React, { useMemo } from 'react';
import {
  AlertCircle,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  FileWarning,
  FolderOpen,
  Play,
  Scale,
  TrendingUp,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDossiaStore } from '@/lib/dossia/store';
import {
  CASE_STATUS_LABELS,
  formatCurrency,
  formatDateFR,
  SEVERITY_LABELS,
  tr,
} from '@/lib/dossia/i18n';
import { SemanticStatus, severityTone } from './SharedUI';
import { CaseStatus } from '@/lib/dossia/types';

export function DashboardView() {
  const {
    locale,
    activeOrgId,
    demoClockDate,
    organizations,
    cases,
    clients,
    documents,
    findings,
    evidenceRequests,
    staff,
    auditTrail,
    navigate,
    loadDemoVatScenario,
  } = useDossiaStore();

  const org = organizations.find((o) => o.id === activeOrgId);
  const orgCases = useMemo(
    () => cases.filter((c) => c.orgId === activeOrgId && !c.archived),
    [cases, activeOrgId]
  );
  const orgDocs = useMemo(
    () => documents.filter((d) => d.orgId === activeOrgId),
    [documents, activeOrgId]
  );
  const orgFindings = useMemo(
    () => findings.filter((f) => f.orgId === activeOrgId),
    [findings, activeOrgId]
  );
  const orgReqs = useMemo(
    () => evidenceRequests.filter((r) => r.orgId === activeOrgId),
    [evidenceRequests, activeOrgId]
  );
  const orgStaff = useMemo(
    () => staff.filter((s) => s.orgId === activeOrgId && s.role !== 'external_client' && s.role !== 'platform_admin'),
    [staff, activeOrgId]
  );
  const orgAudits = useMemo(
    () => auditTrail.filter((a) => a.orgId === activeOrgId).slice(0, 8),
    [auditTrail, activeOrgId]
  );

  // Calculated KPIs
  const openFindings = orgFindings.filter(
    (f) => f.status !== 'resolved' && f.status !== 'exception_approved'
  );
  const criticalFindings = openFindings.filter(
    (f) => f.severity === 'critical' || f.severity === 'high'
  );
  const pendingEvidence = orgReqs.filter((r) => r.status === 'pending');
  const pendingApprovals = orgCases.filter(
    (c) => c.status === 'under_review' || c.status === 'action_required'
  );
  const unresolvedExposure = openFindings.reduce(
    (acc, f) => acc + (f.financialAmount || 0),
    0
  );
  const activeDocsCount = orgDocs.filter(
    (d) => d.status !== 'duplicate' && d.status !== 'superseded'
  ).length;

  // Case pipeline data for Recharts
  const pipelineOrder: CaseStatus[] = [
    'draft',
    'awaiting_evidence',
    'under_review',
    'action_required',
    'approved',
    'closed',
  ];
  const pipelineData = pipelineOrder.map((st) => ({
    status: st,
    name: CASE_STATUS_LABELS[st][locale],
    count: orgCases.filter((c) => c.status === st).length,
  }));

  // Exposure breakdown by category
  const exposureByCat = [
    {
      name: tr(locale, 'Écarts TVA', 'VAT Discrepancies'),
      value: openFindings
        .filter((f) => f.category === 'vat_calculation')
        .reduce((s, f) => s + (f.financialAmount || 0), 0),
      color: '#2563EB',
    },
    {
      name: tr(locale, 'Rapprochement paiements', 'Payment Reconciliation'),
      value: openFindings
        .filter((f) => f.category === 'payment_reconciliation')
        .reduce((s, f) => s + (f.financialAmount || 0), 0),
      color: '#0D9488',
    },
    {
      name: tr(locale, 'Arithmétique', 'Arithmetic'),
      value: openFindings
        .filter((f) => f.category === 'financial_arithmetic')
        .reduce((s, f) => s + (f.financialAmount || 0), 0),
      color: '#D97706',
    },
  ].filter((x) => x.value > 0);

  // Team workload data
  const workloadData = orgStaff.map((member) => ({
    name: member.name.split(' ')[0],
    fullName: member.name,
    cases: orgCases.filter(
      (c) =>
        (c.assignedHandlerId === member.id || c.assignedReviewerId === member.id) &&
        c.status !== 'closed'
    ).length,
  }));

  // Upcoming deadlines sorted
  const upcomingDeadlines = [...orgCases]
    .filter((c) => c.status !== 'closed')
    .sort((a, b) => a.deadline.localeCompare(b.deadline))
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header & Primary Demo CTA */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#172033] tracking-tight">
            {tr(locale, 'Tableau de bord de pilotage', 'Executive Operations Dashboard')}
          </h1>
          <p className="text-sm text-[#64748B] mt-0.5">
            {org?.name} · {org?.sector} ·{' '}
            {tr(locale, 'Date de référence : ', 'Reference date: ')}
            <span className="font-mono tabular-nums text-[#172033]">
              {formatDateFR(demoClockDate)}
            </span>
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={loadDemoVatScenario}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            {tr(
              locale,
              'Charger le dossier de démonstration',
              'Load Demo VAT Case (DEMO-VAT-001)'
            )}
          </button>
          <button
            type="button"
            onClick={() => navigate('cases')}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#172033] bg-white border border-[#E2E8F0] hover:bg-[#F6F8FB] rounded-lg transition-colors whitespace-nowrap"
          >
            <FolderOpen className="w-3.5 h-3.5 text-[#64748B]" />
            {tr(locale, 'Tous les dossiers', 'All Cases')}
          </button>
        </div>
      </div>

      {/* Clickable KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <button
          type="button"
          onClick={() => navigate('cases')}
          className="text-left bg-white border border-[#E2E8F0] hover:border-[#2563EB] rounded-xl p-5 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              {tr(locale, 'Dossiers actifs', 'Active Cases')}
            </span>
            <FolderOpen className="w-4 h-4 text-[#2563EB]" />
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono tabular-nums text-[#172033]">
            {orgCases.filter((c) => c.status !== 'closed').length}
            <span className="text-xs font-sans font-normal text-[#64748B] ml-2">
              / {orgCases.length} {tr(locale, 'au total', 'total')}
            </span>
          </p>
          <p className="mt-1.5 text-xs text-[#64748B]">
            {pendingApprovals.length}{' '}
            {tr(locale, 'en attente de révision / action', 'awaiting review / action')}
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('compliance')}
          className="text-left bg-white border border-[#E2E8F0] hover:border-[#DC2626] rounded-xl p-5 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              {tr(locale, 'Anomalies ouvertes', 'Open Compliance Findings')}
            </span>
            <Scale className="w-4 h-4 text-[#DC2626]" />
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono tabular-nums text-[#172033]">
            {openFindings.length}
          </p>
          <p className="mt-1.5 text-xs text-[#DC2626] font-medium">
            {criticalFindings.length}{' '}
            {tr(locale, 'critiques ou élevées', 'critical or high severity')}
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('exposure')}
          className="text-left bg-white border border-[#E2E8F0] hover:border-[#0D9488] rounded-xl p-5 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              {tr(locale, 'Écarts financiers suivis', 'Tracked Discrepancies')}
            </span>
            <TrendingUp className="w-4 h-4 text-[#0D9488]" />
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono tabular-nums text-[#172033]">
            {formatCurrency(unresolvedExposure, locale)}
          </p>
          <p className="mt-1.5 text-xs text-[#64748B]">
            {tr(
              locale,
              'Non confirmé comme perte · doublons exclus',
              'Unconfirmed as loss · duplicates excluded'
            )}
          </p>
        </button>

        <button
          type="button"
          onClick={() => navigate('documents')}
          className="text-left bg-white border border-[#E2E8F0] hover:border-[#D97706] rounded-xl p-5 transition-colors"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-[#64748B]">
              {tr(locale, 'Pièces en attente & Inventaire', 'Outstanding Evidence & Docs')}
            </span>
            <FileWarning className="w-4 h-4 text-[#D97706]" />
          </div>
          <p className="mt-2.5 text-2xl font-bold font-mono tabular-nums text-[#172033]">
            {pendingEvidence.length}
            <span className="text-xs font-sans font-normal text-[#64748B] ml-2">
              {tr(locale, 'demandes', 'requests')}
            </span>
          </p>
          <p className="mt-1.5 text-xs text-[#64748B]">
            {activeDocsCount} {tr(locale, 'documents actifs analysés', 'active documents analyzed')}
          </p>
        </button>
      </div>

      {/* Charts Row: Case Pipeline + Financial Discrepancy Breakdown + Team Workload */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#172033]">
                {tr(locale, 'Pipeline des dossiers par statut', 'Case Pipeline by Status')}
              </h2>
              <p className="text-xs text-[#64748B]">
                {tr(locale, 'Répartition temps réel du cabinet', 'Real-time firm distribution')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('cases')}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              {tr(locale, 'Kanban', 'Kanban')}
            </button>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={pipelineData} margin={{ top: 6, right: 8, left: -18, bottom: 24 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="name"
                  tick={{ fontSize: 10, fill: '#64748B' }}
                  angle={-18}
                  textAnchor="end"
                  interval={0}
                />
                <YAxis allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <Tooltip
                  contentStyle={{
                    borderRadius: 8,
                    border: '1px solid #E2E8F0',
                    fontSize: 12,
                  }}
                />
                <Bar dataKey="count" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={36} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-3 bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col">
          <div className="flex items-center justify-between mb-3">
            <div>
              <h2 className="text-sm font-bold text-[#172033]">
                {tr(locale, 'Écarts par nature', 'Discrepancies by Type')}
              </h2>
              <p className="text-xs text-[#64748B]">EUR</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('exposure')}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              {tr(locale, 'Détail', 'Details')}
            </button>
          </div>
          {exposureByCat.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center text-center py-8">
              <CheckCircle2 className="w-8 h-8 text-[#16A34A] mb-2" />
              <p className="text-xs text-[#64748B]">
                {tr(locale, 'Aucun écart financier ouvert.', 'No open financial discrepancies.')}
              </p>
            </div>
          ) : (
            <>
              <div className="h-[150px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={exposureByCat}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={42}
                      outerRadius={66}
                      paddingAngle={3}
                    >
                      {exposureByCat.map((entry, idx) => (
                        <Cell key={idx} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value) => formatCurrency(Number(value), locale)}
                      contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="mt-2 space-y-1.5 text-xs">
                {exposureByCat.map((c) => (
                  <div key={c.name} className="flex items-center justify-between">
                    <span className="text-[#64748B] truncate">{c.name}</span>
                    <span className="font-mono tabular-nums font-semibold text-[#172033]">
                      {formatCurrency(c.value, locale)}
                    </span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-sm font-bold text-[#172033]">
                {tr(locale, 'Charge par collaborateur', 'Team Workload')}
              </h2>
              <p className="text-xs text-[#64748B]">
                {tr(locale, 'Dossiers ouverts assignés', 'Assigned open cases')}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('tasks')}
              className="text-xs font-semibold text-[#2563EB] hover:underline"
            >
              {tr(locale, 'Tâches', 'Tasks')}
            </button>
          </div>
          <div className="h-[220px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={workloadData}
                layout="vertical"
                margin={{ top: 4, right: 16, left: 10, bottom: 4 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" horizontal={false} />
                <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748B' }} />
                <YAxis
                  type="category"
                  dataKey="name"
                  tick={{ fontSize: 11, fill: '#172033' }}
                  width={70}
                />
                <Tooltip
                  contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                />
                <Bar dataKey="cases" fill="#0D9488" radius={[0, 4, 4, 0]} maxBarSize={22} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Bottom Operational Tables: Critical Findings + Upcoming Deadlines & Recent Audit */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Critical & High Findings */}
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#E2E8F0] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-[#DC2626]" />
              <h2 className="text-sm font-bold text-[#172033]">
                {tr(locale, 'Anomalies prioritaires à traiter', 'Priority Findings Requiring Review')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => navigate('compliance')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
            >
              {tr(locale, 'Tout voir', 'View all')}
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                  <th className="py-2.5 px-4 font-semibold">ID</th>
                  <th className="py-2.5 px-3 font-semibold">{tr(locale, 'Dossier', 'Case')}</th>
                  <th className="py-2.5 px-3 font-semibold">{tr(locale, 'Anomalie', 'Finding')}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{tr(locale, 'Écart', 'Amount')}</th>
                  <th className="py-2.5 px-4 font-semibold">{tr(locale, 'Gravité', 'Severity')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {criticalFindings.slice(0, 7).map((f) => (
                  <tr
                    key={f.id}
                    onClick={() => navigate('case_detail', f.caseId)}
                    className="hover:bg-[#F6F8FB] cursor-pointer transition-colors"
                  >
                    <td className="py-2.5 px-4 font-mono font-semibold text-[#14263D] whitespace-nowrap">
                      {f.id}
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[#2563EB] whitespace-nowrap">
                      {f.caseId}
                    </td>
                    <td className="py-2.5 px-3 text-[#172033] max-w-[280px] truncate">
                      {locale === 'fr' ? f.titleFr : f.titleEn}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-semibold text-[#172033] whitespace-nowrap">
                      {f.financialAmount ? formatCurrency(f.financialAmount, locale) : '—'}
                    </td>
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <SemanticStatus
                        tone={severityTone(f.severity)}
                        label={SEVERITY_LABELS[f.severity][locale]}
                      />
                    </td>
                  </tr>
                ))}
                {criticalFindings.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-[#64748B]">
                      {tr(locale, 'Aucune anomalie critique ouverte.', 'No open critical findings.')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Upcoming Deadlines + Recent Activity */}
        <div className="lg:col-span-5 space-y-5">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <CalendarClock className="w-4 h-4 text-[#D97706]" />
                <h2 className="text-sm font-bold text-[#172033]">
                  {tr(locale, 'Prochaines échéances', 'Upcoming Deadlines')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('validation_queue')}
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                {tr(locale, 'File de révision', 'Review Queue')}
              </button>
            </div>
            <div className="divide-y divide-[#E2E8F0]">
              {upcomingDeadlines.map((c) => {
                const client = clients.find((cl) => cl.id === c.clientId);
                const overdue = c.deadline < demoClockDate;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => navigate('case_detail', c.id)}
                    className="w-full py-2.5 flex items-center justify-between gap-3 text-left hover:bg-[#F6F8FB] px-2 -mx-2 rounded transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#172033] truncate">{c.title}</p>
                      <p className="text-[11px] text-[#64748B] truncate">
                        {c.id} · {client?.name}
                      </p>
                    </div>
                    <span
                      className={`font-mono tabular-nums text-xs font-semibold shrink-0 ${
                        overdue ? 'text-[#DC2626]' : 'text-[#172033]'
                      }`}
                    >
                      {formatDateFR(c.deadline)}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#64748B]" />
                <h2 className="text-sm font-bold text-[#172033]">
                  {tr(locale, 'Activité récente (Piste d’audit)', 'Recent Activity (Audit Trail)')}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => navigate('reports')}
                className="text-xs font-semibold text-[#2563EB] hover:underline"
              >
                {tr(locale, 'Journal complet', 'Full Log')}
              </button>
            </div>
            <div className="space-y-2.5">
              {orgAudits.slice(0, 5).map((a) => (
                <div key={a.id} className="text-xs flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[#172033] font-medium truncate">{a.action}</p>
                    <p className="text-[11px] text-[#64748B]">
                      {a.userName} · <span className="font-mono">{a.entityId}</span>
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-[11px] text-[#64748B] shrink-0">
                    {formatDateFR(a.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
