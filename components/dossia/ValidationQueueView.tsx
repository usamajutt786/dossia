'use client';

import React, { useState } from 'react';
import {
  CheckCircle2,
  FileCheck2,
  Lock,
  ShieldAlert,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import { CASE_STATUS_LABELS, formatCurrency, formatDateFR, tr } from '@/lib/dossia/i18n';
import { evaluateApprovalGate } from '@/lib/dossia/validationEngine';

export function ValidationQueueView() {
  const {
    locale,
    activeOrgId,
    activeRole,
    cases,
    clients,
    staff,
    findings,
    navigate,
    signOffCaseReviewer,
    updateCaseStatus,
    reassignCase,
  } = useDossiaStore();

  const [filter, setFilter] = useState<'pending' | 'approved' | 'all'>('pending');
  const orgStaff = staff.filter(
    (s) => s.orgId === activeOrgId && s.role !== 'external_client' && s.role !== 'platform_admin'
  );
  const orgCases = cases
    .filter((c) => c.orgId === activeOrgId && !c.archived)
    .filter((c) => {
      if (filter === 'pending')
        return c.status === 'under_review' || c.status === 'action_required' || c.status === 'awaiting_evidence';
      if (filter === 'approved') return c.status === 'approved' || c.status === 'closed';
      return true;
    });

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            {tr(locale, 'File de validation humaine & Approbations', 'Human Validation & Approval Queue')}
          </h1>
          <p className="text-sm text-[#64748B]">
            {tr(
              locale,
              'Gouvernance stricte : l’IA ne peut jamais approuver un dossier. Toute approbation exige checklist complète, traitement des anomalies bloquantes et visa réviseur.',
              'Strict governance: AI can never independently approve a case. Approval requires complete mandatory evidence, resolved/excepted blocking findings, and reviewer sign-off.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-[#E2E8F0] rounded-lg shrink-0">
          {(
            [
              ['pending', tr(locale, 'À réviser', 'Pending Review')],
              ['approved', tr(locale, 'Approuvés / Clôturés', 'Approved / Closed')],
              ['all', tr(locale, 'Tous', 'All')],
            ] as const
          ).map(([k, lbl]) => (
            <button
              key={k}
              type="button"
              onClick={() => setFilter(k)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                filter === k ? 'bg-[#14263D] text-white' : 'text-[#64748B]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* Mandatory AI Non-Approval Policy Notice */}
      <div className="flex items-start gap-3 p-4 bg-white border border-[#2563EB]/35 rounded-xl text-xs">
        <ShieldAlert className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
        <p className="text-[#172033]">
          <strong>{tr(locale, 'Principe de contrôle humain : ', 'Human-in-the-loop rule: ')}</strong>
          {tr(
            locale,
            'Aucune décision finale d’approbation ou d’exception n’est automatisée. Seuls les rôles Responsable / Réviseur et Administrateur du cabinet peuvent apposer un visa ou accorder une exception justifiée.',
            'No final approval or exception decision is automated. Only Supervising Managers / Reviewers and Firm Administrators can sign off or approve justified exceptions.'
          )}
        </p>
      </div>

      <div className="space-y-4">
        {orgCases.map((c) => {
          const client = clients.find((cl) => cl.id === c.clientId);
          const caseFindings = findings.filter((f) => f.caseId === c.id);
          const gate = evaluateApprovalGate(c, caseFindings);
          const openExposure = caseFindings
            .filter((f) => f.status !== 'resolved' && f.status !== 'exception_approved')
            .reduce((s, f) => s + (f.financialAmount || 0), 0);

          return (
            <div
              key={c.id}
              className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => navigate('case_detail', c.id)}
                      className="font-mono font-bold text-[#2563EB] hover:underline"
                    >
                      {c.id}
                    </button>
                    <span className="text-[#CBD5E1]">·</span>
                    <span className="font-semibold text-[#172033]">
                      {CASE_STATUS_LABELS[c.status][locale]}
                    </span>
                    <span className="text-[#CBD5E1]">·</span>
                    <span className="text-[#64748B]">
                      {tr(locale, 'Échéance ', 'Due ')}
                      <span className="font-mono">{formatDateFR(c.deadline)}</span>
                    </span>
                  </div>
                  <h2 className="text-base font-bold text-[#172033] mt-1">{c.title}</h2>
                  <p className="text-xs text-[#64748B]">
                    {client?.name} · {tr(locale, 'Écarts suivis : ', 'Tracked discrepancies: ')}
                    <span className="font-mono font-semibold text-[#172033]">
                      {formatCurrency(openExposure, locale)}
                    </span>
                  </p>
                </div>

                <div className="flex items-center gap-2">
                  {gate.canApprove ? (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16A34A]">
                      <ShieldCheck className="w-4 h-4" />
                      {tr(locale, 'Éligible approbation', 'Eligible for Approval')}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626]">
                      <Lock className="w-4 h-4" />
                      {gate.blockers.length} {tr(locale, 'blocage(s)', 'blocker(s)')}
                    </span>
                  )}
                </div>
              </div>

              {gate.blockers.length > 0 && (
                <div className="p-3 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg text-xs space-y-1">
                  {gate.blockers.map((b, i) => (
                    <p key={i} className="text-[#DC2626]">
                      • {locale === 'fr' ? b.fr : b.en}
                    </p>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E8F0] text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <UserCheck className="w-3.5 h-3.5 text-[#64748B]" />
                  <span className="text-[#64748B]">{tr(locale, 'Réviseur :', 'Reviewer:')}</span>
                  <select
                    value={c.assignedReviewerId}
                    onChange={(e) => reassignCase(c.id, c.assignedHandlerId, e.target.value)}
                    className="px-2 py-1 border border-[#E2E8F0] rounded bg-[#F6F8FB]"
                  >
                    {orgStaff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigate('case_detail', c.id)}
                    className="px-3 py-1.5 font-semibold text-[#2563EB] border border-[#2563EB]/30 rounded-lg hover:bg-[#2563EB]/5"
                  >
                    {tr(locale, 'Examiner le dossier', 'Inspect Case')}
                  </button>
                  {!c.reviewerSignedOff && (
                    <button
                      type="button"
                      onClick={() =>
                        signOffCaseReviewer(c.id, 'Visa réviseur apposé depuis la file de validation.')
                      }
                      className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-white bg-[#14263D] hover:bg-[#1E3A5F] rounded-lg"
                    >
                      <FileCheck2 className="w-3.5 h-3.5" />
                      {tr(locale, 'Visa réviseur', 'Sign Off')}
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={!gate.canApprove || (activeRole !== 'reviewer' && activeRole !== 'firm_admin')}
                    onClick={() => updateCaseStatus(c.id, 'approved', 'Approuvé depuis la file de révision.')}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 font-semibold rounded-lg ${
                      gate.canApprove && (activeRole === 'reviewer' || activeRole === 'firm_admin')
                        ? 'bg-[#16A34A] hover:bg-[#15803D] text-white'
                        : 'bg-[#E2E8F0] text-[#64748B] cursor-not-allowed'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    {tr(locale, 'Approuver', 'Approve')}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
