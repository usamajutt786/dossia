'use client';

import React, { useMemo, useState } from 'react';
import {
  Copy,
  Edit3,
  MessageSquare,
  Play,
  Plus,
  RefreshCw,
  Scale,
  Search,
  Send,
  X,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import {
  FINDING_STATUS_LABELS,
  formatCurrency,
  formatDateFR,
  SEVERITY_LABELS,
  tr,
} from '@/lib/dossia/i18n';
import { runCaseValidation } from '@/lib/dossia/validationEngine';
import { ComplianceRule, Finding, FindingStatus, Severity } from '@/lib/dossia/types';
import { SemanticStatus, severityTone } from './SharedUI';

export function ComplianceView() {
  const {
    locale,
    activeOrgId,
    demoClockDate,
    cases,
    clients,
    documents,
    findings,
    rules,
    staff,
    navigate,
    updateFindingStatus,
    assignFinding,
    addFindingComment,
    createEvidenceRequest,
    saveRule,
    duplicateRule,
    toggleRuleActive,
    revalidateAllOrgCases,
  } = useDossiaStore();

  const [subTab, setSubTab] = useState<'findings' | 'rules'>('findings');
  const [search, setSearch] = useState('');
  const [sevFilter, setSevFilter] = useState<Severity | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<FindingStatus | 'all'>('all');
  const [selectedFindingId, setSelectedFindingId] = useState<string | null>(null);
  const [commentText, setCommentText] = useState('');
  const [exceptionText, setExceptionText] = useState('');

  // Rule Editor Modal
  const [ruleModalOpen, setRuleModalOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<ComplianceRule | null>(null);
  const [testCaseId, setTestCaseId] = useState('DEMO-VAT-001');
  const [testResultText, setTestResultText] = useState<string | null>(null);

  const orgStaff = staff.filter(
    (s) => s.orgId === activeOrgId && s.role !== 'external_client' && s.role !== 'platform_admin'
  );
  const orgCases = cases.filter((c) => c.orgId === activeOrgId);

  const filteredFindings = useMemo(() => {
    return findings
      .filter((f) => f.orgId === activeOrgId)
      .filter((f) => sevFilter === 'all' || f.severity === sevFilter)
      .filter((f) => statusFilter === 'all' || f.status === statusFilter)
      .filter((f) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          f.id.toLowerCase().includes(q) ||
          f.caseId.toLowerCase().includes(q) ||
          f.titleFr.toLowerCase().includes(q) ||
          f.sourceReference.toLowerCase().includes(q)
        );
      });
  }, [findings, activeOrgId, sevFilter, statusFilter, search]);

  const selectedFinding =
    filteredFindings.find((f) => f.id === selectedFindingId) || filteredFindings[0] || null;

  const openNewRule = () => {
    setEditingRule({
      id: `RULE-${Date.now().toString(36).toUpperCase()}`,
      code: 'CUSTOM-01',
      nameFr: 'Nouvelle règle de conformité',
      nameEn: 'New Compliance Rule',
      category: 'cross_document',
      descriptionFr: 'Description déterministe de la vérification.',
      descriptionEn: 'Deterministic validation description.',
      severity: 'high',
      version: 'v1.0',
      active: true,
      blocksApproval: true,
      allowException: true,
      toleranceEur: 0.01,
      updatedAt: demoClockDate,
    });
    setRuleModalOpen(true);
  };

  const handleTestRulesAgainstCase = () => {
    const c = orgCases.find((x) => x.id === testCaseId) || orgCases[0];
    if (!c) return;
    const cl = clients.find((x) => x.id === c.clientId);
    const docs = documents.filter((d) => d.caseId === c.id);
    const out = runCaseValidation(c, cl, docs, rules, [], demoClockDate);
    setTestResultText(
      `${c.id} (${formatDateFR(demoClockDate)}) → ${out.findings.length} anomalie(s) (${out.findings
        .map((f) => f.id)
        .join(', ') || 'aucune'}), ${out.negativeControls.length} contrôle(s) négatif(s) validé(s), écart suivi : ${formatCurrency(
        out.totalTrackedDiscrepancy,
        locale
      )}.`
    );
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            {tr(locale, 'Conformité, Règles & Registre des Anomalies', 'Compliance Rules & Findings')}
          </h1>
          <p className="text-sm text-[#64748B]">
            {tr(
              locale,
              'Moteur de validation déterministe versionné : TVA, rapprochements, expirations, identités, doublons et complétude.',
              'Versioned deterministic validation engine: VAT, payment reconciliation, expiry, identity, duplicates, and checklist completeness.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={revalidateAllOrgCases}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#14263D] bg-white border border-[#E2E8F0] hover:border-[#2563EB] rounded-lg whitespace-nowrap"
          >
            <RefreshCw className="w-3.5 h-3.5 text-[#2563EB]" />
            {tr(locale, 'Revalider tout le cabinet', 'Revalidate All Firm Cases')}
          </button>
          <div className="flex items-center gap-1 p-1 bg-white border border-[#E2E8F0] rounded-lg">
            <button
              type="button"
              onClick={() => setSubTab('findings')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                subTab === 'findings' ? 'bg-[#14263D] text-white' : 'text-[#64748B]'
              }`}
            >
              {tr(locale, 'Anomalies', 'Findings')} ({filteredFindings.length})
            </button>
            <button
              type="button"
              onClick={() => setSubTab('rules')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                subTab === 'rules' ? 'bg-[#14263D] text-white' : 'text-[#64748B]'
              }`}
            >
              {tr(locale, 'Moteur de règles', 'Rules Engine')} ({rules.length})
            </button>
          </div>
        </div>
      </div>

      {/* TAB A: Findings Register */}
      {subTab === 'findings' && (
        <>
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[220px]">
              <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
              <input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder={tr(locale, 'ID anomalie, dossier, source...', 'Finding ID, case ID, source...')}
                className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <select
              value={sevFilter}
              onChange={(e) => setSevFilter(e.target.value as Severity | 'all')}
              className="px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
            >
              <option value="all">{tr(locale, 'Toutes gravités', 'All severities')}</option>
              {(Object.keys(SEVERITY_LABELS) as Severity[]).map((s) => (
                <option key={s} value={s}>
                  {SEVERITY_LABELS[s][locale]}
                </option>
              ))}
            </select>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as FindingStatus | 'all')}
              className="px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
            >
              <option value="all">{tr(locale, 'Tous statuts', 'All statuses')}</option>
              {(Object.keys(FINDING_STATUS_LABELS) as FindingStatus[]).map((s) => (
                <option key={s} value={s}>
                  {FINDING_STATUS_LABELS[s][locale]}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                      <th className="py-3 px-4 font-semibold">ID</th>
                      <th className="py-3 px-3 font-semibold">{tr(locale, 'Dossier & Source', 'Case & Source')}</th>
                      <th className="py-3 px-3 font-semibold">{tr(locale, 'Gravité', 'Severity')}</th>
                      <th className="py-3 px-3 font-semibold text-right">{tr(locale, 'Écart', 'Amount')}</th>
                      <th className="py-3 px-4 font-semibold">{tr(locale, 'Statut', 'Status')}</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {filteredFindings.map((f) => (
                      <tr
                        key={f.id}
                        onClick={() => setSelectedFindingId(f.id)}
                        className={`cursor-pointer transition-colors ${
                          selectedFinding?.id === f.id ? 'bg-[#2563EB]/5' : 'hover:bg-[#F6F8FB]'
                        }`}
                      >
                        <td className="py-3 px-4 font-mono font-bold text-[#14263D] whitespace-nowrap">
                          {f.id}
                        </td>
                        <td className="py-3 px-3">
                          <p className="font-semibold text-[#172033]">
                            {locale === 'fr' ? f.titleFr : f.titleEn}
                          </p>
                          <p className="text-[11px] text-[#64748B]">
                            <span className="font-mono text-[#2563EB]">{f.caseId}</span> · {f.sourceReference}
                          </p>
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <SemanticStatus
                            tone={severityTone(f.severity)}
                            label={SEVERITY_LABELS[f.severity][locale]}
                          />
                        </td>
                        <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold whitespace-nowrap">
                          {f.financialAmount ? formatCurrency(f.financialAmount, locale) : '—'}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-[#64748B] font-medium">
                          {FINDING_STATUS_LABELS[f.status][locale]}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Selected Finding Action Workbench */}
            <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
              {selectedFinding ? (
                <>
                  <div className="border-b border-[#E2E8F0] pb-3">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-mono font-bold text-[#2563EB]">
                        {selectedFinding.id} · {selectedFinding.ruleId} {selectedFinding.ruleVersion}
                      </span>
                      <SemanticStatus
                        tone={severityTone(selectedFinding.severity)}
                        label={SEVERITY_LABELS[selectedFinding.severity][locale]}
                      />
                    </div>
                    <h2 className="text-base font-bold text-[#172033] mt-1">
                      {locale === 'fr' ? selectedFinding.titleFr : selectedFinding.titleEn}
                    </h2>
                    <p className="text-xs text-[#64748B] mt-0.5">{selectedFinding.sourceReference}</p>
                  </div>

                  <p className="text-xs text-[#172033] leading-relaxed">
                    {selectedFinding.discrepancyText}
                  </p>

                  <div className="grid grid-cols-2 gap-3 p-3 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg text-xs">
                    <div>
                      <span className="text-[#64748B] block">{tr(locale, 'Observé', 'Observed')}</span>
                      <span className="font-mono font-semibold">{selectedFinding.observedValue}</span>
                    </div>
                    <div>
                      <span className="text-[#64748B] block">{tr(locale, 'Attendu', 'Expected')}</span>
                      <span className="font-mono font-semibold">{selectedFinding.expectedValue}</span>
                    </div>
                  </div>

                  {/* Owner assignment */}
                  <div className="text-xs">
                    <label className="block font-semibold text-[#64748B] mb-1">
                      {tr(locale, 'Responsable du traitement', 'Finding Owner')}
                    </label>
                    <select
                      value={selectedFinding.ownerId}
                      onChange={(e) => assignFinding(selectedFinding.id, e.target.value)}
                      className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg bg-white"
                    >
                      {orgStaff.map((s) => (
                        <option key={s.id} value={s.id}>
                          {s.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => navigate('case_detail', selectedFinding.caseId)}
                      className="px-3 py-1.5 text-xs font-semibold text-[#2563EB] border border-[#2563EB]/30 rounded-lg"
                    >
                      {tr(locale, 'Ouvrir dossier', 'Open Case')}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateFindingStatus(selectedFinding.id, 'resolved', 'Résolu depuis le registre')
                      }
                      className="px-3 py-1.5 text-xs font-semibold text-[#16A34A] border border-[#16A34A]/30 rounded-lg"
                    >
                      {tr(locale, 'Résoudre', 'Resolve')}
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateFindingStatus(selectedFinding.id, 'escalated', 'Escaladé pour arbitrage')
                      }
                      className="px-3 py-1.5 text-xs font-semibold text-[#DC2626] border border-[#DC2626]/30 rounded-lg"
                    >
                      {tr(locale, 'Escalader', 'Escalate')}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const c = cases.find((x) => x.id === selectedFinding.caseId);
                        if (!c) return;
                        createEvidenceRequest({
                          caseId: c.id,
                          clientId: c.clientId,
                          title: `Justificatif suite à anomalie ${selectedFinding.id}`,
                          description: selectedFinding.suggestedActionFr,
                          docType:
                            selectedFinding.category === 'expired_document' ||
                            selectedFinding.category === 'identity_mismatch'
                              ? 'eligibility_certificate'
                              : selectedFinding.category === 'missing_evidence'
                              ? 'engagement_letter'
                              : 'payment_proof',
                          dueDate: c.deadline,
                        });
                      }}
                      className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-[#14263D] border border-[#E2E8F0] rounded-lg"
                    >
                      <Send className="w-3 h-3" />
                      {tr(locale, 'Demander pièce', 'Request Evidence')}
                    </button>
                  </div>

                  {/* Justified Exception Box */}
                  <div className="pt-3 border-t border-[#E2E8F0] space-y-2 text-xs">
                    <label className="font-semibold text-[#172033] block">
                      {tr(locale, 'Exception justifiée (réviseur uniquement)', 'Justified Exception (Reviewer Only)')}
                    </label>
                    <div className="flex gap-2">
                      <input
                        value={exceptionText}
                        onChange={(e) => setExceptionText(e.target.value)}
                        placeholder={tr(locale, 'Justification écrite obligatoire...', 'Mandatory written justification...')}
                        className="flex-1 px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          updateFindingStatus(
                            selectedFinding.id,
                            'exception_approved',
                            exceptionText
                          );
                          setExceptionText('');
                        }}
                        className="px-3 py-1.5 font-semibold text-white bg-[#D97706] rounded-lg whitespace-nowrap"
                      >
                        {tr(locale, 'Accorder', 'Grant')}
                      </button>
                    </div>
                  </div>

                  {/* Comments */}
                  <div className="pt-3 border-t border-[#E2E8F0] space-y-2 text-xs">
                    <p className="font-semibold text-[#172033] flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-[#2563EB]" />
                      {tr(locale, 'Commentaires & Historique', 'Comments & Decision History')}
                    </p>
                    <div className="flex gap-2">
                      <input
                        value={commentText}
                        onChange={(e) => setCommentText(e.target.value)}
                        placeholder={tr(locale, 'Ajouter un commentaire...', 'Add a comment...')}
                        className="flex-1 px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!commentText.trim()) return;
                          addFindingComment(selectedFinding.id, commentText.trim());
                          setCommentText('');
                        }}
                        className="px-3 py-1.5 font-semibold text-white bg-[#14263D] rounded-lg"
                      >
                        OK
                      </button>
                    </div>
                    <div className="space-y-1.5 max-h-[140px] overflow-y-auto">
                      {selectedFinding.comments.map((cm) => (
                        <div key={cm.id} className="p-2 bg-[#F6F8FB] rounded">
                          <span className="font-semibold">{cm.authorName} : </span>
                          <span>{cm.text}</span>
                        </div>
                      ))}
                      {selectedFinding.decisionHistory.map((d, i) => (
                        <div key={i} className="p-2 bg-[#F8FAFC] border border-[#E2E8F0] rounded text-[11px] text-[#64748B]">
                          <strong className="text-[#172033]">{d.actorName}</strong> → {d.action}
                          {d.justification ? ` (${d.justification})` : ''}
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-xs text-[#64748B]">
                  {tr(locale, 'Sélectionnez une anomalie.', 'Select a finding.')}
                </p>
              )}
            </div>
          </div>
        </>
      )}

      {/* TAB B: Configurable Rules Engine */}
      {subTab === 'rules' && (
        <div className="space-y-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <Scale className="w-4 h-4 text-[#2563EB]" />
              <span className="font-semibold text-[#172033]">
                {tr(locale, 'Tester les règles actives sur :', 'Test active rules against:')}
              </span>
              <select
                value={testCaseId}
                onChange={(e) => setTestCaseId(e.target.value)}
                className="px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-[#F6F8FB]"
              >
                {orgCases.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.id} — {c.title.slice(0, 35)}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={handleTestRulesAgainstCase}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg"
              >
                <Play className="w-3.5 h-3.5" />
                {tr(locale, 'Exécuter le test', 'Run Test')}
              </button>
            </div>
            <button
              type="button"
              onClick={openNewRule}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
            >
              <Plus className="w-3.5 h-3.5" />
              {tr(locale, 'Créer une règle', 'Create Rule')}
            </button>
          </div>

          {testResultText && (
            <div className="p-3.5 bg-[#0D9488]/10 border border-[#0D9488]/30 rounded-xl text-xs font-medium text-[#14263D]">
              {testResultText}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rules.map((r) => (
              <div
                key={r.id}
                className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-3"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-bold text-[#2563EB]">
                      {r.code} · {r.version}
                    </span>
                    <SemanticStatus
                      tone={severityTone(r.severity)}
                      label={SEVERITY_LABELS[r.severity][locale]}
                    />
                  </div>
                  <h3 className="text-sm font-bold text-[#172033] mt-1">
                    {locale === 'fr' ? r.nameFr : r.nameEn}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-1 leading-relaxed">
                    {locale === 'fr' ? r.descriptionFr : r.descriptionEn}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs">
                  <label className="inline-flex items-center gap-2 cursor-pointer font-semibold">
                    <input
                      type="checkbox"
                      checked={r.active}
                      onChange={() => toggleRuleActive(r.id)}
                    />
                    <span>{r.active ? tr(locale, 'Active', 'Active') : tr(locale, 'Inactive', 'Inactive')}</span>
                  </label>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => duplicateRule(r.id)}
                      className="p-1.5 text-[#64748B] hover:text-[#172033]"
                      title={tr(locale, 'Dupliquer', 'Duplicate')}
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingRule({ ...r });
                        setRuleModalOpen(true);
                      }}
                      className="inline-flex items-center gap-1 px-2.5 py-1 border border-[#E2E8F0] rounded-md font-semibold hover:bg-[#F6F8FB]"
                    >
                      <Edit3 className="w-3 h-3" />
                      {tr(locale, 'Éditer', 'Edit')}
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Rule Modal */}
      {ruleModalOpen && editingRule && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14263D]/45 p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-lg w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-base font-bold text-[#172033]">
                {tr(locale, 'Configurer la règle de conformité', 'Configure Compliance Rule')}
              </h3>
              <button onClick={() => setRuleModalOpen(false)} className="text-[#64748B]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold mb-1">Code</label>
                <input
                  value={editingRule.code}
                  onChange={(e) => setEditingRule({ ...editingRule, code: e.target.value })}
                  className="w-full px-3 py-2 font-mono border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">Version</label>
                <input
                  value={editingRule.version}
                  onChange={(e) => setEditingRule({ ...editingRule, version: e.target.value })}
                  className="w-full px-3 py-2 font-mono border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-semibold mb-1">{tr(locale, 'Nom (FR)', 'Name (FR)')}</label>
                <input
                  value={editingRule.nameFr}
                  onChange={(e) => setEditingRule({ ...editingRule, nameFr: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">{tr(locale, 'Gravité', 'Severity')}</label>
                <select
                  value={editingRule.severity}
                  onChange={(e) =>
                    setEditingRule({ ...editingRule, severity: e.target.value as Severity })
                  }
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg bg-white"
                >
                  <option value="critical">Critique</option>
                  <option value="high">Élevée</option>
                  <option value="medium">Moyenne</option>
                  <option value="low">Faible</option>
                </select>
              </div>
              <div>
                <label className="block font-semibold mb-1">{tr(locale, 'Tolérance (€)', 'Tolerance (€)')}</label>
                <input
                  type="number"
                  step="0.01"
                  value={editingRule.toleranceEur}
                  onChange={(e) =>
                    setEditingRule({ ...editingRule, toleranceEur: Number(e.target.value) })
                  }
                  className="w-full px-3 py-2 font-mono border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div className="col-span-2">
                <label className="block font-semibold mb-1">{tr(locale, 'Description', 'Description')}</label>
                <textarea
                  rows={2}
                  value={editingRule.descriptionFr}
                  onChange={(e) => setEditingRule({ ...editingRule, descriptionFr: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <label className="flex items-center gap-2 col-span-2">
                <input
                  type="checkbox"
                  checked={editingRule.blocksApproval}
                  onChange={(e) =>
                    setEditingRule({ ...editingRule, blocksApproval: e.target.checked })
                  }
                />
                <span>{tr(locale, 'Bloque l’approbation du dossier tant que non résolue', 'Blocks case approval until resolved')}</span>
              </label>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setRuleModalOpen(false)}
                className="px-4 py-2 border border-[#E2E8F0] rounded-lg"
              >
                {tr(locale, 'Annuler', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  saveRule({ ...editingRule, updatedAt: demoClockDate });
                  setRuleModalOpen(false);
                }}
                className="px-4 py-2 font-semibold text-white bg-[#2563EB] rounded-lg"
              >
                {tr(locale, 'Enregistrer & Recalculer', 'Save & Recalculate')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
