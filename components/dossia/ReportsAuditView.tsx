'use client';

import React, { useMemo, useState } from 'react';
import {
  Download,
  FileSpreadsheet,
  FileText,
  Lock,
  Printer,
  Search,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import {
  CASE_STATUS_LABELS,
  FINDING_STATUS_LABELS,
  formatCurrency,
  formatDateFR,
  formatDateTimeFR,
  ROLE_LABELS,
  SEVERITY_LABELS,
  tr,
} from '@/lib/dossia/i18n';
import { downloadCsv, downloadJson } from '@/lib/dossia/exportUtils';
import { AuditEntry } from '@/lib/dossia/types';

export function ReportsAuditView() {
  const {
    locale,
    activeOrgId,
    demoClockDate,
    organizations,
    cases,
    clients,
    findings,
    evidenceRequests,
    staff,
    auditTrail,
  } = useDossiaStore();

  const [tab, setTab] = useState<'reports' | 'audit'>('reports');
  const [auditSearch, setAuditSearch] = useState('');
  const [entityFilter, setEntityFilter] = useState<string>('all');
  const [selectedAudit, setSelectedAudit] = useState<AuditEntry | null>(null);

  const org = organizations.find((o) => o.id === activeOrgId);
  const orgCases = cases.filter((c) => c.orgId === activeOrgId);
  const orgFindings = findings.filter((f) => f.orgId === activeOrgId);
  const orgReqs = evidenceRequests.filter((r) => r.orgId === activeOrgId);
  const orgStaff = staff.filter(
    (s) => s.orgId === activeOrgId && s.role !== 'external_client' && s.role !== 'platform_admin'
  );

  const orgAudits = useMemo(() => {
    return auditTrail
      .filter((a) => a.orgId === activeOrgId)
      .filter((a) => entityFilter === 'all' || a.entityType === entityFilter)
      .filter((a) => {
        if (!auditSearch.trim()) return true;
        const q = auditSearch.toLowerCase();
        return (
          a.action.toLowerCase().includes(q) ||
          a.userName.toLowerCase().includes(q) ||
          a.entityId.toLowerCase().includes(q)
        );
      });
  }, [auditTrail, activeOrgId, entityFilter, auditSearch]);

  const reportCards = [
    {
      id: 'cases',
      titleFr: 'Rapport de portefeuille des dossiers',
      titleEn: 'Case Portfolio Summary Report',
      descFr: `${orgCases.length} dossiers avec statuts, échéances, responsables et progression checklist.`,
      descEn: `${orgCases.length} cases with statuses, deadlines, owners, and checklist progress.`,
      exportCsv: () =>
        downloadCsv(
          `DOSSIA_Dossiers_${demoClockDate}.csv`,
          ['ID', 'Intitulé', 'Client', 'Statut', 'Échéance', 'Visa Réviseur'],
          orgCases.map((c) => [
            c.id,
            c.title,
            clients.find((cl) => cl.id === c.clientId)?.name || c.clientId,
            CASE_STATUS_LABELS[c.status][locale],
            formatDateFR(c.deadline),
            c.reviewerSignedOff ? 'Oui' : 'Non',
          ])
        ),
      exportJson: () => downloadJson(`DOSSIA_Dossiers_${demoClockDate}.json`, orgCases),
    },
    {
      id: 'findings',
      titleFr: 'Registre des anomalies de conformité',
      titleEn: 'Compliance Findings Report',
      descFr: `${orgFindings.length} anomalies déterministes avec règles, versions, écarts et décisions.`,
      descEn: `${orgFindings.length} deterministic findings with rules, versions, discrepancies, and decisions.`,
      exportCsv: () =>
        downloadCsv(
          `DOSSIA_Anomalies_${demoClockDate}.csv`,
          ['ID', 'Dossier', 'Règle', 'Source', 'Gravité', 'Écart EUR', 'Statut'],
          orgFindings.map((f) => [
            f.id,
            f.caseId,
            `${f.ruleId} ${f.ruleVersion}`,
            f.sourceReference,
            SEVERITY_LABELS[f.severity][locale],
            f.financialAmount ?? 0,
            FINDING_STATUS_LABELS[f.status][locale],
          ])
        ),
      exportJson: () => downloadJson(`DOSSIA_Anomalies_${demoClockDate}.json`, orgFindings),
    },
    {
      id: 'financial',
      titleFr: 'Rapport d’exposition financière suivie',
      titleEn: 'Financial Exposure & Discrepancy Report',
      descFr: 'Synthèse des écarts TVA et rapprochements bancaires (hors doublons et hors pertes confirmées).',
      descEn: 'VAT and payment reconciliation discrepancy breakdown (excluding duplicates).',
      exportCsv: () =>
        downloadCsv(
          `DOSSIA_Exposition_${demoClockDate}.csv`,
          ['Anomalie', 'Dossier', 'Catégorie', 'Écart EUR', 'Observé', 'Attendu'],
          orgFindings
            .filter((f) => (f.financialAmount ?? 0) > 0)
            .map((f) => [
              f.id,
              f.caseId,
              f.category,
              f.financialAmount ?? 0,
              f.observedValue,
              f.expectedValue,
            ])
        ),
      exportJson: () =>
        downloadJson(
          `DOSSIA_Exposition_${demoClockDate}.json`,
          orgFindings.filter((f) => (f.financialAmount ?? 0) > 0)
        ),
    },
    {
      id: 'evidence',
      titleFr: 'Pièces en attente & Checklists',
      titleEn: 'Outstanding Evidence & Checklist Report',
      descFr: `${orgReqs.filter((r) => r.status === 'pending').length} demandes de pièces en attente de dépôt client.`,
      descEn: `${orgReqs.filter((r) => r.status === 'pending').length} pending client document requests.`,
      exportCsv: () =>
        downloadCsv(
          `DOSSIA_Pieces_Attente_${demoClockDate}.csv`,
          ['ID', 'Dossier', 'Pièce', 'Statut', 'Échéance', 'Relances'],
          orgReqs.map((r) => [
            r.id,
            r.caseId,
            r.title,
            r.status,
            formatDateFR(r.dueDate),
            r.reminderCount,
          ])
        ),
      exportJson: () => downloadJson(`DOSSIA_Pieces_Attente_${demoClockDate}.json`, orgReqs),
    },
    {
      id: 'team',
      titleFr: 'Performance équipe & Historique d’approbation',
      titleEn: 'Team Performance & Approval History',
      descFr: `${orgStaff.length} collaborateurs suivis avec volume de dossiers assignés et validations.`,
      descEn: `${orgStaff.length} team members tracked with assigned case volume and sign-offs.`,
      exportCsv: () =>
        downloadCsv(
          `DOSSIA_Equipe_${demoClockDate}.csv`,
          ['Collaborateur', 'Rôle', 'Dossiers assignés', 'Dossiers approuvés/clôturés'],
          orgStaff.map((s) => [
            s.name,
            ROLE_LABELS[s.role][locale],
            orgCases.filter((c) => c.assignedHandlerId === s.id || c.assignedReviewerId === s.id).length,
            orgCases.filter(
              (c) =>
                (c.assignedHandlerId === s.id || c.assignedReviewerId === s.id) &&
                (c.status === 'approved' || c.status === 'closed')
            ).length,
          ])
        ),
      exportJson: () => downloadJson(`DOSSIA_Equipe_${demoClockDate}.json`, orgStaff),
    },
    {
      id: 'audit',
      titleFr: 'Export complet de la piste d’audit simulée',
      titleEn: 'Full Simulated Audit Trail Export',
      descFr: `${orgAudits.length} événements horodatés (utilisateur, rôle, avant/après, motifs, versions).`,
      descEn: `${orgAudits.length} timestamped events (user, role, before/after values, reasons, versions).`,
      exportCsv: () =>
        downloadCsv(
          `DOSSIA_Audit_${demoClockDate}.csv`,
          ['ID', 'Horodatage', 'Utilisateur', 'Rôle', 'Action', 'Entité', 'Avant', 'Après', 'Motif'],
          orgAudits.map((a) => [
            a.id,
            a.timestamp,
            a.userName,
            a.userRole,
            a.action,
            `${a.entityType}:${a.entityId}`,
            a.previousValue || '',
            a.newValue || '',
            a.reason || '',
          ])
        ),
      exportJson: () => downloadJson(`DOSSIA_Audit_${demoClockDate}.json`, orgAudits),
    },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 no-print">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            {tr(locale, 'Rapports, Exports & Piste d’audit', 'Reporting & Audit Trail')}
          </h1>
          <p className="text-sm text-[#64748B]">
            {tr(
              locale,
              'Exports CSV, JSON et PDF imprimable générés depuis les données partagées. Journal d’audit non modifiable par les utilisateurs.',
              'Live CSV, JSON, and printable PDF exports from shared state. Read-only simulated audit trail.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => window.print()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#14263D] hover:bg-[#1E3A5F] rounded-lg"
          >
            <Printer className="w-3.5 h-3.5" />
            {tr(locale, 'Imprimer / PDF', 'Print / PDF')}
          </button>
          <div className="flex items-center gap-1 p-1 bg-white border border-[#E2E8F0] rounded-lg">
            <button
              type="button"
              onClick={() => setTab('reports')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                tab === 'reports' ? 'bg-[#2563EB] text-white' : 'text-[#64748B]'
              }`}
            >
              {tr(locale, 'Rapports & Exports', 'Reports & Exports')}
            </button>
            <button
              type="button"
              onClick={() => setTab('audit')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md ${
                tab === 'audit' ? 'bg-[#2563EB] text-white' : 'text-[#64748B]'
              }`}
            >
              {tr(locale, 'Piste d’audit', 'Audit Trail')} ({orgAudits.length})
            </button>
          </div>
        </div>
      </div>

      {/* REPORTS TAB */}
      {tab === 'reports' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 no-print">
            {reportCards.map((rc) => (
              <div
                key={rc.id}
                className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-4"
              >
                <div>
                  <FileText className="w-5 h-5 text-[#2563EB] mb-2" />
                  <h2 className="text-sm font-bold text-[#172033]">
                    {locale === 'fr' ? rc.titleFr : rc.titleEn}
                  </h2>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                    {locale === 'fr' ? rc.descFr : rc.descEn}
                  </p>
                </div>
                <div className="flex items-center gap-2 pt-3 border-t border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={rc.exportCsv}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-[#14263D] border border-[#E2E8F0] hover:border-[#0D9488] rounded-lg"
                  >
                    <FileSpreadsheet className="w-3.5 h-3.5 text-[#0D9488]" />
                    CSV
                  </button>
                  <button
                    type="button"
                    onClick={rc.exportJson}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 py-2 text-xs font-semibold text-[#14263D] border border-[#E2E8F0] hover:border-[#2563EB] rounded-lg"
                  >
                    <Download className="w-3.5 h-3.5 text-[#2563EB]" />
                    JSON
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Printable Executive Report Sheet */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
            <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-4">
              <div>
                <p className="text-xs font-semibold text-[#2563EB]">DOSSIA · SYNTHÈSE IMPRIMABLE (PDF)</p>
                <h2 className="text-lg font-bold text-[#172033] mt-0.5">{org?.name}</h2>
                <p className="text-xs text-[#64748B]">
                  {org?.sector} · SIRET {org?.siret} ·{' '}
                  {tr(locale, 'Édité au ', 'Generated on ')}
                  {formatDateFR(demoClockDate)}
                </p>
              </div>
              <p className="text-xs font-mono text-[#64748B]">
                {orgCases.length} {tr(locale, 'dossiers', 'cases')} · {orgFindings.length}{' '}
                {tr(locale, 'anomalies', 'findings')}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#E2E8F0] text-[#64748B]">
                    <th className="py-2 pr-3 font-semibold">ID</th>
                    <th className="py-2 px-3 font-semibold">{tr(locale, 'Dossier', 'Case')}</th>
                    <th className="py-2 px-3 font-semibold">{tr(locale, 'Statut', 'Status')}</th>
                    <th className="py-2 px-3 font-semibold text-right">{tr(locale, 'Anomalies', 'Findings')}</th>
                    <th className="py-2 pl-3 font-semibold text-right">{tr(locale, 'Écarts suivis', 'Discrepancies')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#F1F5F9]">
                  {orgCases.map((c) => {
                    const cf = orgFindings.filter(
                      (f) => f.caseId === c.id && f.status !== 'resolved' && f.status !== 'exception_approved'
                    );
                    const exp = cf.reduce((s, f) => s + (f.financialAmount || 0), 0);
                    return (
                      <tr key={c.id}>
                        <td className="py-2 pr-3 font-mono font-semibold">{c.id}</td>
                        <td className="py-2 px-3">{c.title}</td>
                        <td className="py-2 px-3">{CASE_STATUS_LABELS[c.status][locale]}</td>
                        <td className="py-2 px-3 text-right font-mono tabular-nums">{cf.length}</td>
                        <td className="py-2 pl-3 text-right font-mono tabular-nums font-semibold">
                          {formatCurrency(exp, locale)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* AUDIT TRAIL TAB */}
      {tab === 'audit' && (
        <div className="space-y-4">
          <div className="flex items-start gap-2.5 p-3.5 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#64748B]">
            <Lock className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
            <span>
              {tr(
                locale,
                'Journal d’audit simulé en lecture seule pour les utilisateurs (aucune édition ni suppression). En production, l’immuabilité cryptographique (WORM / hash-chain) nécessiterait une implémentation serveur indépendante.',
                'Simulated read-only audit trail for users (no edit/delete). In production, tamper-proof immutability requires backend WORM storage and independent audit.'
              )}
            </span>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
              <input
                value={auditSearch}
                onChange={(e) => setAuditSearch(e.target.value)}
                placeholder={tr(locale, 'Rechercher action, utilisateur, ID entité...', 'Search action, user, entity ID...')}
                className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <select
              value={entityFilter}
              onChange={(e) => setEntityFilter(e.target.value)}
              className="px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
            >
              <option value="all">{tr(locale, 'Toutes entités', 'All entities')}</option>
              <option value="case">Dossiers</option>
              <option value="document">Documents</option>
              <option value="finding">Anomalies</option>
              <option value="client">Clients</option>
              <option value="rule">Règles</option>
              <option value="auth">Authentification</option>
              <option value="support_access">Accès support</option>
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                      <th className="py-2.5 px-4 font-semibold">{tr(locale, 'Horodatage', 'Timestamp')}</th>
                      <th className="py-2.5 px-3 font-semibold">{tr(locale, 'Acteur', 'Actor')}</th>
                      <th className="py-2.5 px-3 font-semibold">{tr(locale, 'Action', 'Action')}</th>
                      <th className="py-2.5 px-4 font-semibold">{tr(locale, 'Entité', 'Entity')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {orgAudits.map((a) => (
                      <tr
                        key={a.id}
                        onClick={() => setSelectedAudit(a)}
                        className={`cursor-pointer ${
                          selectedAudit?.id === a.id ? 'bg-[#2563EB]/5' : 'hover:bg-[#F6F8FB]'
                        }`}
                      >
                        <td className="py-2.5 px-4 font-mono text-[11px] text-[#64748B] whitespace-nowrap">
                          {formatDateTimeFR(a.timestamp)}
                        </td>
                        <td className="py-2.5 px-3 whitespace-nowrap">
                          <p className="font-semibold text-[#172033]">{a.userName}</p>
                          <p className="text-[10px] text-[#64748B]">{ROLE_LABELS[a.userRole][locale]}</p>
                        </td>
                        <td className="py-2.5 px-3 text-[#172033]">{a.action}</td>
                        <td className="py-2.5 px-4 font-mono text-[11px] text-[#2563EB] whitespace-nowrap">
                          {a.entityId}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-5 text-xs space-y-3">
              <h3 className="text-sm font-bold text-[#172033]">
                {tr(locale, 'Détail de l’événement d’audit', 'Audit Event Details')}
              </h3>
              {selectedAudit ? (
                <div className="space-y-2.5">
                  <p className="font-mono text-[#2563EB] font-semibold">{selectedAudit.id}</p>
                  <p className="font-bold text-[#172033]">{selectedAudit.action}</p>
                  <div className="space-y-1.5 pt-2 border-t border-[#E2E8F0]">
                    <p><span className="text-[#64748B]">Horodatage : </span><span className="font-mono">{formatDateTimeFR(selectedAudit.timestamp)}</span></p>
                    <p><span className="text-[#64748B]">Utilisateur : </span>{selectedAudit.userName} ({selectedAudit.userRole})</p>
                    <p><span className="text-[#64748B]">Entité : </span><span className="font-mono">{selectedAudit.entityType} / {selectedAudit.entityId}</span></p>
                    {selectedAudit.previousValue && (
                      <p><span className="text-[#64748B]">Valeur précédente : </span><span className="font-mono">{selectedAudit.previousValue}</span></p>
                    )}
                    {selectedAudit.newValue && (
                      <p><span className="text-[#64748B]">Nouvelle valeur : </span><span className="font-mono">{selectedAudit.newValue}</span></p>
                    )}
                    {selectedAudit.reason && (
                      <p><span className="text-[#64748B]">Motif : </span>{selectedAudit.reason}</p>
                    )}
                    {selectedAudit.ruleOrModelVersion && (
                      <p><span className="text-[#64748B]">Version règle/modèle : </span><span className="font-mono">{selectedAudit.ruleOrModelVersion}</span></p>
                    )}
                  </div>
                </div>
              ) : (
                <p className="text-[#64748B]">
                  {tr(locale, 'Cliquez sur une ligne pour inspecter les métadonnées.', 'Click any row to inspect event details.')}
                </p>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
