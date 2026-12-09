'use client';

import React, { useMemo, useState } from 'react';
import { AlertTriangle, CheckCircle2, Download, FileSpreadsheet } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { useDossiaStore } from '@/lib/dossia/store';
import { FINDING_STATUS_LABELS, formatCurrency, tr } from '@/lib/dossia/i18n';
import { downloadCsv, downloadJson } from '@/lib/dossia/exportUtils';

export function FinancialExposureView() {
  const { locale, activeOrgId, cases, clients, documents, findings, navigate } = useDossiaStore();
  const [catFilter, setCatFilter] = useState<'all' | 'vat_calculation' | 'payment_reconciliation' | 'financial_arithmetic'>('all');

  const orgCases = cases.filter((c) => c.orgId === activeOrgId);
  const orgDocs = documents.filter((d) => d.orgId === activeOrgId);
  const orgFindings = findings.filter((f) => f.orgId === activeOrgId);

  const activeInvoices = orgDocs.filter(
    (d) =>
      d.docType === 'supplier_invoice' &&
      d.status !== 'duplicate' &&
      d.status !== 'superseded' &&
      d.status !== 'rejected' &&
      d.status !== 'quarantined'
  );
  const excludedDuplicatesCount = orgDocs.filter((d) => d.status === 'duplicate').length;

  const totalDeclaredHt = activeInvoices.reduce((acc, doc) => {
    const val = parseFloat(
      doc.extractedFields.find((f) => f.key === 'amount_ht')?.currentValue || '0'
    );
    return acc + (Number.isFinite(val) ? val : 0);
  }, 0);

  const financialFindings = useMemo(
    () =>
      orgFindings
        .filter((f) => (f.financialAmount ?? 0) > 0)
        .filter((f) => catFilter === 'all' || f.category === catFilter),
    [orgFindings, catFilter]
  );

  const unresolvedExposure = financialFindings
    .filter((f) => f.status !== 'resolved' && f.status !== 'exception_approved')
    .reduce((acc, f) => acc + (f.financialAmount || 0), 0);

  const resolvedDiscrepancies = financialFindings
    .filter((f) => f.status === 'resolved' || f.status === 'exception_approved')
    .reduce((acc, f) => acc + (f.financialAmount || 0), 0);

  const vatTotal = financialFindings
    .filter(
      (f) =>
        f.category === 'vat_calculation' &&
        f.status !== 'resolved' &&
        f.status !== 'exception_approved'
    )
    .reduce((s, f) => s + (f.financialAmount || 0), 0);

  const payTotal = financialFindings
    .filter(
      (f) =>
        f.category === 'payment_reconciliation' &&
        f.status !== 'resolved' &&
        f.status !== 'exception_approved'
    )
    .reduce((s, f) => s + (f.financialAmount || 0), 0);

  // Breakdown by Client for Recharts
  const byClientChart = useMemo(() => {
    const map = new Map<string, { name: string; vat: number; payment: number }>();
    orgCases.forEach((c) => {
      const cl = clients.find((x) => x.id === c.clientId);
      const label = cl ? cl.name.slice(0, 18) : c.clientId;
      const cf = orgFindings.filter(
        (f) =>
          f.caseId === c.id &&
          f.status !== 'resolved' &&
          f.status !== 'exception_approved' &&
          (f.financialAmount || 0) > 0
      );
      if (cf.length === 0) return;
      const prev = map.get(label) || { name: label, vat: 0, payment: 0 };
      cf.forEach((f) => {
        if (f.category === 'vat_calculation') prev.vat += f.financialAmount || 0;
        else prev.payment += f.financialAmount || 0;
      });
      map.set(label, prev);
    });
    return Array.from(map.values());
  }, [orgCases, clients, orgFindings]);

  const handleExportCsv = () => {
    downloadCsv(
      'DOSSIA_Exposition_Financiere.csv',
      ['ID Anomalie', 'Dossier', 'Catégorie', 'Observé', 'Attendu', 'Écart suivi EUR', 'Statut'],
      financialFindings.map((f) => [
        f.id,
        f.caseId,
        f.category,
        f.observedValue,
        f.expectedValue,
        f.financialAmount ?? 0,
        FINDING_STATUS_LABELS[f.status][locale],
      ])
    );
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            {tr(locale, 'Suivi de l’exposition financière & des écarts', 'Financial Exposure Monitoring')}
          </h1>
          <p className="text-sm text-[#64748B]">
            {tr(
              locale,
              'Arithmétique déterministe sans double comptage. Les écarts TVA et paiements sont isolés par catégorie.',
              'Deterministic arithmetic with duplicate prevention. VAT and payment discrepancies are tracked separately by category.'
            )}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#14263D] bg-white border border-[#E2E8F0] hover:border-[#2563EB] rounded-lg"
          >
            <FileSpreadsheet className="w-3.5 h-3.5 text-[#0D9488]" />
            CSV
          </button>
          <button
            type="button"
            onClick={() =>
              downloadJson('DOSSIA_Exposition_Financiere.json', {
                totalDeclaredHt,
                unresolvedExposure,
                vatTotal,
                payTotal,
                resolvedDiscrepancies,
                excludedDuplicatesCount,
                findings: financialFindings,
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-[#14263D] bg-white border border-[#E2E8F0] hover:border-[#2563EB] rounded-lg"
          >
            <Download className="w-3.5 h-3.5 text-[#2563EB]" />
            JSON
          </button>
        </div>
      </div>

      {/* Mandatory Compliance Disclaimer */}
      <div className="flex items-start gap-3 p-4 bg-white border border-[#D97706]/40 rounded-xl text-xs text-[#172033]">
        <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
        <p>
          <strong>{tr(locale, 'Qualification stricte : ', 'Strict qualification: ')}</strong>
          {tr(
            locale,
            'Les montants présentés correspondent exclusivement à des écarts documentaires ou arithmétiques identifiés pour revue humaine. DOSSIA ne présente jamais ces écarts comme une perte financière confirmée, une fraude, une dette fiscale ou un montant dû.',
            'Amounts shown represent tracked documentary or arithmetic discrepancies for human review only. DOSSIA never presents discrepancies as confirmed financial losses, fraud, tax liabilities, or amounts owed.'
          )}
        </p>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-5 gap-4">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <p className="text-xs text-[#64748B]">{tr(locale, 'Montants HT déclarés', 'Declared Amounts HT')}</p>
          <p className="mt-1.5 text-xl font-bold font-mono tabular-nums text-[#172033]">
            {formatCurrency(totalDeclaredHt, locale)}
          </p>
          <p className="text-[11px] text-[#64748B] mt-1">
            {activeInvoices.length} {tr(locale, 'factures uniques', 'unique invoices')}
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <p className="text-xs text-[#64748B]">{tr(locale, 'Écarts TVA non résolus', 'Unresolved VAT Discrep.')}</p>
          <p className="mt-1.5 text-xl font-bold font-mono tabular-nums text-[#2563EB]">
            {formatCurrency(vatTotal, locale)}
          </p>
          <p className="text-[11px] text-[#64748B] mt-1">{tr(locale, 'Affiché séparément', 'Tracked separately')}</p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <p className="text-xs text-[#64748B]">{tr(locale, 'Écarts paiements non résolus', 'Unresolved Payment Discrep.')}</p>
          <p className="mt-1.5 text-xl font-bold font-mono tabular-nums text-[#0D9488]">
            {formatCurrency(payTotal, locale)}
          </p>
          <p className="text-[11px] text-[#64748B] mt-1">{tr(locale, 'Rapprochement TTC', 'TTC reconciliation')}</p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <p className="text-xs text-[#64748B]">{tr(locale, 'Cumul suivi non résolu', 'Total Tracked Open')}</p>
          <p className="mt-1.5 text-xl font-bold font-mono tabular-nums text-[#14263D]">
            {formatCurrency(unresolvedExposure, locale)}
          </p>
          <p className="text-[11px] text-[#16A34A] mt-1">
            {excludedDuplicatesCount} {tr(locale, 'doublon(s) exclu(s)', 'duplicate(s) excluded')}
          </p>
        </div>

        <div className="bg-white border border-[#E2E8F0] rounded-xl p-4">
          <p className="text-xs text-[#64748B]">{tr(locale, 'Écarts résolus / exceptions', 'Resolved / Exceptions')}</p>
          <p className="mt-1.5 text-xl font-bold font-mono tabular-nums text-[#16A34A]">
            {formatCurrency(resolvedDiscrepancies, locale)}
          </p>
          <p className="text-[11px] text-[#64748B] mt-1">{tr(locale, 'Clôturés par réviseur', 'Cleared by reviewer')}</p>
        </div>
      </div>

      {/* Chart + Methodology */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-8 bg-white border border-[#E2E8F0] rounded-xl p-5">
          <h2 className="text-sm font-bold text-[#172033] mb-3">
            {tr(locale, 'Répartition des écarts ouverts par client (EUR)', 'Open Discrepancies by Client (EUR)')}
          </h2>
          {byClientChart.length === 0 ? (
            <div className="h-[220px] flex flex-col items-center justify-center text-[#64748B] text-xs">
              <CheckCircle2 className="w-7 h-7 text-[#16A34A] mb-2" />
              {tr(locale, 'Aucun écart financier ouvert.', 'No open financial discrepancies.')}
            </div>
          ) : (
            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={byClientChart} margin={{ top: 8, right: 12, left: 0, bottom: 20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    formatter={(v) => formatCurrency(Number(v), locale)}
                    contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                  />
                  <Bar dataKey="vat" name={tr(locale, 'TVA', 'VAT')} stackId="a" fill="#2563EB" maxBarSize={36} />
                  <Bar dataKey="payment" name={tr(locale, 'Paiement', 'Payment')} stackId="a" fill="#0D9488" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="lg:col-span-4 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3 text-xs">
          <h2 className="text-sm font-bold text-[#172033]">
            {tr(locale, 'Explication déterministe du calcul', 'Deterministic Calculation Rules')}
          </h2>
          <ul className="space-y-2.5 text-[#64748B] leading-relaxed">
            <li>
              <strong className="text-[#172033]">1. {tr(locale, 'Unicité TVA / TTC :', 'Single VAT/TTC issue:')}</strong>{' '}
              {tr(
                locale,
                'Lorsqu’une TVA imprimée (ex. 180 €) diffère de la TVA théorique (200 €), l’écart de 20 € est comptabilisé une seule fois (pas de double comptage avec le TTC théorique 1 200 €).',
                'When printed VAT (€180) differs from expected VAT (€200), the €20 discrepancy is counted once (no double counting with €1,200 TTC).'
              )}
            </li>
            <li>
              <strong className="text-[#172033]">2. {tr(locale, 'Séparation rapprochement :', 'Separate payment reconciliation:')}</strong>{' '}
              {tr(
                locale,
                'Un écart de paiement (ex. 1 100 € vs 1 180 € = 80 €) est suivi sur une ligne distincte, avec cumul indicatif optionnel (20 € + 80 € = 100 €).',
                'A payment gap (€1,100 vs €1,180 = €80) is tracked separately, with an optional combined tracked indicator (€20 + €80 = €100).'
              )}
            </li>
            <li>
              <strong className="text-[#172033]">3. {tr(locale, 'Protection anti-doublon :', 'Duplicate protection:')}</strong>{' '}
              {tr(
                locale,
                'Les pièces marquées doublon (SHA-256), remplacées ou rejetées sont exclues automatiquement des agrégats.',
                'Duplicate (SHA-256), superseded, and rejected files are strictly excluded from all aggregates.'
              )}
            </li>
          </ul>
        </div>
      </div>

      {/* Source-Linked Findings Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-sm font-bold text-[#172033]">
            {tr(locale, 'Écarts financiers liés aux pièces sources', 'Source-Linked Financial Discrepancies')}
          </h2>
          <div className="flex items-center gap-1 p-1 bg-[#F6F8FB] rounded-lg">
            {(
              [
                ['all', tr(locale, 'Tous', 'All')],
                ['vat_calculation', 'TVA'],
                ['payment_reconciliation', tr(locale, 'Paiements', 'Payments')],
              ] as const
            ).map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setCatFilter(k)}
                className={`px-2.5 py-1 text-xs font-semibold rounded-md ${
                  catFilter === k ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B]'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                <th className="py-3 px-4 font-semibold">ID</th>
                <th className="py-3 px-3 font-semibold">{tr(locale, 'Dossier', 'Case')}</th>
                <th className="py-3 px-3 font-semibold">{tr(locale, 'Source', 'Source')}</th>
                <th className="py-3 px-3 font-semibold">{tr(locale, 'Observé vs Attendu', 'Observed vs Expected')}</th>
                <th className="py-3 px-3 font-semibold text-right">{tr(locale, 'Écart suivi', 'Tracked Amount')}</th>
                <th className="py-3 px-4 font-semibold">{tr(locale, 'Statut', 'Status')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {financialFindings.map((f) => (
                <tr
                  key={f.id}
                  onClick={() => navigate('case_detail', f.caseId)}
                  className="hover:bg-[#F6F8FB] cursor-pointer"
                >
                  <td className="py-3 px-4 font-mono font-bold text-[#14263D]">{f.id}</td>
                  <td className="py-3 px-3 font-mono text-[#2563EB]">{f.caseId}</td>
                  <td className="py-3 px-3 text-[#64748B]">{f.sourceReference}</td>
                  <td className="py-3 px-3 font-mono text-[#172033]">
                    {f.observedValue} / {f.expectedValue}
                  </td>
                  <td className="py-3 px-3 text-right font-mono tabular-nums font-bold text-[#172033]">
                    {formatCurrency(f.financialAmount || 0, locale)}
                  </td>
                  <td className="py-3 px-4 text-[#64748B] font-medium">
                    {FINDING_STATUS_LABELS[f.status][locale]}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
