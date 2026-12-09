'use client';

import React, { useState } from 'react';
import {
  Building2,
  CheckCircle2,
  CreditCard,
  Eye,
  Lock,
  Printer,
  ShieldAlert,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import { formatCurrency, formatDateFR, formatDateTimeFR, tr } from '@/lib/dossia/i18n';
import { BillingInvoice, Organization } from '@/lib/dossia/types';
import { SimulationDisclosure } from './SharedUI';

export function SubscriptionPlatformView({
  mode,
}: {
  mode: 'subscription' | 'platform_admin';
}) {
  const {
    locale,
    activeOrgId,
    activeRole,
    organizations,
    cases,
    documents,
    clients,
    billingInvoices,
    supportRequests,
    changeSubscriptionPlan,
    requestSupportAccess,
    approveSupportAccess,
    revokeSupportAccess,
    switchOrganization,
  } = useDossiaStore();

  const [invoiceModal, setInvoiceModal] = useState<BillingInvoice | null>(null);
  const [targetSupportOrg, setTargetSupportOrg] = useState(organizations[0]?.id || 'org-horizon');
  const [supportJustif, setSupportJustif] = useState('');
  const [supportMinutes, setSupportMinutes] = useState(30);

  const org = organizations.find((o) => o.id === activeOrgId) || organizations[0];
  const orgDocs = documents.filter((d) => d.orgId === activeOrgId);
  const usedPages = orgDocs.reduce((s, d) => s + d.pages, 0) * 18; // scaled monthly illustrative usage
  const usedStorageMb = Math.round(
    (orgDocs.reduce((s, d) => s + d.sizeBytes, 0) / (1024 * 1024)) * 25
  );
  const orgInvoices = billingInvoices.filter((inv) => inv.orgId === activeOrgId);

  const plans: {
    id: Organization['plan'];
    name: string;
    audienceFr: string;
    audienceEn: string;
    priceHt: number;
    pages: number;
    storageGb: number;
  }[] = [
    {
      id: 'essentiel',
      name: 'Essentiel',
      audienceFr: 'Pour cabinets indépendants (jusqu’à 5 utilisateurs)',
      audienceEn: 'For boutique firms (up to 5 users)',
      priceHt: 290,
      pages: 2000,
      storageGb: 10,
    },
    {
      id: 'cabinet_pro',
      name: 'Cabinet Pro',
      audienceFr: 'Pour cabinets pluridisciplinaires en croissance',
      audienceEn: 'For growing multi-disciplinary firms',
      priceHt: 590,
      pages: 5000,
      storageGb: 25,
    },
    {
      id: 'entreprise',
      name: 'Entreprise',
      audienceFr: 'Pour réseaux, multi-sites & volumes élevés',
      audienceEn: 'For multi-office networks & high volumes',
      priceHt: 1290,
      pages: 15000,
      storageGb: 100,
    },
  ];

  if (mode === 'subscription') {
    const pagePct = Math.min(100, Math.round((usedPages / (org.monthlyPageQuota || 1)) * 100));
    const storPct = Math.min(100, Math.round((usedStorageMb / (org.storageQuotaMb || 1)) * 100));

    return (
      <div className="space-y-5">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            {tr(locale, 'Abonnement, Quotas & Facturation (Simulé)', 'Subscription, Quotas & Billing (Simulated)')}
          </h1>
          <p className="text-sm text-[#64748B]">
            {org.name} · {tr(locale, 'Aucune facturation ni paiement réel.', 'No real billing or payment processing.')}
          </p>
        </div>

        <SimulationDisclosure
          locale={locale}
          textFr="Module de gestion d’abonnement simulé côté front-end. Les changements de forfait mettent à jour les quotas localement et génèrent une facture d’aperçu fictive."
          textEn="Simulated front-end subscription management. Plan changes update quotas locally and create a synthetic invoice preview."
        />

        {/* Quota Usage Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="font-semibold text-[#64748B]">
                {tr(locale, 'Pages analysées ce mois (illustratif)', 'Pages Processed This Month (Illustrative)')}
              </span>
              <span className="font-mono font-bold text-[#172033]">
                {usedPages} / {org.monthlyPageQuota} ({pagePct}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#EEF2F7] rounded-full overflow-hidden">
              <div className="h-full bg-[#2563EB] rounded-full" style={{ width: `${pagePct}%` }} />
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2.5 text-xs">
            <div className="flex justify-between">
              <span className="font-semibold text-[#64748B]">
                {tr(locale, 'Stockage documentaire (illustratif)', 'Document Storage Usage (Illustrative)')}
              </span>
              <span className="font-mono font-bold text-[#172033]">
                {usedStorageMb} Mo / {org.storageQuotaMb} Mo ({storPct}%)
              </span>
            </div>
            <div className="w-full h-2.5 bg-[#EEF2F7] rounded-full overflow-hidden">
              <div className="h-full bg-[#0D9488] rounded-full" style={{ width: `${storPct}%` }} />
            </div>
          </div>
        </div>

        {/* Editable Plans */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {plans.map((p) => {
            const isCurrent = org.plan === p.id;
            return (
              <div
                key={p.id}
                className={`bg-white border rounded-xl p-5 flex flex-col justify-between gap-4 ${
                  isCurrent ? 'border-[#2563EB] ring-1 ring-[#2563EB]/20' : 'border-[#E2E8F0]'
                }`}
              >
                <div>
                  <p className="text-base font-bold text-[#172033]">{p.name}</p>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    {locale === 'fr' ? p.audienceFr : p.audienceEn}
                  </p>
                  <p className="mt-4 text-2xl font-bold font-mono tabular-nums text-[#14263D]">
                    {formatCurrency(p.priceHt, locale)}
                    <span className="text-xs font-sans font-normal text-[#64748B]"> / mois HT</span>
                  </p>
                  <ul className="mt-4 space-y-1.5 text-xs text-[#172033]">
                    <li>• {p.pages.toLocaleString('fr-FR')} pages OCR/IA / mois</li>
                    <li>• {p.storageGb} Go coffre documentaire UE (proposé)</li>
                    <li>• Portail client & piste d’audit inclus</li>
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={isCurrent}
                  onClick={() => changeSubscriptionPlan(org.id, p.id)}
                  className={`w-full py-2 text-xs font-semibold rounded-lg transition-colors ${
                    isCurrent
                      ? 'bg-[#EEF2F7] text-[#64748B] cursor-default'
                      : 'bg-[#2563EB] hover:bg-[#1D4ED8] text-white'
                  }`}
                >
                  {isCurrent
                    ? tr(locale, 'Forfait actuel', 'Current Plan')
                    : tr(locale, 'Basculer vers ce forfait (simulé)', 'Switch to Plan (Simulated)')}
                </button>
              </div>
            );
          })}
        </div>

        {/* Billing History */}
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-[#2563EB]" />
            <h2 className="text-sm font-bold text-[#172033]">
              {tr(locale, 'Historique de facturation simulé', 'Simulated Billing History')}
            </h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                  <th className="py-2.5 px-4 font-semibold">N° Facture</th>
                  <th className="py-2.5 px-3 font-semibold">{tr(locale, 'Période', 'Period')}</th>
                  <th className="py-2.5 px-3 font-semibold">{tr(locale, 'Forfait', 'Plan')}</th>
                  <th className="py-2.5 px-3 font-semibold text-right">HT</th>
                  <th className="py-2.5 px-3 font-semibold text-right">TVA 20%</th>
                  <th className="py-2.5 px-3 font-semibold text-right">TTC</th>
                  <th className="py-2.5 px-4 font-semibold text-right">{tr(locale, 'Aperçu', 'Preview')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {orgInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-[#F6F8FB]">
                    <td className="py-2.5 px-4 font-mono font-semibold text-[#14263D]">{inv.id}</td>
                    <td className="py-2.5 px-3">{inv.period}</td>
                    <td className="py-2.5 px-3 text-[#64748B]">{inv.planName}</td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {formatCurrency(inv.amountHt, locale)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums">
                      {formatCurrency(inv.vatAmount, locale)}
                    </td>
                    <td className="py-2.5 px-3 text-right font-mono tabular-nums font-bold">
                      {formatCurrency(inv.amountTtc, locale)}
                    </td>
                    <td className="py-2.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setInvoiceModal(inv)}
                        className="inline-flex items-center gap-1 text-[#2563EB] font-semibold hover:underline"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        {tr(locale, 'Voir', 'View')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Invoice Preview Modal */}
        {invoiceModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14263D]/45 p-4">
            <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
                <h3 className="text-sm font-bold text-[#172033]">
                  Facture simulée {invoiceModal.id}
                </h3>
                <button onClick={() => setInvoiceModal(null)} className="text-[#64748B]">
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="space-y-1.5">
                <p className="font-bold text-[#14263D]">DOSSIA SAS (Démonstration)</p>
                <p className="text-[#64748B]">Client : {org.name} (SIRET {org.siret})</p>
                <p className="text-[#64748B]">Date : {formatDateFR(invoiceModal.issueDate)} · Période : {invoiceModal.period}</p>
              </div>
              <div className="p-3 bg-[#F6F8FB] rounded-lg space-y-1 font-mono">
                <div className="flex justify-between">
                  <span>{invoiceModal.planName} (HT)</span>
                  <span>{formatCurrency(invoiceModal.amountHt, locale)}</span>
                </div>
                <div className="flex justify-between text-[#64748B]">
                  <span>TVA (20%)</span>
                  <span>{formatCurrency(invoiceModal.vatAmount, locale)}</span>
                </div>
                <div className="flex justify-between font-bold text-[#14263D] border-t border-[#E2E8F0] pt-1">
                  <span>Total TTC</span>
                  <span>{formatCurrency(invoiceModal.amountTtc, locale)}</span>
                </div>
              </div>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-1 px-3 py-1.5 border border-[#E2E8F0] rounded-lg font-semibold"
                >
                  <Printer className="w-3.5 h-3.5" /> Imprimer
                </button>
                <button
                  type="button"
                  onClick={() => setInvoiceModal(null)}
                  className="px-4 py-1.5 font-semibold text-white bg-[#14263D] rounded-lg"
                >
                  Fermer
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  // PLATFORM ADMIN CONSOLE
  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#172033]">
          {tr(locale, 'Administration Plateforme DOSSIA (Multi-Cabinets)', 'DOSSIA Platform Administration (Multi-Tenant)')}
        </h1>
        <p className="text-sm text-[#64748B]">
          {tr(
            locale,
            'Supervision agrégée des 3 organisations. Les administrateurs plateforme n’ont aucun accès automatique aux pièces confidentielles des cabinets.',
            'Aggregate multi-tenant oversight across all 3 organizations. Platform administrators have zero automatic access to confidential firm documents.'
          )}
        </p>
      </div>

      {/* Zero-Trust Confidentiality Banner */}
      <div className="flex items-start gap-3 p-4 bg-white border border-[#DC2626]/35 rounded-xl text-xs text-[#172033]">
        <Lock className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
        <p>
          <strong>{tr(locale, 'Principe de moindre privilège (Zero-Access par défaut) : ', 'Zero-Access Default Policy: ')}</strong>
          {tr(
            locale,
            'En tant qu’Administrateur Plateforme, seules les métriques opérationnelles agrégées sont visibles. Toute consultation de support exige une demande horodatée avec justification écrite, approbation explicite du cabinet cible, durée limitée et journalisation d’audit.',
            'Platform administrators only view aggregate operational metrics. Support access requires a justified time-limited request, explicit firm administrator approval, and full audit logging.'
          )}
        </p>
      </div>

      {/* Multi-Tenant Organization Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center gap-2">
          <Building2 className="w-4 h-4 text-[#2563EB]" />
          <h2 className="text-sm font-bold text-[#172033]">
            {tr(locale, 'Organisations hébergées (Métriques agrégées uniquement)', 'Hosted Organizations (Aggregate Metrics Only)')}
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                <th className="py-3 px-4 font-semibold">{tr(locale, 'Organisation', 'Organization')}</th>
                <th className="py-3 px-3 font-semibold">{tr(locale, 'Forfait', 'Plan')}</th>
                <th className="py-3 px-3 font-semibold text-right">{tr(locale, 'Clients', 'Clients')}</th>
                <th className="py-3 px-3 font-semibold text-right">{tr(locale, 'Dossiers', 'Cases')}</th>
                <th className="py-3 px-3 font-semibold text-right">{tr(locale, 'Documents', 'Docs')}</th>
                <th className="py-3 px-4 font-semibold text-right">{tr(locale, 'Accès pièces confidentielles', 'Confidential Doc Access')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {organizations.map((o) => {
                const activeGrant = supportRequests.find(
                  (r) => r.targetOrgId === o.id && r.status === 'approved'
                );
                return (
                  <tr key={o.id} className="hover:bg-[#F6F8FB]">
                    <td className="py-3 px-4">
                      <p className="font-bold text-[#172033]">{o.name}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {o.sector} · {o.city}
                      </p>
                    </td>
                    <td className="py-3 px-3 font-mono text-[#2563EB] font-semibold">{o.plan}</td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {clients.filter((c) => c.orgId === o.id).length}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {cases.filter((c) => c.orgId === o.id).length}
                    </td>
                    <td className="py-3 px-3 text-right font-mono tabular-nums">
                      {documents.filter((d) => d.orgId === o.id).length}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      {activeGrant ? (
                        <button
                          type="button"
                          onClick={() => switchOrganization(o.id)}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A] hover:underline"
                        >
                          <ShieldCheck className="w-3.5 h-3.5" />
                          {tr(locale, 'Accès support temporaire actif', 'Temporary Support Active')}
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#DC2626]">
                          <Lock className="w-3.5 h-3.5" />
                          {tr(locale, 'Bloqué (confidentiel)', 'Blocked (Confidential)')}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Restricted Support Access Request Workflow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 text-xs">
          <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-[#D97706]" />
            {tr(locale, 'Demander un accès support temporaire', 'Request Time-Limited Support Access')}
          </h2>
          <div className="space-y-3">
            <div>
              <label className="block font-semibold mb-1">{tr(locale, 'Cabinet cible', 'Target Firm')}</label>
              <select
                value={targetSupportOrg}
                onChange={(e) => setTargetSupportOrg(e.target.value)}
                className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg bg-white"
              >
                {organizations.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">{tr(locale, 'Durée limitée (minutes)', 'Duration limit (minutes)')}</label>
              <select
                value={supportMinutes}
                onChange={(e) => setSupportMinutes(Number(e.target.value))}
                className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg bg-white font-mono"
              >
                <option value={15}>15 min</option>
                <option value={30}>30 min</option>
                <option value={60}>60 min</option>
              </select>
            </div>
            <div>
              <label className="block font-semibold mb-1">
                {tr(locale, 'Justification ticket support obligatoire *', 'Mandatory Support Ticket Justification *')}
              </label>
              <textarea
                rows={3}
                value={supportJustif}
                onChange={(e) => setSupportJustif(e.target.value)}
                placeholder="Ex : Ticket #5104 — Assistance demandée par Claire Moreau sur une règle TVA personnalisée."
                className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <button
              type="button"
              disabled={supportJustif.trim().length < 10}
              onClick={() => {
                requestSupportAccess(targetSupportOrg, supportJustif.trim(), supportMinutes);
                setSupportJustif('');
              }}
              className="w-full py-2 font-semibold text-white bg-[#14263D] hover:bg-[#1E3A5F] rounded-lg disabled:opacity-40"
            >
              {tr(locale, 'Soumettre la demande pour approbation cabinet', 'Submit Request for Firm Approval')}
            </button>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-[#172033]">
            {tr(locale, 'Journal & Approbation des accès support', 'Support Access Requests & Approval Log')}
          </h2>
          <div className="space-y-3">
            {supportRequests.map((req) => (
              <div key={req.id} className="p-3.5 border border-[#E2E8F0] rounded-lg space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono font-bold text-[#2563EB]">{req.id}</span>
                    <span className="mx-1.5 text-[#CBD5E1]">·</span>
                    <span className="font-bold text-[#172033]">{req.targetOrgName}</span>
                    <span className="mx-1.5 text-[#CBD5E1]">·</span>
                    <span className="font-mono text-[#64748B]">{req.durationMinutes} min</span>
                  </div>
                  <span
                    className={`font-semibold ${
                      req.status === 'approved'
                        ? 'text-[#16A34A]'
                        : req.status === 'pending'
                        ? 'text-[#D97706]'
                        : 'text-[#64748B]'
                    }`}
                  >
                    {req.status}
                  </span>
                </div>
                <p className="text-[#172033]">{req.justification}</p>
                <p className="text-[11px] text-[#64748B]">
                  {req.platformAdminName} · {formatDateTimeFR(req.requestedAt)}
                  {req.approvedBy ? ` · Approuvé par ${req.approvedBy}` : ''}
                </p>
                <div className="flex items-center gap-2 pt-1">
                  {req.status === 'pending' && (
                    <button
                      type="button"
                      onClick={() => approveSupportAccess(req.id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-white bg-[#16A34A] rounded-lg"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      {tr(locale, 'Approuver (Simulation Admin Cabinet)', 'Approve (Simulated Firm Admin)')}
                    </button>
                  )}
                  {req.status === 'approved' && (
                    <button
                      type="button"
                      onClick={() => revokeSupportAccess(req.id)}
                      className="px-3 py-1.5 font-semibold text-[#DC2626] border border-[#DC2626]/30 rounded-lg"
                    >
                      {tr(locale, 'Révoquer immédiatement', 'Revoke Immediately')}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
          {activeRole === 'platform_admin' && (
            <p className="text-[11px] text-[#64748B]">
              {tr(
                locale,
                'Note démo : le bouton « Approuver » simule la validation par l’Administrateur du cabinet cible.',
                'Demo note: the Approve button simulates explicit sign-off by the target Firm Administrator.'
              )}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
