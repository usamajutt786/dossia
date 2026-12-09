'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Archive,
  ArrowLeft,
  CheckCircle2,
  Copy,
  Download,
  FileCheck2,
  FileSearch,
  Lock,
  MessageSquare,
  Printer,
  RefreshCw,
  Send,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import {
  CASE_STATUS_LABELS,
  DOC_STATUS_LABELS,
  DOC_TYPE_LABELS,
  FINDING_STATUS_LABELS,
  formatCurrency,
  formatDateFR,
  formatDateTimeFR,
  SEVERITY_LABELS,
  tr,
} from '@/lib/dossia/i18n';
import { evaluateApprovalGate, runCaseValidation } from '@/lib/dossia/validationEngine';
import { computeFileSha256, downloadCsv, downloadJson, readFileAsDataUrl } from '@/lib/dossia/exportUtils';
import { CaseStatus, DocumentType } from '@/lib/dossia/types';
import { SemanticStatus, severityTone } from './SharedUI';

type DetailTab = 'overview' | 'documents' | 'findings' | 'exposure' | 'notes_audit' | 'approval';

export function CaseDetailView() {
  const {
    locale,
    activeRole,
    selectedCaseId,
    demoClockDate,
    cases,
    clients,
    staff,
    documents,
    findings,
    rules,
    evidenceRequests,
    auditTrail,
    navigate,
    updateCaseStatus,
    toggleCaseArchive,
    addCaseNote,
    signOffCaseReviewer,
    revalidateCase,
    uploadDocument,
    updateFindingStatus,
    createEvidenceRequest,
  } = useDossiaStore();

  const [tab, setTab] = useState<DetailTab>('overview');
  const [noteInput, setNoteInput] = useState('');
  const [signOffComment, setSignOffComment] = useState(
    'Revue humaine complète effectuée. Pièces justificatives et traitement des écarts vérifiés.'
  );
  const [exceptionModalFindingId, setExceptionModalFindingId] = useState<string | null>(null);
  const [exceptionReason, setExceptionReason] = useState('');
  const [uploadDocType, setUploadDocType] = useState<DocumentType>('engagement_letter');

  const caseRecord = cases.find((c) => c.id === selectedCaseId) || cases[0];
  const client = clients.find((cl) => cl.id === caseRecord?.clientId);
  const caseDocs = useMemo(
    () => documents.filter((d) => d.caseId === caseRecord?.id),
    [documents, caseRecord?.id]
  );
  const caseFindings = useMemo(
    () => findings.filter((f) => f.caseId === caseRecord?.id),
    [findings, caseRecord?.id]
  );
  const caseReqs = useMemo(
    () => evidenceRequests.filter((r) => r.caseId === caseRecord?.id),
    [evidenceRequests, caseRecord?.id]
  );
  const caseAudits = useMemo(
    () =>
      auditTrail.filter(
        (a) =>
          a.entityId === caseRecord?.id ||
          caseDocs.some((d) => d.id === a.entityId) ||
          caseFindings.some((f) => f.id === a.entityId)
      ),
    [auditTrail, caseRecord?.id, caseDocs, caseFindings]
  );

  // Live deterministic calculation (including negative controls & financial exposure)
  const validationSnapshot = useMemo(() => {
    if (!caseRecord) return null;
    return runCaseValidation(
      caseRecord,
      client,
      caseDocs,
      rules,
      caseFindings,
      demoClockDate
    );
  }, [caseRecord, client, caseDocs, rules, caseFindings, demoClockDate]);

  const approvalGate = useMemo(() => {
    if (!caseRecord) return { canApprove: false, blockers: [] };
    return evaluateApprovalGate(caseRecord, caseFindings);
  }, [caseRecord, caseFindings]);

  if (!caseRecord) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center">
        <p className="text-sm text-[#64748B]">{tr(locale, 'Dossier introuvable.', 'Case not found.')}</p>
        <button
          onClick={() => navigate('cases')}
          className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-lg"
        >
          {tr(locale, 'Retour aux dossiers', 'Back to cases')}
        </button>
      </div>
    );
  }

  const handler = staff.find((s) => s.id === caseRecord.assignedHandlerId);
  const reviewer = staff.find((s) => s.id === caseRecord.assignedReviewerId);

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const hash = await computeFileSha256(file);
    let previewDataUrl: string | undefined;
    if (file.type.startsWith('image/') || file.type === 'application/pdf') {
      try {
        previewDataUrl = await readFileAsDataUrl(file);
      } catch {
        previewDataUrl = undefined;
      }
    }
    uploadDocument({
      caseId: caseRecord.id,
      fileName: file.name,
      mimeType: file.type || 'application/octet-stream',
      sizeBytes: file.size,
      sha256Hash: hash,
      docType: uploadDocType,
      previewDataUrl,
    });
    e.target.value = '';
  };

  const handleSimulateDuplicateInvoice = () => {
    const firstInv = caseDocs.find(
      (d) => d.docType === 'supplier_invoice' && d.status !== 'duplicate'
    );
    if (!firstInv) return;
    uploadDocument({
      caseId: caseRecord.id,
      fileName: `COPIE_${firstInv.fileName}`,
      mimeType: 'application/pdf',
      sizeBytes: firstInv.sizeBytes,
      sha256Hash: firstInv.sha256Hash, // Exact same hash -> triggers duplicate protection!
      docType: 'supplier_invoice',
      extractedFields: firstInv.extractedFields,
      isSyntheticKnown: true,
    });
  };

  const handleExportReport = (format: 'csv' | 'json' | 'print') => {
    if (format === 'print') {
      window.print();
      return;
    }
    if (format === 'json') {
      downloadJson(`DOSSIA_Rapport_${caseRecord.id}.json`, {
        generatedAt: demoClockDate,
        case: caseRecord,
        client,
        documentsCount: caseDocs.length,
        findings: caseFindings,
        negativeControls: validationSnapshot?.negativeControls || [],
        financialExposure: {
          declaredHt: validationSnapshot?.declaredAmountHt || 0,
          declaredTtc: validationSnapshot?.declaredAmountTtc || 0,
          vatDiscrepancy: validationSnapshot?.vatDiscrepancy || 0,
          paymentDiscrepancy: validationSnapshot?.paymentDiscrepancy || 0,
          totalTrackedDiscrepancy: validationSnapshot?.totalTrackedDiscrepancy || 0,
          disclaimer:
            'Les écarts suivis ne constituent pas une perte financière confirmée, une fraude ou une dette fiscale.',
        },
        auditTrail: caseAudits,
      });
      return;
    }
    downloadCsv(
      `DOSSIA_Anomalies_${caseRecord.id}.csv`,
      ['ID', 'Dossier', 'Source', 'Règle', 'Observé', 'Attendu', 'Écart EUR', 'Gravité', 'Statut'],
      caseFindings.map((f) => [
        f.id,
        f.caseId,
        f.sourceReference,
        `${f.ruleId} ${f.ruleVersion}`,
        f.observedValue,
        f.expectedValue,
        f.financialAmount ?? 0,
        SEVERITY_LABELS[f.severity][locale],
        FINDING_STATUS_LABELS[f.status][locale],
      ])
    );
  };

  const openFindingsCount = caseFindings.filter(
    (f) => f.status !== 'resolved' && f.status !== 'exception_approved'
  ).length;

  return (
    <div className="space-y-5">
      {/* Top Action Header */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1">
            <button
              type="button"
              onClick={() => navigate('cases')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#2563EB] no-print"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              {tr(locale, 'Retour aux dossiers', 'Back to cases')}
            </button>
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="font-mono text-sm font-bold text-[#2563EB]">{caseRecord.id}</span>
              <span className="text-[#CBD5E1]">·</span>
              <h1 className="text-xl font-bold text-[#172033]">{caseRecord.title}</h1>
            </div>
            <p className="text-xs text-[#64748B]">
              {client?.name} (<span className="font-mono">{client?.code}</span>) ·{' '}
              {tr(locale, 'Gestionnaire : ', 'Handler: ')}
              <span className="text-[#172033] font-medium">{handler?.name}</span> ·{' '}
              {tr(locale, 'Réviseur : ', 'Reviewer: ')}
              <span className="text-[#172033] font-medium">{reviewer?.name}</span> ·{' '}
              {tr(locale, 'Échéance : ', 'Deadline: ')}
              <span className="font-mono text-[#172033]">{formatDateFR(caseRecord.deadline)}</span>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2 no-print">
            <select
              aria-label={tr(locale, 'Statut du dossier', 'Case status')}
              value={caseRecord.status}
              onChange={(e) => updateCaseStatus(caseRecord.id, e.target.value as CaseStatus)}
              className="px-3 py-2 text-xs font-semibold border border-[#E2E8F0] rounded-lg bg-[#F6F8FB] text-[#172033]"
            >
              {(Object.keys(CASE_STATUS_LABELS) as CaseStatus[]).map((st) => (
                <option key={st} value={st}>
                  {CASE_STATUS_LABELS[st][locale]}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => revalidateCase(caseRecord.id)}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold border border-[#E2E8F0] rounded-lg hover:bg-[#F6F8FB]"
            >
              <RefreshCw className="w-3.5 h-3.5 text-[#2563EB]" />
              {tr(locale, 'Revalider', 'Revalidate')}
            </button>
            <button
              type="button"
              onClick={() => handleExportReport('csv')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E2E8F0] rounded-lg hover:bg-[#F6F8FB]"
            >
              <Download className="w-3.5 h-3.5" /> CSV
            </button>
            <button
              type="button"
              onClick={() => handleExportReport('json')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E2E8F0] rounded-lg hover:bg-[#F6F8FB]"
            >
              JSON
            </button>
            <button
              type="button"
              onClick={() => handleExportReport('print')}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium border border-[#E2E8F0] rounded-lg hover:bg-[#F6F8FB]"
            >
              <Printer className="w-3.5 h-3.5" /> PDF
            </button>
            <button
              type="button"
              onClick={() => toggleCaseArchive(caseRecord.id)}
              className="p-2 border border-[#E2E8F0] rounded-lg text-[#64748B] hover:text-[#172033]"
              title={tr(locale, 'Archiver / Désarchiver', 'Archive / Unarchive')}
            >
              <Archive className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Summary Strip */}
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3 pt-3 border-t border-[#E2E8F0] text-xs">
          <div>
            <p className="text-[#64748B]">{tr(locale, 'Montant HT déclaré', 'Declared HT')}</p>
            <p className="font-mono tabular-nums font-bold text-sm text-[#172033] mt-0.5">
              {formatCurrency(validationSnapshot?.declaredAmountHt || 0, locale)}
            </p>
          </div>
          <div>
            <p className="text-[#64748B]">{tr(locale, 'Écart TVA suivi', 'Tracked VAT Discrep.')}</p>
            <p className="font-mono tabular-nums font-bold text-sm text-[#DC2626] mt-0.5">
              {formatCurrency(validationSnapshot?.vatDiscrepancy || 0, locale)}
            </p>
          </div>
          <div>
            <p className="text-[#64748B]">{tr(locale, 'Écart paiement suivi', 'Tracked Payment Discrep.')}</p>
            <p className="font-mono tabular-nums font-bold text-sm text-[#D97706] mt-0.5">
              {formatCurrency(validationSnapshot?.paymentDiscrepancy || 0, locale)}
            </p>
          </div>
          <div>
            <p className="text-[#64748B]">{tr(locale, 'Total écarts suivis', 'Total Tracked Discrep.')}</p>
            <p className="font-mono tabular-nums font-bold text-sm text-[#14263D] mt-0.5">
              {formatCurrency(validationSnapshot?.totalTrackedDiscrepancy || 0, locale)}
            </p>
          </div>
          <div>
            <p className="text-[#64748B]">{tr(locale, 'Anomalies ouvertes', 'Open Findings')}</p>
            <p className="font-mono tabular-nums font-bold text-sm text-[#172033] mt-0.5">
              {openFindingsCount} / {caseFindings.length}
            </p>
          </div>
        </div>

        {/* Sub-navigation Tabs */}
        <div className="flex items-center gap-1 pt-2 border-t border-[#E2E8F0] overflow-x-auto no-print">
          {(
            [
              ['overview', tr(locale, 'Checklist & Synthèse', 'Checklist & Overview')],
              ['documents', `${tr(locale, 'Documents', 'Documents')} (${caseDocs.length})`],
              ['findings', `${tr(locale, 'Anomalies & Contrôles', 'Findings & Controls')} (${caseFindings.length})`],
              ['exposure', tr(locale, 'Exposition financière', 'Financial Exposure')],
              ['approval', tr(locale, 'Validation & Approbation', 'Validation & Approval')],
              ['notes_audit', `${tr(locale, 'Notes & Audit', 'Notes & Audit')} (${caseAudits.length})`],
            ] as [DetailTab, string][]
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                tab === id
                  ? 'bg-[#14263D] text-white'
                  : 'text-[#64748B] hover:text-[#172033] hover:bg-[#F6F8FB]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Overview & Checklist */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#172033]">
                {tr(locale, 'Checklist des pièces justificatives requises', 'Required Evidence Checklist')}
              </h2>
              <span className="text-xs font-mono text-[#64748B]">
                {tr(locale, 'Date de référence : ', 'Ref date: ')}
                {formatDateFR(demoClockDate)}
              </span>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {caseRecord.checklist.map((item) => {
                const linkedDoc = caseDocs.find((d) => d.id === item.linkedDocumentId);
                return (
                  <div
                    key={item.id}
                    className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs text-[#64748B]">#{item.index}</span>
                        <span className="text-sm font-semibold text-[#172033]">
                          {locale === 'fr' ? item.labelFr : item.labelEn}
                        </span>
                        {item.mandatory && (
                          <span className="text-[11px] font-medium text-[#DC2626]">
                            · {tr(locale, 'Obligatoire', 'Mandatory')}
                          </span>
                        )}
                      </div>
                      {linkedDoc ? (
                        <p className="text-xs text-[#64748B] mt-0.5 font-mono">
                          {linkedDoc.fileName} ({DOC_STATUS_LABELS[linkedDoc.status][locale]})
                        </p>
                      ) : (
                        <p className="text-xs text-[#DC2626] mt-0.5">
                          {tr(locale, 'Aucune pièce fournie pour cet élément.', 'No document uploaded for this item.')}
                        </p>
                      )}
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      {linkedDoc ? (
                        <button
                          type="button"
                          onClick={() => navigate('intelligence', linkedDoc.id)}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#2563EB] border border-[#2563EB]/30 rounded-lg hover:bg-[#2563EB]/5 whitespace-nowrap"
                        >
                          <FileSearch className="w-3.5 h-3.5" />
                          {tr(locale, 'Analyser IA', 'Inspect AI')}
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            createEvidenceRequest({
                              caseId: caseRecord.id,
                              clientId: caseRecord.clientId,
                              checklistItemId: item.id,
                              title: `${item.labelFr} — ${caseRecord.id}`,
                              description: `Pièce obligatoire (checklist n°${item.index}) requise pour finaliser le dossier ${caseRecord.id}.`,
                              docType: item.docType,
                              dueDate: caseRecord.deadline,
                            });
                          }}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg whitespace-nowrap"
                        >
                          <Send className="w-3.5 h-3.5" />
                          {tr(locale, 'Demander au client', 'Request from Client')}
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            {/* Negative Controls Verified */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-[#16A34A]" />
                <h2 className="text-sm font-bold text-[#172033]">
                  {tr(locale, 'Contrôles négatifs validés (sans fausse alerte)', 'Passed Negative Controls (Zero False Positives)')}
                </h2>
              </div>
              <div className="space-y-2.5">
                {(validationSnapshot?.negativeControls || []).map((nc) => (
                  <div
                    key={nc.id}
                    className="p-3 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg text-xs"
                  >
                    <p className="font-semibold text-[#16A34A]">
                      ✓ {locale === 'fr' ? nc.labelFr : nc.labelEn}
                    </p>
                    <p className="text-[#64748B] font-mono mt-0.5">{nc.detail}</p>
                  </div>
                ))}
                {(validationSnapshot?.negativeControls || []).length === 0 && (
                  <p className="text-xs text-[#64748B]">
                    {tr(locale, 'Ajoutez une facture pour exécuter les contrôles.', 'Add an invoice to run checks.')}
                  </p>
                )}
              </div>
            </div>

            {/* Active Evidence Requests */}
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-sm font-bold text-[#172033]">
                  {tr(locale, 'Demandes de pièces client', 'Client Evidence Requests')}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('client_portal')}
                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                >
                  {tr(locale, 'Voir le portail client', 'Open Client Portal')}
                </button>
              </div>
              <div className="space-y-2 text-xs">
                {caseReqs.map((r) => (
                  <div
                    key={r.id}
                    className="p-3 border border-[#E2E8F0] rounded-lg flex items-center justify-between gap-2"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-[#172033] truncate">{r.title}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {tr(locale, 'Échéance : ', 'Due: ')}
                        {formatDateFR(r.dueDate)} · {r.reminderCount}{' '}
                        {tr(locale, 'relance(s)', 'reminder(s)')}
                      </p>
                    </div>
                    <SemanticStatus
                      tone={r.status === 'submitted' || r.status === 'accepted' ? 'success' : 'warning'}
                      label={
                        r.status === 'submitted'
                          ? tr(locale, 'Déposée', 'Submitted')
                          : r.status === 'accepted'
                          ? tr(locale, 'Acceptée', 'Accepted')
                          : tr(locale, 'En attente', 'Pending')
                      }
                    />
                  </div>
                ))}
                {caseReqs.length === 0 && (
                  <p className="text-xs text-[#64748B]">
                    {tr(locale, 'Aucune demande ouverte.', 'No open requests.')}
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Documents */}
      {tab === 'documents' && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-sm font-bold text-[#172033]">
                {tr(locale, 'Pièces du dossier & Protection anti-doublon', 'Case Documents & Duplicate Protection')}
              </h2>
              <p className="text-xs text-[#64748B]">
                {tr(
                  locale,
                  'Importez un PDF/JPEG/PNG ou testez la détection de doublon SHA-256 sans gonfler les montants.',
                  'Upload a PDF/JPEG/PNG or test SHA-256 duplicate protection without inflating totals.'
                )}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <select
                value={uploadDocType}
                onChange={(e) => setUploadDocType(e.target.value as DocumentType)}
                className="px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-white"
              >
                {(Object.keys(DOC_TYPE_LABELS) as DocumentType[]).map((dt) => (
                  <option key={dt} value={dt}>
                    {DOC_TYPE_LABELS[dt][locale]}
                  </option>
                ))}
              </select>
              <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer whitespace-nowrap">
                <Upload className="w-3.5 h-3.5" />
                {tr(locale, 'Importer une pièce', 'Upload Document')}
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
              <button
                type="button"
                onClick={handleSimulateDuplicateInvoice}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#14263D] border border-[#E2E8F0] hover:border-[#D97706] rounded-lg whitespace-nowrap"
              >
                <Copy className="w-3.5 h-3.5 text-[#D97706]" />
                {tr(locale, 'Tester doublon facture', 'Test Duplicate Invoice')}
              </button>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                  <th className="py-2.5 px-3 font-semibold">{tr(locale, 'Fichier', 'File')}</th>
                  <th className="py-2.5 px-3 font-semibold">{tr(locale, 'Type', 'Type')}</th>
                  <th className="py-2.5 px-3 font-semibold">{tr(locale, 'Statut', 'Status')}</th>
                  <th className="py-2.5 px-3 font-semibold">SHA-256</th>
                  <th className="py-2.5 px-3 font-semibold text-right">{tr(locale, 'Action', 'Action')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {caseDocs.map((d) => (
                  <tr key={d.id} className="hover:bg-[#F6F8FB]">
                    <td className="py-2.5 px-3">
                      <p className="font-semibold text-[#172033]">{d.fileName}</p>
                      <p className="text-[11px] text-[#64748B]">
                        v{d.version} · {d.uploadedBy} · {formatDateFR(d.uploadedAt)}
                      </p>
                    </td>
                    <td className="py-2.5 px-3 text-[#64748B]">
                      {DOC_TYPE_LABELS[d.docType][locale]}
                    </td>
                    <td className="py-2.5 px-3">
                      <SemanticStatus
                        tone={
                          d.status === 'validated'
                            ? 'success'
                            : d.status === 'duplicate' || d.status === 'superseded'
                            ? 'warning'
                            : d.status === 'rejected' || d.status === 'quarantined'
                            ? 'critical'
                            : 'primary'
                        }
                        label={DOC_STATUS_LABELS[d.status][locale]}
                      />
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[11px] text-[#64748B]">
                      {d.sha256Hash.slice(0, 14)}…
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        type="button"
                        onClick={() => navigate('intelligence', d.id)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
                      >
                        <FileSearch className="w-3.5 h-3.5" />
                        {tr(locale, 'Analyse IA', 'AI Inspect')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Findings & Controls */}
      {tab === 'findings' && (
        <div className="space-y-4">
          {caseFindings.map((f) => (
            <div
              key={f.id}
              className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className="font-mono font-bold text-[#14263D]">{f.id}</span>
                    <span className="text-[#CBD5E1]">·</span>
                    <SemanticStatus
                      tone={severityTone(f.severity)}
                      label={SEVERITY_LABELS[f.severity][locale]}
                    />
                    <span className="text-[#CBD5E1]">·</span>
                    <span className="font-mono text-[#64748B]">
                      {f.ruleId} {f.ruleVersion}
                    </span>
                    <span className="text-[#CBD5E1]">·</span>
                    <span className="text-[#64748B]">{f.sourceReference}</span>
                  </div>
                  <h3 className="text-sm font-bold text-[#172033] mt-1">
                    {locale === 'fr' ? f.titleFr : f.titleEn}
                  </h3>
                </div>
                <div className="text-right">
                  <SemanticStatus
                    tone={
                      f.status === 'resolved' || f.status === 'exception_approved'
                        ? 'success'
                        : f.status === 'escalated'
                        ? 'critical'
                        : 'warning'
                    }
                    label={FINDING_STATUS_LABELS[f.status][locale]}
                  />
                  {f.financialAmount !== undefined && (
                    <p className="font-mono tabular-nums text-sm font-bold text-[#172033] mt-0.5">
                      {formatCurrency(f.financialAmount, locale)}
                    </p>
                  )}
                </div>
              </div>

              <p className="text-xs text-[#172033] leading-relaxed">{f.discrepancyText}</p>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-3 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg p-3 text-xs">
                <div>
                  <span className="text-[#64748B] block">{tr(locale, 'Valeur observée', 'Observed value')}</span>
                  <span className="font-mono font-semibold text-[#172033]">{f.observedValue}</span>
                </div>
                <div>
                  <span className="text-[#64748B] block">{tr(locale, 'Valeur attendue', 'Expected value')}</span>
                  <span className="font-mono font-semibold text-[#172033]">{f.expectedValue}</span>
                </div>
                <div>
                  <span className="text-[#64748B] block">{tr(locale, 'Action recommandée', 'Suggested action')}</span>
                  <span className="text-[#172033]">{locale === 'fr' ? f.suggestedActionFr : f.suggestedActionEn}</span>
                </div>
              </div>

              {f.exceptionJustification && (
                <p className="text-xs text-[#0D9488] bg-[#0D9488]/5 border border-[#0D9488]/20 rounded-lg p-3">
                  <strong>{tr(locale, 'Justification exception : ', 'Exception justification: ')}</strong>
                  {f.exceptionJustification}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                {f.documentId && (
                  <button
                    type="button"
                    onClick={() => navigate('intelligence', f.documentId)}
                    className="px-3 py-1.5 text-xs font-semibold text-[#2563EB] border border-[#2563EB]/30 rounded-lg hover:bg-[#2563EB]/5"
                  >
                    {tr(locale, 'Corriger sur la pièce source', 'Correct on source document')}
                  </button>
                )}
                {f.status !== 'resolved' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateFindingStatus(
                        f.id,
                        'resolved',
                        'Résolu après vérification documentaire.'
                      )
                    }
                    className="px-3 py-1.5 text-xs font-semibold text-[#16A34A] border border-[#16A34A]/30 rounded-lg hover:bg-[#16A34A]/5"
                  >
                    {tr(locale, 'Marquer résolu', 'Mark Resolved')}
                  </button>
                )}
                {f.status !== 'exception_approved' && (
                  <button
                    type="button"
                    onClick={() => {
                      setExceptionModalFindingId(f.id);
                      setExceptionReason('');
                    }}
                    className="px-3 py-1.5 text-xs font-semibold text-[#D97706] border border-[#D97706]/30 rounded-lg hover:bg-[#D97706]/5"
                  >
                    {tr(locale, 'Approuver exception justifiée', 'Approve Justified Exception')}
                  </button>
                )}
                {f.status !== 'escalated' && (
                  <button
                    type="button"
                    onClick={() =>
                      updateFindingStatus(f.id, 'escalated', 'Escaladé au réviseur senior.')
                    }
                    className="px-3 py-1.5 text-xs font-medium text-[#DC2626] border border-[#E2E8F0] rounded-lg hover:bg-[#DC2626]/5"
                  >
                    {tr(locale, 'Escalader', 'Escalate')}
                  </button>
                )}
              </div>
            </div>
          ))}
          {caseFindings.length === 0 && (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center">
              <CheckCircle2 className="w-8 h-8 text-[#16A34A] mx-auto mb-2" />
              <p className="text-sm font-semibold text-[#172033]">
                {tr(locale, 'Aucune anomalie ouverte sur ce dossier.', 'No open findings on this case.')}
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB 4: Financial Exposure */}
      {tab === 'exposure' && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
          <div className="flex items-start gap-3 p-4 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg text-xs text-[#64748B]">
            <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
            <span>
              {tr(
                locale,
                'Avertissement méthodologique : Les montants ci-dessous représentent des écarts comptables ou documentaires identifiés de manière déterministe. Ils ne constituent en aucun cas une perte financière confirmée, une fraude, une dette fiscale ou un montant exigible.',
                'Methodological notice: Amounts below represent deterministically identified discrepancies. They must never be interpreted as confirmed financial losses, fraud, tax liabilities, or amounts owed.'
              )}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div className="p-4 border border-[#E2E8F0] rounded-lg">
              <p className="text-[#64748B]">{tr(locale, 'Écart TVA (isolé)', 'VAT Discrepancy (Separate)')}</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-[#2563EB] mt-1">
                {formatCurrency(validationSnapshot?.vatDiscrepancy || 0, locale)}
              </p>
              <p className="text-[#64748B] mt-1">
                {tr(locale, 'Comptabilisé comme anomalie unique (ex. F01).', 'Counted as one underlying issue (e.g., F01).')}
              </p>
            </div>
            <div className="p-4 border border-[#E2E8F0] rounded-lg">
              <p className="text-[#64748B]">{tr(locale, 'Écart rapprochement paiement (isolé)', 'Payment Reconciliation Discrepancy')}</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-[#0D9488] mt-1">
                {formatCurrency(validationSnapshot?.paymentDiscrepancy || 0, locale)}
              </p>
              <p className="text-[#64748B] mt-1">
                {tr(locale, 'Différence entre TTC imprimé et règlement reçu (ex. F02).', 'Difference between printed TTC and payment received (e.g., F02).')}
              </p>
            </div>
            <div className="p-4 border border-[#E2E8F0] rounded-lg bg-[#F8FAFC]">
              <p className="text-[#64748B]">{tr(locale, 'Cumul suivi (optionnel)', 'Total Tracked Discrepancy (Optional)')}</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-[#14263D] mt-1">
                {formatCurrency(validationSnapshot?.totalTrackedDiscrepancy || 0, locale)}
              </p>
              <p className="text-[#64748B] mt-1">
                {tr(locale, 'Doublons et versions remplacées exclus du calcul.', 'Duplicates and superseded versions excluded.')}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 5: Human Validation & Approval Gate */}
      {tab === 'approval' && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
          <div className="flex items-start justify-between gap-4 border-b border-[#E2E8F0] pb-4">
            <div>
              <h2 className="text-base font-bold text-[#172033]">
                {tr(locale, 'Contrôle de validation humaine et approbation', 'Human Validation & Approval Gate')}
              </h2>
              <p className="text-xs text-[#64748B] mt-1">
                {tr(
                  locale,
                  'L’IA ne peut jamais approuver un dossier professionnel. L’approbation reste bloquée tant que les pièces obligatoires, anomalies bloquantes et le visa réviseur ne sont pas complets.',
                  'AI can never independently approve a professional case. Approval remains blocked until mandatory evidence, blocking findings, and reviewer sign-off are complete.'
                )}
              </p>
            </div>
            {approvalGate.canApprove ? (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16A34A]">
                <ShieldCheck className="w-4 h-4" />
                {tr(locale, 'Prêt pour approbation', 'Ready for Approval')}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#DC2626]">
                <Lock className="w-4 h-4" />
                {tr(locale, 'Approbation bloquée', 'Approval Blocked')}
              </span>
            )}
          </div>

          {approvalGate.blockers.length > 0 && (
            <div className="p-4 bg-[#DC2626]/5 border border-[#DC2626]/25 rounded-lg space-y-2">
              <p className="text-xs font-bold text-[#DC2626]">
                {tr(locale, 'Conditions bloquantes restantes :', 'Remaining blocking conditions:')}
              </p>
              <ul className="list-disc pl-5 text-xs text-[#172033] space-y-1">
                {approvalGate.blockers.map((b, i) => (
                  <li key={i}>{locale === 'fr' ? b.fr : b.en}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Reviewer Sign-off Section */}
          <div className="p-4 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg space-y-3">
            <div className="flex items-center justify-between">
              <p className="text-xs font-bold text-[#172033]">
                {tr(locale, 'Visa du réviseur habilité', 'Authorized Reviewer Sign-Off')}
              </p>
              <span className="text-xs font-semibold text-[#64748B]">
                {caseRecord.reviewerSignedOff
                  ? tr(locale, '✓ Visa enregistré', '✓ Signed off')
                  : tr(locale, 'En attente de visa', 'Pending sign-off')}
              </span>
            </div>
            <textarea
              rows={2}
              value={signOffComment}
              onChange={(e) => setSignOffComment(e.target.value)}
              className="w-full px-3 py-2 text-xs bg-white border border-[#E2E8F0] rounded-lg"
            />
            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => signOffCaseReviewer(caseRecord.id, signOffComment)}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#14263D] hover:bg-[#1E3A5F] rounded-lg"
              >
                <FileCheck2 className="w-3.5 h-3.5" />
                {tr(locale, 'Apposer le visa réviseur', 'Record Reviewer Sign-Off')}
              </button>
              <button
                type="button"
                disabled={!approvalGate.canApprove}
                onClick={() => updateCaseStatus(caseRecord.id, 'approved', signOffComment)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg transition-colors ${
                  approvalGate.canApprove
                    ? 'bg-[#16A34A] hover:bg-[#15803D] text-white'
                    : 'bg-[#E2E8F0] text-[#64748B] cursor-not-allowed'
                }`}
              >
                <CheckCircle2 className="w-3.5 h-3.5" />
                {tr(locale, 'Approuver le dossier', 'Approve Case')}
              </button>
              {caseRecord.status === 'approved' && (
                <button
                  type="button"
                  onClick={() => updateCaseStatus(caseRecord.id, 'closed', 'Clôture finale du dossier.')}
                  className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
                >
                  {tr(locale, 'Clôturer le dossier', 'Close Case')}
                </button>
              )}
            </div>
            {activeRole !== 'reviewer' && activeRole !== 'firm_admin' && (
              <p className="text-[11px] text-[#D97706]">
                {tr(
                  locale,
                  'Votre rôle actuel ne permet pas le visa final. Basculez en Réviseur ou Administrateur du cabinet.',
                  'Your current role cannot sign off. Switch to Reviewer or Firm Admin.'
                )}
              </p>
            )}
          </div>

          {caseRecord.approvalHistory.length > 0 && (
            <div className="space-y-2">
              <h3 className="text-xs font-bold text-[#172033]">
                {tr(locale, 'Historique des approbations', 'Approval History')}
              </h3>
              {caseRecord.approvalHistory.map((h) => (
                <div
                  key={h.id}
                  className="p-3 border border-[#E2E8F0] rounded-lg text-xs flex items-start justify-between gap-3"
                >
                  <div>
                    <p className="font-semibold text-[#172033]">
                      {h.actorName} · {h.action}
                    </p>
                    <p className="text-[#64748B] mt-0.5">{h.comment}</p>
                  </div>
                  <span className="font-mono text-[11px] text-[#64748B] shrink-0">
                    {formatDateTimeFR(h.timestamp)}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* TAB 6: Internal Notes & Audit History */}
      {tab === 'notes_audit' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-[#2563EB]" />
              {tr(locale, 'Notes internes (masquées au portail client)', 'Internal Notes (Hidden from Client Portal)')}
            </h2>
            <div className="flex gap-2">
              <input
                value={noteInput}
                onChange={(e) => setNoteInput(e.target.value)}
                placeholder={tr(locale, 'Ajouter une note de travail interne...', 'Add an internal working note...')}
                className="flex-1 px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg"
              />
              <button
                type="button"
                onClick={() => {
                  if (!noteInput.trim()) return;
                  addCaseNote(caseRecord.id, noteInput.trim());
                  setNoteInput('');
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] rounded-lg"
              >
                {tr(locale, 'Publier', 'Post')}
              </button>
            </div>
            <div className="space-y-3">
              {caseRecord.notes.map((n) => (
                <div key={n.id} className="p-3 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg text-xs">
                  <div className="flex items-center justify-between text-[#64748B] mb-1">
                    <span className="font-semibold text-[#172033]">{n.authorName}</span>
                    <span className="font-mono text-[11px]">{formatDateTimeFR(n.createdAt)}</span>
                  </div>
                  <p className="text-[#172033] leading-relaxed">{n.content}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#172033]">
              {tr(locale, 'Journal d’audit du dossier (lecture seule)', 'Case Audit Trail (Read-Only)')}
            </h2>
            <div className="space-y-2.5 max-h-[420px] overflow-y-auto">
              {caseAudits.map((a) => (
                <div key={a.id} className="p-3 border border-[#E2E8F0] rounded-lg text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#172033]">{a.action}</span>
                    <span className="font-mono text-[10px] text-[#64748B] shrink-0">
                      {formatDateTimeFR(a.timestamp)}
                    </span>
                  </div>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    {a.userName} ({a.userRole}) · <span className="font-mono">{a.entityId}</span>
                  </p>
                  {(a.previousValue || a.newValue) && (
                    <p className="text-[11px] font-mono text-[#172033] mt-1">
                      {a.previousValue ? `${a.previousValue} → ` : ''}
                      {a.newValue}
                    </p>
                  )}
                  {a.reason && <p className="text-[11px] text-[#0D9488] mt-0.5">Motif : {a.reason}</p>}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Justified Exception Modal */}
      {exceptionModalFindingId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14263D]/45 p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-md w-full p-6 shadow-xl space-y-4">
            <h3 className="text-base font-bold text-[#172033]">
              {tr(locale, `Approuver une exception justifiée (${exceptionModalFindingId})`, `Approve Justified Exception (${exceptionModalFindingId})`)}
            </h3>
            <p className="text-xs text-[#64748B]">
              {tr(
                locale,
                'Seul un réviseur ou administrateur du cabinet peut approuver une exception. Une justification écrite détaillée est obligatoire et journalisée.',
                'Only an authorized reviewer or firm admin may grant an exception. Written justification is mandatory and audited.'
              )}
            </p>
            <textarea
              rows={3}
              value={exceptionReason}
              onChange={(e) => setExceptionReason(e.target.value)}
              placeholder={tr(
                locale,
                'Ex : Avoir fournisseur n°AV-2026-88 reçu et vérifié ; tolérance documentée pour clôture mensuelle.',
                'E.g., Supplier credit note verified; documented exception for monthly close.'
              )}
              className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-lg"
            />
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setExceptionModalFindingId(null)}
                className="px-4 py-2 text-xs font-medium border border-[#E2E8F0] rounded-lg"
              >
                {tr(locale, 'Annuler', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  updateFindingStatus(
                    exceptionModalFindingId,
                    'exception_approved',
                    exceptionReason
                  );
                  setExceptionModalFindingId(null);
                }}
                className="px-4 py-2 text-xs font-semibold text-white bg-[#D97706] hover:bg-[#B45309] rounded-lg"
              >
                {tr(locale, 'Valider l’exception', 'Confirm Exception')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
