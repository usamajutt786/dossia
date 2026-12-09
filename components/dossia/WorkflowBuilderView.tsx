'use client';

import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Copy,
  GitBranch,
  Plus,
  Save,
  Trash2,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import { DOC_TYPE_LABELS, ROLE_LABELS, tr } from '@/lib/dossia/i18n';
import { DocumentType, UserRole, WorkflowTemplate } from '@/lib/dossia/types';

export function WorkflowBuilderView() {
  const {
    locale,
    workflows,
    rules,
    saveWorkflow,
    duplicateWorkflow,
    toggleWorkflowActive,
  } = useDossiaStore();

  const [selectedId, setSelectedId] = useState(workflows[0]?.id || 'wf-vat-fr');
  const currentWf = workflows.find((w) => w.id === selectedId) || workflows[0];
  const [draft, setDraft] = useState<WorkflowTemplate>(currentWf);

  const selectTemplate = (wf: WorkflowTemplate) => {
    setSelectedId(wf.id);
    setDraft(JSON.parse(JSON.stringify(wf)));
  };

  const handleCreateNew = () => {
    const fresh: WorkflowTemplate = {
      id: `wf-custom-${Date.now().toString(36)}`,
      nameFr: 'Nouveau workflow sectoriel',
      nameEn: 'New Sector Workflow',
      sector: 'Conseil financier & Audit',
      descriptionFr: 'Modèle configurable pour tout type de dossier professionnel.',
      descriptionEn: 'Configurable template for any professional advisory case.',
      active: true,
      version: 'v1.0',
      stages: [
        {
          id: 'st-new-1',
          order: 1,
          nameFr: 'Collecte documentaire',
          nameEn: 'Document Collection',
          assigneeRole: 'case_handler',
          slaDays: 3,
          reminderDaysBefore: 1,
          requireApproval: false,
          allowException: false,
        },
        {
          id: 'st-new-2',
          order: 2,
          nameFr: 'Validation & Approbation humaine',
          nameEn: 'Human Review & Approval',
          assigneeRole: 'reviewer',
          slaDays: 2,
          reminderDaysBefore: 1,
          requireApproval: true,
          allowException: true,
        },
      ],
      requiredEvidence: [
        {
          docType: 'supplier_invoice',
          labelFr: 'Pièce justificative principale',
          labelEn: 'Primary supporting document',
          mandatory: true,
        },
      ],
      linkedRuleIds: ['RULE-MISS-01'],
    };
    saveWorkflow(fresh);
    selectTemplate(fresh);
  };

  const moveStage = (idx: number, dir: -1 | 1) => {
    const next = [...draft.stages];
    const target = idx + dir;
    if (target < 0 || target >= next.length) return;
    [next[idx], next[target]] = [next[target], next[idx]];
    setDraft({
      ...draft,
      stages: next.map((s, i) => ({ ...s, order: i + 1 })),
    });
  };

  const addStage = () => {
    setDraft({
      ...draft,
      stages: [
        ...draft.stages,
        {
          id: `st-${Date.now()}`,
          order: draft.stages.length + 1,
          nameFr: 'Nouvelle étape de contrôle',
          nameEn: 'New Control Stage',
          assigneeRole: 'case_handler',
          slaDays: 2,
          reminderDaysBefore: 1,
          requireApproval: false,
          allowException: true,
        },
      ],
    });
  };

  const addEvidence = () => {
    setDraft({
      ...draft,
      requiredEvidence: [
        ...draft.requiredEvidence,
        {
          docType: 'other',
          labelFr: 'Nouvelle pièce justificative',
          labelEn: 'New supporting evidence',
          mandatory: true,
        },
      ],
    });
  };

  const toggleLinkedRule = (ruleId: string) => {
    const has = draft.linkedRuleIds.includes(ruleId);
    setDraft({
      ...draft,
      linkedRuleIds: has
        ? draft.linkedRuleIds.filter((x) => x !== ruleId)
        : [...draft.linkedRuleIds, ruleId],
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            {tr(locale, 'Constructeur de Workflows & Modèles', 'Workflow & Template Builder')}
          </h1>
          <p className="text-sm text-[#64748B]">
            {tr(
              locale,
              'Architecture modulaire multi-secteurs : TVA, fiscalité, financements/CIR, juridique et validité documentaire.',
              'Modular multi-sector architecture: VAT, tax, funding/subsidies, legal review, and document validity.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={handleCreateNew}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          {tr(locale, 'Nouveau modèle', 'New Template')}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Template Selector Sidebar */}
        <div className="lg:col-span-4 space-y-2.5">
          {workflows.map((wf) => (
            <div
              key={wf.id}
              onClick={() => selectTemplate(wf)}
              className={`bg-white border rounded-xl p-4 cursor-pointer transition-colors ${
                draft.id === wf.id ? 'border-[#2563EB] ring-1 ring-[#2563EB]/20' : 'border-[#E2E8F0] hover:border-[#94A3B8]'
              }`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-mono text-[#2563EB] font-semibold">
                    {wf.sector} · {wf.version}
                  </p>
                  <p className="text-sm font-bold text-[#172033] mt-0.5">
                    {locale === 'fr' ? wf.nameFr : wf.nameEn}
                  </p>
                </div>
                <span
                  className={`text-[11px] font-semibold ${
                    wf.active ? 'text-[#16A34A]' : 'text-[#64748B]'
                  }`}
                >
                  {wf.active ? tr(locale, 'Actif', 'Active') : tr(locale, 'Inactif', 'Inactive')}
                </span>
              </div>
              <p className="text-xs text-[#64748B] mt-1.5 line-clamp-2">
                {locale === 'fr' ? wf.descriptionFr : wf.descriptionEn}
              </p>
              <div className="mt-3 pt-2.5 border-t border-[#F1F5F9] flex items-center justify-between text-[11px] text-[#64748B]">
                <span>
                  {wf.stages.length} {tr(locale, 'étapes', 'stages')} · {wf.requiredEvidence.length}{' '}
                  {tr(locale, 'pièces', 'docs')}
                </span>
                <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => duplicateWorkflow(wf.id)}
                    className="hover:text-[#2563EB]"
                    title={tr(locale, 'Dupliquer', 'Duplicate')}
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleWorkflowActive(wf.id)}
                    className="font-semibold text-[#14263D] hover:underline"
                  >
                    {wf.active ? tr(locale, 'Désactiver', 'Disable') : tr(locale, 'Activer', 'Enable')}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Visual Workflow Editor */}
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
            <div className="flex items-center gap-2">
              <GitBranch className="w-5 h-5 text-[#2563EB]" />
              <h2 className="text-base font-bold text-[#172033]">
                {tr(locale, 'Éditeur visuel du modèle', 'Visual Template Editor')}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => saveWorkflow(draft)}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#16A34A] hover:bg-[#15803D] rounded-lg"
            >
              <Save className="w-3.5 h-3.5" />
              {tr(locale, 'Enregistrer le modèle', 'Save Template')}
            </button>
          </div>

          {/* Metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="sm:col-span-2">
              <label className="block font-semibold mb-1">{tr(locale, 'Nom du modèle', 'Template Name')}</label>
              <input
                value={draft.nameFr}
                onChange={(e) => setDraft({ ...draft, nameFr: e.target.value })}
                className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">{tr(locale, 'Secteur professionnel', 'Sector')}</label>
              <input
                value={draft.sector}
                onChange={(e) => setDraft({ ...draft, sector: e.target.value })}
                className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>

          {/* Stages Visual Pipeline */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-[#172033]">
                {tr(locale, '1. Étapes du workflow, SLA, relances & approbations', '1. Workflow Stages, SLAs, Reminders & Approvals')}
              </h3>
              <button
                type="button"
                onClick={addStage}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#2563EB] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                {tr(locale, 'Ajouter une étape', 'Add Stage')}
              </button>
            </div>

            <div className="space-y-2.5">
              {draft.stages.map((st, idx) => (
                <div
                  key={st.id}
                  className="p-3.5 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg space-y-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1">
                      <span className="w-6 h-6 rounded bg-[#14263D] text-white font-mono text-[11px] font-bold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <input
                        value={st.nameFr}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            stages: draft.stages.map((x, i) =>
                              i === idx ? { ...x, nameFr: e.target.value } : x
                            ),
                          })
                        }
                        className="flex-1 px-2.5 py-1.5 bg-white border border-[#E2E8F0] rounded font-semibold"
                      />
                    </div>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => moveStage(idx, -1)}
                        className="p-1 text-[#64748B] hover:text-[#172033]"
                        title="Monter"
                      >
                        <ArrowUp className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => moveStage(idx, 1)}
                        className="p-1 text-[#64748B] hover:text-[#172033]"
                        title="Descendre"
                      >
                        <ArrowDown className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            stages: draft.stages
                              .filter((_, i) => i !== idx)
                              .map((s, i) => ({ ...s, order: i + 1 })),
                          })
                        }
                        className="p-1 text-[#DC2626]"
                        title="Supprimer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pl-8">
                    <div>
                      <label className="text-[11px] text-[#64748B] block">{tr(locale, 'Rôle assigné', 'Assignee Role')}</label>
                      <select
                        value={st.assigneeRole}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            stages: draft.stages.map((x, i) =>
                              i === idx ? { ...x, assigneeRole: e.target.value as UserRole } : x
                            ),
                          })
                        }
                        className="w-full px-2 py-1 bg-white border border-[#E2E8F0] rounded text-[11px]"
                      >
                        <option value="case_handler">{ROLE_LABELS.case_handler[locale]}</option>
                        <option value="reviewer">{ROLE_LABELS.reviewer[locale]}</option>
                        <option value="firm_admin">{ROLE_LABELS.firm_admin[locale]}</option>
                      </select>
                    </div>
                    <div>
                      <label className="text-[11px] text-[#64748B] block">{tr(locale, 'SLA (jours)', 'SLA (days)')}</label>
                      <input
                        type="number"
                        min={1}
                        value={st.slaDays}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            stages: draft.stages.map((x, i) =>
                              i === idx ? { ...x, slaDays: Number(e.target.value) } : x
                            ),
                          })
                        }
                        className="w-full px-2 py-1 font-mono bg-white border border-[#E2E8F0] rounded text-[11px]"
                      />
                    </div>
                    <label className="flex items-center gap-1.5 pt-4">
                      <input
                        type="checkbox"
                        checked={st.requireApproval}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            stages: draft.stages.map((x, i) =>
                              i === idx ? { ...x, requireApproval: e.target.checked } : x
                            ),
                          })
                        }
                      />
                      <span className="text-[11px]">{tr(locale, 'Visa obligatoire', 'Require sign-off')}</span>
                    </label>
                    <label className="flex items-center gap-1.5 pt-4">
                      <input
                        type="checkbox"
                        checked={st.allowException}
                        onChange={(e) =>
                          setDraft({
                            ...draft,
                            stages: draft.stages.map((x, i) =>
                              i === idx ? { ...x, allowException: e.target.checked } : x
                            ),
                          })
                        }
                      />
                      <span className="text-[11px]">{tr(locale, 'Exceptions', 'Exceptions')}</span>
                    </label>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Required Evidence */}
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-[#172033]">
                {tr(locale, '2. Pièces justificatives attendues', '2. Required Evidence Checklist')}
              </h3>
              <button
                type="button"
                onClick={addEvidence}
                className="inline-flex items-center gap-1 font-semibold text-[#2563EB] hover:underline"
              >
                <Plus className="w-3.5 h-3.5" />
                {tr(locale, 'Ajouter une pièce', 'Add Evidence')}
              </button>
            </div>
            {draft.requiredEvidence.map((ev, idx) => (
              <div
                key={idx}
                className="flex flex-wrap items-center gap-2 p-2.5 border border-[#E2E8F0] rounded-lg"
              >
                <select
                  value={ev.docType}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      requiredEvidence: draft.requiredEvidence.map((x, i) =>
                        i === idx ? { ...x, docType: e.target.value as DocumentType } : x
                      ),
                    })
                  }
                  className="px-2 py-1.5 border border-[#E2E8F0] rounded bg-[#F6F8FB]"
                >
                  {(Object.keys(DOC_TYPE_LABELS) as DocumentType[]).map((dt) => (
                    <option key={dt} value={dt}>
                      {DOC_TYPE_LABELS[dt][locale]}
                    </option>
                  ))}
                </select>
                <input
                  value={ev.labelFr}
                  onChange={(e) =>
                    setDraft({
                      ...draft,
                      requiredEvidence: draft.requiredEvidence.map((x, i) =>
                        i === idx ? { ...x, labelFr: e.target.value } : x
                      ),
                    })
                  }
                  className="flex-1 min-w-[160px] px-2.5 py-1.5 border border-[#E2E8F0] rounded"
                />
                <label className="flex items-center gap-1.5">
                  <input
                    type="checkbox"
                    checked={ev.mandatory}
                    onChange={(e) =>
                      setDraft({
                        ...draft,
                        requiredEvidence: draft.requiredEvidence.map((x, i) =>
                          i === idx ? { ...x, mandatory: e.target.checked } : x
                        ),
                      })
                    }
                  />
                  <span>{tr(locale, 'Obligatoire', 'Mandatory')}</span>
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      requiredEvidence: draft.requiredEvidence.filter((_, i) => i !== idx),
                    })
                  }
                  className="p-1 text-[#DC2626]"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>

          {/* Linked Compliance Rules */}
          <div className="space-y-2 text-xs">
            <h3 className="font-bold text-[#172033]">
              {tr(locale, '3. Règles de validation déterministes liées', '3. Linked Deterministic Validation Rules')}
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {rules.map((r) => (
                <label
                  key={r.id}
                  className="flex items-center gap-2 p-2.5 border border-[#E2E8F0] rounded-lg cursor-pointer hover:bg-[#F6F8FB]"
                >
                  <input
                    type="checkbox"
                    checked={draft.linkedRuleIds.includes(r.id)}
                    onChange={() => toggleLinkedRule(r.id)}
                  />
                  <span className="font-mono text-[#2563EB] font-semibold">{r.code}</span>
                  <span className="truncate text-[#172033]">
                    {locale === 'fr' ? r.nameFr : r.nameEn}
                  </span>
                </label>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
