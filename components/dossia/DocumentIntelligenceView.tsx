'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Edit3,
  History,
  Play,
  Plus,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import {
  DOC_STATUS_LABELS,
  DOC_TYPE_LABELS,
  formatDateFR,
  formatDateTimeFR,
  tr,
} from '@/lib/dossia/i18n';
import { runCaseValidation } from '@/lib/dossia/validationEngine';
import { DocumentType, FieldStatus } from '@/lib/dossia/types';
import { SemanticStatus, SimulationDisclosure, SyntheticDocumentCanvas } from './SharedUI';

const PIPELINE_STEPS = [
  { fr: 'Téléversement', en: 'Upload' },
  { fr: 'Classification', en: 'Classification' },
  { fr: 'OCR', en: 'OCR' },
  { fr: 'Extraction structurée', en: 'Structured Extraction' },
  { fr: 'Validation', en: 'Validation' },
  { fr: 'Anomalies', en: 'Findings' },
  { fr: 'Revue humaine', en: 'Human Review' },
];

export function DocumentIntelligenceView() {
  const {
    locale,
    activeOrgId,
    selectedDocumentId,
    demoClockDate,
    cases,
    clients,
    documents,
    findings,
    rules,
    navigate,
    correctExtractedField,
    addManualExtractedField,
    updateDocumentType,
    updateDocumentStatus,
    rerunDocumentPipeline,
  } = useDossiaStore();

  const orgDocs = useMemo(
    () => documents.filter((d) => d.orgId === activeOrgId),
    [documents, activeOrgId]
  );

  const activeDoc =
    orgDocs.find((d) => d.id === selectedDocumentId) ||
    orgDocs.find((d) => d.id === 'DOC-DEMO-FAC-001') ||
    orgDocs[0];

  const [zoom, setZoom] = useState(88);
  const [activeFieldKey, setActiveFieldKey] = useState<string | null>(null);
  const [editingKey, setEditingKey] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');
  const [editReason, setEditReason] = useState('');
  const [pipelineRunning, setPipelineRunning] = useState(false);

  // Manual field add for unknown uploads
  const [newFieldLabel, setNewFieldLabel] = useState('');
  const [newFieldVal, setNewFieldVal] = useState('');

  const parentCase = cases.find((c) => c.id === activeDoc?.caseId);
  const client = clients.find((cl) => cl.id === parentCase?.clientId);
  const docFindings = findings.filter((f) => f.documentId === activeDoc?.id);

  const negativeControls = useMemo(() => {
    if (!parentCase || !activeDoc) return [];
    const caseDocs = documents.filter((d) => d.caseId === parentCase.id);
    const outcome = runCaseValidation(
      parentCase,
      client,
      caseDocs,
      rules,
      findings.filter((f) => f.caseId === parentCase.id),
      demoClockDate
    );
    return outcome.negativeControls.filter((nc) => nc.documentId === activeDoc.id);
  }, [parentCase, activeDoc, documents, client, rules, findings, demoClockDate]);

  if (!activeDoc) {
    return (
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-8 text-center text-sm text-[#64748B]">
        {tr(locale, 'Aucun document disponible dans cette organisation.', 'No documents available in this organization.')}
      </div>
    );
  }

  const handleRerun = () => {
    setPipelineRunning(true);
    window.setTimeout(() => {
      rerunDocumentPipeline(activeDoc.id);
      setPipelineRunning(false);
    }, 550);
  };

  const handleSaveCorrection = (key: string) => {
    if (!editReason.trim()) return;
    correctExtractedField(activeDoc.id, key, editValue, editReason.trim());
    setEditingKey(null);
    setEditReason('');
  };

  const fieldStatusLabel = (st: FieldStatus) => {
    const map: Record<FieldStatus, { fr: string; en: string; tone: 'success' | 'warning' | 'critical' | 'primary' }> = {
      verified: { fr: 'Vérifié', en: 'Verified', tone: 'success' },
      manually_corrected: { fr: 'Corrigé manuellement', en: 'Manually Verified', tone: 'primary' },
      uncertain: { fr: 'Incertain', en: 'Uncertain', tone: 'warning' },
      low_confidence: { fr: 'Confiance faible', en: 'Low Confidence', tone: 'critical' },
      missing: { fr: 'Manquant', en: 'Missing', tone: 'critical' },
      unreadable: { fr: 'Illisible', en: 'Unreadable', tone: 'critical' },
    };
    return map[st];
  };

  const allCorrections = activeDoc.extractedFields.flatMap((f) =>
    f.corrections.map((c) => ({ ...c, fieldLabel: locale === 'fr' ? f.labelFr : f.labelEn }))
  );

  return (
    <div className="space-y-4">
      {/* Top Toolbar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h1 className="text-xl font-bold text-[#172033]">
              {tr(locale, 'Intelligence Documentaire IA (Simulée)', 'AI Document Intelligence (Simulated)')}
            </h1>
            <p className="text-xs text-[#64748B]">
              {tr(
                locale,
                'Original préservé à gauche · Extraction structurée, zones sources, corrections auditées et revalidation déterministe à droite.',
                'Preserved original on the left · Structured extraction, source regions, audited manual corrections, and deterministic revalidation on the right.'
              )}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              aria-label={tr(locale, 'Sélectionner un document', 'Select document')}
              value={activeDoc.id}
              onChange={(e) => {
                setActiveFieldKey(null);
                setEditingKey(null);
                navigate('intelligence', e.target.value);
              }}
              className="px-3 py-2 text-xs font-medium border border-[#E2E8F0] rounded-lg bg-[#F6F8FB] max-w-[300px]"
            >
              {orgDocs.map((d) => (
                <option key={d.id} value={d.id}>
                  {d.caseId} — {d.fileName}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={handleRerun}
              disabled={pipelineRunning}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg whitespace-nowrap disabled:opacity-60"
            >
              <Play className="w-3.5 h-3.5" />
              {pipelineRunning
                ? tr(locale, 'Pipeline en cours...', 'Running pipeline...')
                : tr(locale, 'Relancer pipeline simulé', 'Rerun Simulated Pipeline')}
            </button>
          </div>
        </div>

        {/* 7-Stage Pipeline Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2 pt-2 border-t border-[#E2E8F0]">
          {PIPELINE_STEPS.map((st, idx) => {
            const done = idx <= activeDoc.pipelineStage;
            return (
              <div
                key={st.en}
                className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-semibold flex items-center justify-between ${
                  done
                    ? 'bg-[#0D9488]/8 border-[#0D9488]/30 text-[#0D9488]'
                    : 'bg-[#F8FAFC] border-[#E2E8F0] text-[#64748B]'
                }`}
              >
                <span className="truncate">
                  {idx + 1}. {locale === 'fr' ? st.fr : st.en}
                </span>
                {done && <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />}
              </div>
            );
          })}
        </div>
      </div>

      {/* Split-Screen Workbench */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* LEFT PANEL: Original Preserved Document Viewer */}
        <div className="xl:col-span-6 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden flex flex-col">
          <div className="px-4 py-3 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2 bg-[#F8FAFC]">
            <div className="text-xs">
              <p className="font-bold text-[#172033]">{activeDoc.fileName}</p>
              <p className="text-[11px] text-[#64748B] font-mono">
                {tr(locale, 'Original immuable', 'Immutable Original')} · v{activeDoc.version} · Page 1/{activeDoc.pages}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setZoom((z) => Math.max(60, z - 12))}
                className="p-1.5 bg-white border border-[#E2E8F0] rounded hover:bg-[#F6F8FB]"
                aria-label="Zoom out"
              >
                <ZoomOut className="w-3.5 h-3.5" />
              </button>
              <span className="font-mono text-xs w-10 text-center">{zoom}%</span>
              <button
                type="button"
                onClick={() => setZoom((z) => Math.min(125, z + 12))}
                className="p-1.5 bg-white border border-[#E2E8F0] rounded hover:bg-[#F6F8FB]"
                aria-label="Zoom in"
              >
                <ZoomIn className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setActiveFieldKey(null)}
                className="p-1.5 bg-white border border-[#E2E8F0] rounded hover:bg-[#F6F8FB]"
                title={tr(locale, 'Effacer la surbrillance', 'Clear highlight')}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="bg-[#EEF2F7] p-5 overflow-auto max-h-[780px] flex justify-center">
            <SyntheticDocumentCanvas
              doc={activeDoc}
              zoom={zoom}
              activeFieldKey={activeFieldKey}
              onSelectField={(key) => setActiveFieldKey(key)}
              locale={locale}
            />
          </div>

          <div className="px-4 py-2.5 border-t border-[#E2E8F0] bg-[#F8FAFC] text-[11px] text-[#64748B] flex flex-wrap justify-between gap-2">
            <span>
              {tr(locale, 'Cliquez sur une zone encadrée ou un champ à droite pour surligner la source.', 'Click a highlighted region or field on the right to inspect its source.')}
            </span>
            <span className="font-mono">{activeDoc.modelVersion}</span>
          </div>
        </div>

        {/* RIGHT PANEL: Classification, Extracted Fields, Corrections, Findings & History */}
        <div className="xl:col-span-6 space-y-4">
          {!activeDoc.isSyntheticKnown && (
            <SimulationDisclosure
              locale={locale}
              textFr="Document téléversé inconnu : DOSSIA n’invente aucun résultat IA factice. Saisissez ou vérifiez les champs manuellement ci-dessous pour déclencher la validation déterministe."
              textEn="Unknown uploaded document: DOSSIA does not fabricate AI results. Enter or verify fields manually below to trigger deterministic validation."
            />
          )}

          {/* Classification & Reviewer Decision Header */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs">
              <span className="font-semibold text-[#64748B]">
                {tr(locale, 'Type :', 'Type:')}
              </span>
              <select
                value={activeDoc.docType}
                onChange={(e) => updateDocumentType(activeDoc.id, e.target.value as DocumentType)}
                className="px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-[#F6F8FB] font-semibold text-[#172033]"
              >
                {(Object.keys(DOC_TYPE_LABELS) as DocumentType[]).map((dt) => (
                  <option key={dt} value={dt}>
                    {DOC_TYPE_LABELS[dt][locale]}
                  </option>
                ))}
              </select>
              <span className="text-[#CBD5E1]">·</span>
              <span className="font-semibold text-[#172033]">
                {DOC_STATUS_LABELS[activeDoc.status][locale]}
              </span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => updateDocumentStatus(activeDoc.id, 'validated', 'Validé par le réviseur')}
                className="px-3 py-1.5 text-xs font-semibold text-[#16A34A] border border-[#16A34A]/30 rounded-lg hover:bg-[#16A34A]/5"
              >
                {tr(locale, 'Valider la pièce', 'Validate Doc')}
              </button>
              <button
                type="button"
                onClick={() => updateDocumentStatus(activeDoc.id, 'rejected', 'Rejeté lors de l’analyse')}
                className="px-3 py-1.5 text-xs font-semibold text-[#DC2626] border border-[#DC2626]/30 rounded-lg hover:bg-[#DC2626]/5"
              >
                {tr(locale, 'Rejeter', 'Reject')}
              </button>
              <button
                type="button"
                onClick={() => navigate('case_detail', activeDoc.caseId)}
                className="px-3 py-1.5 text-xs font-semibold text-[#2563EB] border border-[#E2E8F0] rounded-lg hover:bg-[#F6F8FB]"
              >
                {activeDoc.caseId}
              </button>
            </div>
          </div>

          {/* Extracted Fields Table with Inline Audited Correction */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <div className="px-4 py-3 border-b border-[#E2E8F0] flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#172033]">
                {tr(locale, 'Champs extraits & Corrections manuelles', 'Extracted Fields & Manual Corrections')}
              </h2>
              <span className="text-[11px] text-[#64748B]">
                {tr(locale, 'Original préservé · Revalidation auto', 'Original preserved · Auto-revalidation')}
              </span>
            </div>

            <div className="divide-y divide-[#E2E8F0]">
              {activeDoc.extractedFields.map((f) => {
                const stInfo = fieldStatusLabel(f.status);
                const isSelected = activeFieldKey === f.key;
                const isEditing = editingKey === f.key;
                return (
                  <div
                    key={f.key}
                    onClick={() => setActiveFieldKey(f.key)}
                    className={`p-3.5 text-xs transition-colors cursor-pointer ${
                      isSelected ? 'bg-[#2563EB]/5' : 'hover:bg-[#F6F8FB]'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-[#172033]">
                            {locale === 'fr' ? f.labelFr : f.labelEn}
                          </span>
                          <span className="font-mono text-[11px] text-[#64748B]">
                            p.{f.sourcePage}
                          </span>
                          <span className="text-[#CBD5E1]">·</span>
                          <SemanticStatus
                            tone={stInfo.tone}
                            label={locale === 'fr' ? stInfo.fr : stInfo.en}
                          />
                        </div>
                        <div className="mt-1 flex flex-wrap items-center gap-2">
                          <span className="font-mono font-bold text-sm text-[#14263D]">
                            {f.currentValue || tr(locale, '(vide — saisie requise)', '(empty — entry required)')}
                          </span>
                          {f.currentValue !== f.originalValue && (
                            <span className="font-mono text-[11px] text-[#64748B] line-through">
                              {tr(locale, 'Original : ', 'Original: ')}
                              {f.originalValue || '(vide)'}
                            </span>
                          )}
                        </div>
                      </div>

                      <div className="flex items-center gap-2.5 shrink-0">
                        <span
                          className={`font-mono text-xs font-semibold ${
                            f.confidence >= 90
                              ? 'text-[#16A34A]'
                              : f.confidence >= 80
                              ? 'text-[#D97706]'
                              : 'text-[#DC2626]'
                          }`}
                        >
                          {f.confidence}%
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setEditingKey(f.key);
                            setEditValue(f.currentValue);
                            setEditReason('');
                          }}
                          className="p-1.5 text-[#64748B] hover:text-[#2563EB] border border-[#E2E8F0] rounded-md bg-white"
                          title={tr(locale, 'Corriger ce champ', 'Correct this field')}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {isEditing && (
                      <div
                        onClick={(e) => e.stopPropagation()}
                        className="mt-3 p-3 bg-white border border-[#2563EB]/40 rounded-lg space-y-2.5"
                      >
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                          <div>
                            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                              {tr(locale, 'Nouvelle valeur vérifiée', 'New verified value')}
                            </label>
                            <input
                              value={editValue}
                              onChange={(e) => setEditValue(e.target.value)}
                              className="w-full px-2.5 py-1.5 font-mono text-xs border border-[#E2E8F0] rounded"
                            />
                          </div>
                          <div>
                            <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                              {tr(locale, 'Motif de correction (obligatoire) *', 'Correction reason (required) *')}
                            </label>
                            <input
                              value={editReason}
                              onChange={(e) => setEditReason(e.target.value)}
                              placeholder={tr(locale, 'Ex : Facture rectificative reçue', 'E.g., Corrected invoice received')}
                              className="w-full px-2.5 py-1.5 text-xs border border-[#E2E8F0] rounded"
                            />
                          </div>
                        </div>
                        <div className="flex justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => setEditingKey(null)}
                            className="px-3 py-1 text-xs border border-[#E2E8F0] rounded"
                          >
                            {tr(locale, 'Annuler', 'Cancel')}
                          </button>
                          <button
                            type="button"
                            disabled={!editReason.trim()}
                            onClick={() => handleSaveCorrection(f.key)}
                            className="px-3 py-1 text-xs font-semibold text-white bg-[#2563EB] rounded disabled:opacity-40"
                          >
                            {tr(locale, 'Enregistrer & Revalider', 'Save & Revalidate')}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Add manual field for unknown documents */}
            {!activeDoc.isSyntheticKnown && (
              <div className="p-3.5 bg-[#F8FAFC] border-t border-[#E2E8F0] flex flex-wrap items-center gap-2 text-xs">
                <input
                  value={newFieldLabel}
                  onChange={(e) => setNewFieldLabel(e.target.value)}
                  placeholder={tr(locale, 'Libellé du champ manuel', 'Manual field label')}
                  className="flex-1 min-w-[140px] px-2.5 py-1.5 border border-[#E2E8F0] rounded bg-white"
                />
                <input
                  value={newFieldVal}
                  onChange={(e) => setNewFieldVal(e.target.value)}
                  placeholder={tr(locale, 'Valeur', 'Value')}
                  className="flex-1 min-w-[120px] px-2.5 py-1.5 font-mono border border-[#E2E8F0] rounded bg-white"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!newFieldLabel.trim()) return;
                    addManualExtractedField(activeDoc.id, {
                      key: `manual_${Date.now()}`,
                      labelFr: newFieldLabel.trim(),
                      labelEn: newFieldLabel.trim(),
                      originalValue: newFieldVal.trim(),
                      currentValue: newFieldVal.trim(),
                      confidence: 100,
                      status: 'manually_corrected',
                      sourcePage: 1,
                    });
                    setNewFieldLabel('');
                    setNewFieldVal('');
                  }}
                  className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-white bg-[#14263D] rounded"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {tr(locale, 'Ajouter', 'Add')}
                </button>
              </div>
            )}
          </div>

          {/* Linked Findings & Negative Controls */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-3">
            <h3 className="text-sm font-bold text-[#172033]">
              {tr(locale, 'Anomalies & Contrôles liés à cette pièce', 'Document Findings & Passed Controls')}
            </h3>
            {docFindings.map((f) => (
              <div
                key={f.id}
                className="p-3 bg-[#DC2626]/5 border border-[#DC2626]/25 rounded-lg text-xs space-y-1"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono font-bold text-[#DC2626] flex items-center gap-1.5">
                    <AlertTriangle className="w-3.5 h-3.5" />
                    {f.id} · {locale === 'fr' ? f.titleFr : f.titleEn}
                  </span>
                  <span className="font-mono text-[11px] text-[#64748B]">{f.ruleId}</span>
                </div>
                <p className="text-[#172033]">{f.discrepancyText}</p>
              </div>
            ))}
            {negativeControls.map((nc) => (
              <div
                key={nc.id}
                className="p-2.5 bg-[#16A34A]/5 border border-[#16A34A]/25 rounded-lg text-xs"
              >
                <span className="font-semibold text-[#16A34A]">
                  ✓ {locale === 'fr' ? nc.labelFr : nc.labelEn}
                </span>
                <p className="font-mono text-[11px] text-[#64748B] mt-0.5">{nc.detail}</p>
              </div>
            ))}
            {docFindings.length === 0 && negativeControls.length === 0 && (
              <p className="text-xs text-[#64748B]">
                {tr(locale, 'Aucune anomalie liée à ce document.', 'No findings linked to this document.')}
              </p>
            )}
          </div>

          {/* Extraction & Correction History */}
          {allCorrections.length > 0 && (
            <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 space-y-2.5">
              <h3 className="text-sm font-bold text-[#172033] flex items-center gap-1.5">
                <History className="w-4 h-4 text-[#2563EB]" />
                {tr(locale, 'Historique des corrections manuelles', 'Manual Correction History')}
              </h3>
              {allCorrections.map((c, idx) => (
                <div key={idx} className="p-2.5 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg text-xs">
                  <div className="flex justify-between">
                    <span className="font-semibold text-[#172033]">{c.fieldLabel}</span>
                    <span className="font-mono text-[11px] text-[#64748B]">
                      {formatDateTimeFR(c.timestamp)}
                    </span>
                  </div>
                  <p className="font-mono text-[11px] mt-0.5">
                    {c.previousValue} → <span className="font-bold text-[#2563EB]">{c.newValue}</span>
                  </p>
                  <p className="text-[11px] text-[#64748B] mt-0.5">
                    {c.actorName} — {c.reason}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
