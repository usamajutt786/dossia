'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  Calendar,
  CheckCircle2,
  Play,
  RotateCcw,
  Sparkles,
  Users,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import { formatDateFR, ROLE_LABELS, tr } from '@/lib/dossia/i18n';
import { NavRoute, UserRole } from '@/lib/dossia/types';
import { ConfirmModal } from './SharedUI';

export function DemoCenterView() {
  const {
    locale,
    activeOrgId,
    activeRole,
    demoClockDate,
    organizations,
    clients,
    cases,
    documents,
    findings,
    evidenceRequests,
    tasks,
    staff,
    switchOrganization,
    switchRole,
    setDemoClockDate,
    loadDemoVatScenario,
    resetAllDemoData,
    navigate,
  } = useDossiaStore();

  const [resetConfirmOpen, setResetConfirmOpen] = useState(false);

  const walkthroughSteps: {
    step: number;
    titleFr: string;
    titleEn: string;
    descFr: string;
    descEn: string;
    route: NavRoute;
    targetId?: string;
  }[] = [
    {
      step: 1,
      titleFr: 'Charger le dossier de démonstration TVA (DEMO-VAT-001)',
      titleEn: 'Load Mandatory French VAT Demo Case (DEMO-VAT-001)',
      descFr: 'Date de référence 08/12/2026 : Facture FAC-DEMO-001 (1 000 € HT, TVA imprimée 180 €), Paiement PAY-DEMO-001 (1 100 €), Attestation CERT-DEMO-001 expirée + ID DEMO-CLIENT-002, Lettre de mission manquante.',
      descEn: 'Ref date 08/12/2026: Invoice FAC-DEMO-001 (€1,000 HT, €180 VAT), Payment PAY-DEMO-001 (€1,100), Expired/mismatched CERT-DEMO-001, missing Engagement Letter.',
      route: 'case_detail',
      targetId: 'DEMO-VAT-001',
    },
    {
      step: 2,
      titleFr: 'Inspecter l’extraction IA & corriger la TVA sur la facture originale',
      titleEn: 'Inspect Split-Screen AI Extraction & Correct VAT Field',
      descFr: 'Examinez les zones sources surlignées sur FAC-DEMO-001, corrigez manuellement la TVA de 180 € à 200 € avec motif : l’original reste préservé et F01 se revalide instantanément.',
      descEn: 'Inspect highlighted source bounding boxes on FAC-DEMO-001, manually correct VAT from €180 to €200 with reason: original is preserved and F01 revalidates immediately.',
      route: 'intelligence',
      targetId: 'DOC-DEMO-FAC-001',
    },
    {
      step: 3,
      titleFr: 'Tester la protection anti-doublon SHA-256',
      titleEn: 'Test SHA-256 Duplicate Protection',
      descFr: 'Dans Documents ou le dossier, cliquez « Simuler doublon facture » : le doublon est bloqué et n’augmente jamais les montants HT/TTC, compteurs de pièces ni anomalies.',
      descEn: 'In Documents or Case view, click "Test Duplicate Invoice": duplicate is flagged and never inflates totals, evidence counts, or findings.',
      route: 'documents',
    },
    {
      step: 4,
      titleFr: 'Soumettre la lettre de mission manquante & l’attestation renouvelée côté Portail Client',
      titleEn: 'Submit Missing Engagement Letter & Renewed Certificate in Client Portal',
      descFr: 'Déposez les pièces depuis le portail client : inventaire, checklist, demande de pièce, anomalies F03/F04/F05, relances, tableau de bord et piste d’audit se mettent à jour ensemble.',
      descEn: 'Submit documents from the Client Portal: inventory, checklist, evidence requests, F03/F04/F05 findings, reminders, dashboard, and audit trail update together.',
      route: 'client_portal',
    },
    {
      step: 5,
      titleFr: 'Gérer exceptions justifiées, visa réviseur, approbation & export rapport',
      titleEn: 'Manage Justified Exceptions, Reviewer Sign-Off, Approval & Report Export',
      descFr: 'Constatez le blocage automatique de l’approbation tant que les conditions ne sont pas réunies, apposez le visa réviseur, approuvez et exportez le rapport CSV/JSON/PDF.',
      descEn: 'Verify automatic approval blocking, record reviewer sign-off, approve the case, and export CSV/JSON/PDF audit reports.',
      route: 'validation_queue',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            {tr(locale, 'Centre de Démonstration & Pilotage de Scénarios', 'Demo Center & Guided Walkthroughs')}
          </h1>
          <p className="text-sm text-[#64748B]">
            {tr(
              locale,
              'Contrôlez les rôles, organisations, l’horloge de démonstration et réinitialisez les données synthétiques persistées en LocalStorage.',
              'Switch roles, organizations, control the demo clock, and reset LocalStorage synthetic scenarios.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={loadDemoVatScenario}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg whitespace-nowrap"
          >
            <Play className="w-3.5 h-3.5" />
            {tr(locale, 'Charger le dossier de démonstration', 'Load Demo Case (DEMO-VAT-001)')}
          </button>
          <button
            type="button"
            onClick={() => setResetConfirmOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#DC2626] bg-white border border-[#DC2626]/30 hover:bg-[#DC2626]/5 rounded-lg whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            {tr(locale, 'Réinitialisation complète', 'Full Factory Reset')}
          </button>
        </div>
      </div>

      {/* Live Synthetic Ecosystem Scale */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3 text-xs">
        {[
          [tr(locale, 'Organisations', 'Orgs'), organizations.length],
          [tr(locale, 'Équipe', 'Staff'), staff.length],
          [tr(locale, 'Clients', 'Clients'), clients.length],
          [tr(locale, 'Dossiers', 'Cases'), cases.length],
          [tr(locale, 'Documents', 'Docs'), documents.length],
          [tr(locale, 'Anomalies', 'Findings'), findings.length],
          [tr(locale, 'Demandes', 'Requests'), evidenceRequests.length],
          [tr(locale, 'Tâches', 'Tasks'), tasks.length],
        ].map(([lbl, count]) => (
          <div key={String(lbl)} className="bg-white border border-[#E2E8F0] rounded-xl p-3.5">
            <p className="text-[#64748B]">{lbl}</p>
            <p className="text-xl font-bold font-mono tabular-nums text-[#14263D] mt-0.5">
              {count}
            </p>
          </div>
        ))}
      </div>

      {/* Interactive Controls: Organization, Role, Demo Clock */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 text-xs">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
            <Building2 className="w-4 h-4 text-[#2563EB]" />
            {tr(locale, 'Changer d’organisation (3 cabinets isolés)', 'Switch Organization (3 Isolated Firms)')}
          </h2>
          <div className="space-y-2">
            {organizations.map((org) => (
              <button
                key={org.id}
                type="button"
                onClick={() => switchOrganization(org.id)}
                className={`w-full p-3 rounded-lg border text-left transition-colors ${
                  activeOrgId === org.id
                    ? 'border-[#2563EB] bg-[#2563EB]/5'
                    : 'border-[#E2E8F0] hover:bg-[#F6F8FB]'
                }`}
              >
                <p className="font-bold text-[#172033]">{org.name}</p>
                <p className="text-[11px] text-[#64748B]">{org.sector} · {org.city}</p>
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
          <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
            <Users className="w-4 h-4 text-[#0D9488]" />
            {tr(locale, 'Changer de rôle de démonstration (5 rôles)', 'Switch Demo Role (5 Roles)')}
          </h2>
          <div className="space-y-2">
            {(Object.keys(ROLE_LABELS) as UserRole[]).map((role) => (
              <button
                key={role}
                type="button"
                onClick={() => switchRole(role)}
                className={`w-full px-3 py-2.5 rounded-lg border text-left flex items-center justify-between transition-colors ${
                  activeRole === role
                    ? 'border-[#0D9488] bg-[#0D9488]/8 font-bold text-[#14263D]'
                    : 'border-[#E2E8F0] hover:bg-[#F6F8FB] text-[#172033]'
                }`}
              >
                <span>{ROLE_LABELS[role][locale]}</span>
                {activeRole === role && <CheckCircle2 className="w-4 h-4 text-[#0D9488]" />}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
          <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#D97706]" />
            {tr(locale, 'Horloge de démonstration (Europe/Paris)', 'Demo Reference Clock (Europe/Paris)')}
          </h2>
          <p className="text-[#64748B] leading-relaxed">
            {tr(
              locale,
              'Date actuelle de référence : ' +
                formatDateFR(demoClockDate) +
                '. Modifier cette date recalcule dynamiquement les attestations expirées, échéances dépassées et relances.',
              'Current reference date: ' +
                formatDateFR(demoClockDate) +
                '. Adjusting this date dynamically recalculates expired certificates, overdue deadlines, and reminders.'
            )}
          </p>
          <input
            type="date"
            value={demoClockDate}
            onChange={(e) => setDemoClockDate(e.target.value)}
            className="w-full px-3 py-2 font-mono text-sm border border-[#E2E8F0] rounded-lg"
          />
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setDemoClockDate('2026-12-08')}
              className="px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg font-mono hover:bg-[#F6F8FB]"
            >
              08/12/2026 (Défaut)
            </button>
            <button
              type="button"
              onClick={() => setDemoClockDate('2026-11-25')}
              className="px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg font-mono hover:bg-[#F6F8FB]"
            >
              25/11/2026 (Avant exp.)
            </button>
            <button
              type="button"
              onClick={() => setDemoClockDate('2026-12-20')}
              className="px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg font-mono hover:bg-[#F6F8FB]"
            >
              20/12/2026 (Échu)
            </button>
          </div>
        </div>
      </div>

      {/* Guided End-to-End Walkthrough */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-[#2563EB]" />
          <h2 className="text-base font-bold text-[#172033]">
            {tr(locale, 'Parcours guidé bout en bout (Cas TVA France DEMO-VAT-001)', 'Guided End-to-End Walkthrough (French VAT Case DEMO-VAT-001)')}
          </h2>
        </div>

        <div className="space-y-3">
          {walkthroughSteps.map((s) => (
            <div
              key={s.step}
              className="p-4 border border-[#E2E8F0] rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#2563EB] transition-colors"
            >
              <div className="flex items-start gap-3">
                <span className="w-7 h-7 rounded-lg bg-[#14263D] text-white font-mono text-xs font-bold flex items-center justify-center shrink-0 mt-0.5">
                  0{s.step}
                </span>
                <div>
                  <p className="text-sm font-bold text-[#172033]">
                    {locale === 'fr' ? s.titleFr : s.titleEn}
                  </p>
                  <p className="text-xs text-[#64748B] mt-0.5 leading-relaxed">
                    {locale === 'fr' ? s.descFr : s.descEn}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() =>
                  s.step === 1
                    ? loadDemoVatScenario()
                    : navigate(s.route, s.targetId)
                }
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#2563EB] border border-[#2563EB]/30 rounded-lg hover:bg-[#2563EB]/5 whitespace-nowrap shrink-0"
              >
                {tr(locale, 'Ouvrir', 'Launch')}
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <ConfirmModal
        open={resetConfirmOpen}
        danger
        title={tr(locale, 'Réinitialiser toutes les données de démonstration ?', 'Reset all demo data?')}
        message={tr(
          locale,
          'Toutes vos modifications locales (clients créés, corrections manuelles, approbations, pièces téléversées) seront effacées et remplacées par le jeu synthétique initial.',
          'All local changes (created clients, manual corrections, approvals, uploaded files) will be cleared and restored to the initial synthetic dataset.'
        )}
        confirmLabel={tr(locale, 'Oui, réinitialiser', 'Yes, Reset Everything')}
        cancelLabel={tr(locale, 'Annuler', 'Cancel')}
        onCancel={() => setResetConfirmOpen(false)}
        onConfirm={() => {
          resetAllDemoData();
          setResetConfirmOpen(false);
        }}
      />
    </div>
  );
}
