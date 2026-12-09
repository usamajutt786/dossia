'use client';

import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react';
import { BoundingRegion, DocumentRecord, Locale, Severity } from '@/lib/dossia/types';
import { formatCurrency, formatDateFR, tr } from '@/lib/dossia/i18n';

export function SemanticStatus({
  tone,
  label,
}: {
  tone: 'neutral' | 'primary' | 'teal' | 'success' | 'warning' | 'critical';
  label: string;
}) {
  const colorMap = {
    neutral: 'text-[#64748B]',
    primary: 'text-[#2563EB]',
    teal: 'text-[#0D9488]',
    success: 'text-[#16A34A]',
    warning: 'text-[#D97706]',
    critical: 'text-[#DC2626]',
  };
  return (
    <span className={`inline-flex items-center gap-1.5 text-xs font-semibold whitespace-nowrap ${colorMap[tone]}`}>
      {label}
    </span>
  );
}

export function severityTone(sev: Severity): 'critical' | 'warning' | 'primary' | 'neutral' {
  if (sev === 'critical') return 'critical';
  if (sev === 'high') return 'warning';
  if (sev === 'medium') return 'primary';
  return 'neutral';
}

export function SimulationDisclosure({
  locale,
  textFr,
  textEn,
}: {
  locale: Locale;
  textFr: string;
  textEn: string;
}) {
  return (
    <div className="flex items-start gap-2.5 px-4 py-3 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg text-xs text-[#64748B]">
      <Info className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" />
      <span>{tr(locale, textFr, textEn)}</span>
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  cancelLabel: string;
  danger?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14263D]/45 p-4">
      <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-md w-full p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {danger ? (
              <ShieldAlert className="w-5 h-5 text-[#DC2626] shrink-0" />
            ) : (
              <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0" />
            )}
            <h3 className="text-base font-semibold text-[#172033]">{title}</h3>
          </div>
          <button
            onClick={onCancel}
            className="text-[#64748B] hover:text-[#172033] p-1 rounded"
            aria-label="Fermer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="mt-3 text-sm text-[#64748B] leading-relaxed">{message}</p>
        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            onClick={onCancel}
            className="px-4 py-2 text-sm font-medium text-[#172033] bg-white border border-[#E2E8F0] rounded-lg hover:bg-[#F6F8FB] transition-colors whitespace-nowrap"
          >
            {cancelLabel}
          </button>
          <button
            onClick={onConfirm}
            className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors whitespace-nowrap ${
              danger
                ? 'bg-[#DC2626] hover:bg-[#B91C1C]'
                : 'bg-[#2563EB] hover:bg-[#1D4ED8]'
            }`}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

/**
 * Renders an authentic French accounting/legal synthetic document canvas (Invoice, SEPA Proof, Eligibility Certificate)
 * with accurate interactive highlighted source regions corresponding to extracted fields & findings.
 */
export function SyntheticDocumentCanvas({
  doc,
  zoom = 100,
  highlightedRegion,
  activeFieldKey,
  onSelectField,
  locale,
}: {
  doc: DocumentRecord;
  zoom?: number;
  highlightedRegion?: BoundingRegion;
  activeFieldKey?: string | null;
  onSelectField?: (key: string) => void;
  locale: Locale;
}) {
  const getOrig = (key: string) =>
    doc.extractedFields.find((f) => f.key === key)?.originalValue || '';

  // If real browser-uploaded image preview exists
  if (doc.previewDataUrl && doc.mimeType.startsWith('image/')) {
    return (
      <div className="relative inline-block origin-top-left transition-transform" style={{ transform: `scale(${zoom / 100})` }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={doc.previewDataUrl}
          alt={doc.fileName}
          referrerPolicy="no-referrer"
          className="max-w-[620px] w-full rounded border border-[#E2E8F0] bg-white shadow-sm"
        />
      </div>
    );
  }

  // If real uploaded PDF dataUrl exists
  if (doc.previewDataUrl && doc.mimeType === 'application/pdf') {
    return (
      <div className="w-full h-[640px] bg-white border border-[#E2E8F0] rounded overflow-hidden">
        <iframe src={doc.previewDataUrl} title={doc.fileName} className="w-full h-full" />
      </div>
    );
  }

  return (
    <div
      className="relative mx-auto bg-white border border-[#CBD5E1] shadow-sm text-[#172033] select-text origin-top transition-transform"
      style={{
        width: '595px',
        minHeight: '780px',
        transform: `scale(${zoom / 100})`,
        transformOrigin: 'top center',
      }}
    >
      {/* Subtle interactive bounding-box overlays for fields that have coordinates */}
      {doc.extractedFields
        .filter((f) => f.region)
        .map((f) => {
          const isSelected = activeFieldKey === f.key;
          const isAlert = f.status === 'low_confidence' || f.status === 'uncertain';
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => onSelectField?.(f.key)}
              title={`${f.labelFr} (${f.confidence}%)`}
              className={`absolute z-10 transition-all cursor-pointer rounded-sm ${
                isSelected
                  ? 'border-2 border-[#2563EB] bg-[#2563EB]/15 ring-2 ring-[#2563EB]/20'
                  : isAlert
                  ? 'border border-dashed border-[#D97706] bg-[#D97706]/10 hover:bg-[#D97706]/20'
                  : 'border border-transparent hover:border-[#2563EB]/50 hover:bg-[#2563EB]/5'
              }`}
              style={{
                top: `${f.region!.topPct}%`,
                left: `${f.region!.leftPct}%`,
                width: `${f.region!.widthPct}%`,
                height: `${f.region!.heightPct}%`,
              }}
            />
          );
        })}

      {highlightedRegion && !activeFieldKey && (
        <div
          className="absolute z-10 border-2 border-[#DC2626] bg-[#DC2626]/12 rounded-sm pointer-events-none"
          style={{
            top: `${highlightedRegion.topPct}%`,
            left: `${highlightedRegion.leftPct}%`,
            width: `${highlightedRegion.widthPct}%`,
            height: `${highlightedRegion.heightPct}%`,
          }}
        />
      )}

      {/* Document Body — Always renders ORIGINAL preserved values, never overwritten by manual corrections */}
      {doc.docType === 'supplier_invoice' && (
        <div className="p-10 space-y-8 text-[13px] leading-relaxed">
          <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-6">
            <div>
              <p className="text-lg font-bold text-[#14263D] tracking-tight">
                {getOrig('supplier_name') || 'Fournisseur Démo'}
              </p>
              <p className="text-xs text-[#64748B] font-mono mt-1">
                ID : {getOrig('supplier_id') || 'DEMO-SUPPLIER'}
              </p>
              <p className="text-xs text-[#64748B] mt-1">
                12 Rue de la Paix, 75002 Paris · France
              </p>
            </div>
            <div className="text-right">
              <p className="text-base font-bold text-[#2563EB]">FACTURE</p>
              <p className="font-mono text-sm font-semibold mt-1">
                N° {getOrig('invoice_ref') || doc.fileName}
              </p>
              <p className="text-xs text-[#64748B] mt-1">
                Date : <span className="font-mono">{formatDateFR(getOrig('invoice_date'))}</span>
              </p>
              <p className="text-xs text-[#64748B]">
                Échéance : <span className="font-mono">{formatDateFR(getOrig('due_date'))}</span>
              </p>
            </div>
          </div>

          <div className="flex justify-end">
            <div className="w-[240px] bg-[#F8FAFC] border border-[#E2E8F0] rounded p-3.5">
              <p className="text-[11px] font-semibold text-[#64748B]">Destinataire / Client</p>
              <p className="font-semibold text-[#172033] mt-1">{getOrig('customer_name')}</p>
              <p className="font-mono text-xs text-[#64748B] mt-0.5">
                ID Client : {getOrig('customer_id')}
              </p>
            </div>
          </div>

          <div>
            <table className="w-full border-collapse text-xs">
              <thead>
                <tr className="border-y border-[#CBD5E1] bg-[#F8FAFC] text-[#64748B]">
                  <th className="text-left py-2.5 px-2 font-semibold">Désignation</th>
                  <th className="text-right py-2.5 px-2 font-semibold">Qté</th>
                  <th className="text-right py-2.5 px-2 font-semibold">PU HT</th>
                  <th className="text-right py-2.5 px-2 font-semibold">Total HT</th>
                </tr>
              </thead>
              <tbody>
                {(doc.lineItems || [{ description: 'Prestation de conseil', quantity: 1, unitPrice: Number(getOrig('amount_ht')) || 0, totalHt: Number(getOrig('amount_ht')) || 0 }]).map((l, i) => (
                  <tr key={i} className="border-b border-[#E2E8F0]">
                    <td className="py-3 px-2 font-medium text-[#172033]">{l.description}</td>
                    <td className="py-3 px-2 text-right font-mono tabular-nums">{l.quantity}</td>
                    <td className="py-3 px-2 text-right font-mono tabular-nums">
                      {formatCurrency(l.unitPrice, locale)}
                    </td>
                    <td className="py-3 px-2 text-right font-mono tabular-nums font-semibold">
                      {formatCurrency(l.totalHt, locale)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="flex justify-end pt-4">
            <div className="w-[260px] space-y-2 text-xs border-t border-[#CBD5E1] pt-3">
              <div className="flex justify-between">
                <span className="text-[#64748B]">Total HT ({getOrig('currency') || 'EUR'})</span>
                <span className="font-mono tabular-nums font-medium">
                  {formatCurrency(Number(getOrig('amount_ht')) || 0, locale)}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#64748B]">TVA imprimée ({getOrig('vat_rate') || '20'} %)</span>
                <span className="font-mono tabular-nums font-semibold text-[#172033]">
                  {formatCurrency(Number(getOrig('vat_amount')) || 0, locale)}
                </span>
              </div>
              <div className="flex justify-between border-t border-[#14263D] pt-2 text-sm font-bold text-[#14263D]">
                <span>Net à payer TTC</span>
                <span className="font-mono tabular-nums">
                  {formatCurrency(Number(getOrig('amount_ttc')) || 0, locale)}
                </span>
              </div>
            </div>
          </div>

          <div className="pt-10 border-t border-[#E2E8F0] text-[11px] text-[#64748B] space-y-1">
            <p>Document original synthétique préservé en lecture seule — Empreinte SHA-256 : {doc.sha256Hash.slice(0, 22)}…</p>
            <p>Règlement par virement SEPA à 30 jours. Aucune donnée bancaire réelle.</p>
          </div>
        </div>
      )}

      {doc.docType === 'payment_proof' && (
        <div className="p-10 space-y-6 text-[13px]">
          <div className="flex items-start justify-between border-b border-[#E2E8F0] pb-5">
            <div>
              <p className="text-xs font-semibold text-[#0D9488]">AVIS D’OPÉRÉ — VIREMENT SEPA (SIMULÉ)</p>
              <p className="text-lg font-bold text-[#14263D] mt-1 font-mono">
                {getOrig('payment_ref') || doc.fileName}
              </p>
            </div>
            <div className="text-right">
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#16A34A]">
                <CheckCircle2 className="w-4 h-4" />
                {getOrig('payment_status') || 'Exécuté'}
              </span>
              <p className="text-xs text-[#64748B] font-mono mt-1">
                Date valeur : {formatDateFR(getOrig('payment_date'))}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded p-5">
            <div>
              <p className="text-[11px] text-[#64748B]">Donneur d’ordre</p>
              <p className="font-semibold text-[#172033]">{getOrig('payer_name')}</p>
              <p className="text-xs font-mono text-[#64748B]">Identifiant : {getOrig('payer_id')}</p>
            </div>
            <div className="border-t border-[#E2E8F0] pt-3">
              <p className="text-[11px] text-[#64748B]">Bénéficiaire</p>
              <p className="font-semibold text-[#172033]">{getOrig('beneficiary')}</p>
            </div>
            <div className="border-t border-[#E2E8F0] pt-3">
              <p className="text-[11px] text-[#64748B]">Référence motif / Facture associée</p>
              <p className="font-mono font-semibold text-[#172033]">Règlement facture {getOrig('invoice_ref')}</p>
            </div>
          </div>

          <div className="flex justify-end pt-4">
            <div className="w-[260px] bg-[#14263D] text-white rounded p-4 flex items-center justify-between">
              <span className="text-xs text-slate-300">Montant débité</span>
              <span className="font-mono tabular-nums text-lg font-bold">
                {formatCurrency(Number(getOrig('payment_amount')) || 0, locale)}
              </span>
            </div>
          </div>

          <p className="pt-12 text-[11px] text-[#64748B] border-t border-[#E2E8F0]">
            Justificatif bancaire synthétique préservé en lecture seule — Hash SHA-256 : {doc.sha256Hash.slice(0, 22)}…
          </p>
        </div>
      )}

      {doc.docType === 'eligibility_certificate' && (
        <div className="p-10 space-y-6 text-[13px]">
          <div className="border-b-2 border-[#14263D] pb-5 flex items-start justify-between">
            <div>
              <p className="text-xs font-semibold text-[#64748B]">RÉPUBLIQUE FRANÇAISE — DOCUMENT DE DÉMONSTRATION</p>
              <p className="text-lg font-bold text-[#14263D] mt-1">ATTESTATION D’ÉLIGIBILITÉ</p>
            </div>
            <p className="font-mono text-sm font-semibold text-[#2563EB]">
              {getOrig('certificate_ref') || doc.fileName}
            </p>
          </div>

          <div className="space-y-4 py-4">
            <div>
              <p className="text-xs text-[#64748B]">Entité titulaire</p>
              <p className="text-base font-bold text-[#172033]">{getOrig('entity_name')}</p>
              <p className="font-mono text-sm text-[#172033] mt-1">
                Identifiant enregistré : <span className="font-semibold">{getOrig('entity_id')}</span>
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4 bg-[#F8FAFC] border border-[#E2E8F0] rounded p-4">
              <div>
                <p className="text-xs text-[#64748B]">Date d’émission</p>
                <p className="font-mono font-semibold text-[#172033] mt-1">
                  {formatDateFR(getOrig('issue_date'))}
                </p>
              </div>
              <div>
                <p className="text-xs text-[#64748B]">Date d’expiration</p>
                <p className="font-mono font-semibold text-[#172033] mt-1">
                  {formatDateFR(getOrig('expiry_date'))}
                </p>
              </div>
            </div>

            <div className="pt-4">
              <p className="text-xs text-[#64748B]">Organisme émetteur</p>
              <p className="font-semibold text-[#172033] mt-1">{getOrig('issuer') || 'Service Démo'}</p>
            </div>
          </div>

          <p className="pt-16 text-[11px] text-[#64748B] border-t border-[#E2E8F0]">
            Attestation synthétique préservée en lecture seule — Hash SHA-256 : {doc.sha256Hash.slice(0, 22)}…
          </p>
        </div>
      )}

      {doc.docType !== 'supplier_invoice' &&
        doc.docType !== 'payment_proof' &&
        doc.docType !== 'eligibility_certificate' && (
          <div className="p-10 space-y-6 text-[13px]">
            <div className="border-b border-[#E2E8F0] pb-4">
              <p className="text-xs font-semibold text-[#2563EB]">DOCUMENT JUSTIFICATIF</p>
              <p className="text-lg font-bold text-[#14263D] mt-1">{doc.fileName}</p>
              <p className="text-xs text-[#64748B] font-mono mt-1">ID : {doc.id}</p>
            </div>
            <div className="space-y-3">
              {doc.extractedFields.map((f) => (
                <div key={f.key} className="flex justify-between border-b border-[#F1F5F9] py-2">
                  <span className="text-[#64748B]">{locale === 'fr' ? f.labelFr : f.labelEn}</span>
                  <span className="font-mono font-medium text-[#172033]">
                    {f.originalValue || '—'}
                  </span>
                </div>
              ))}
            </div>
            <p className="pt-8 text-xs text-[#64748B]">
              {tr(
                locale,
                'Pièce enregistrée dans le coffre documentaire simulé DOSSIA. Empreinte : ',
                'Document stored in simulated DOSSIA repository. Hash: '
              )}
              <span className="font-mono">{doc.sha256Hash.slice(0, 24)}…</span>
            </p>
          </div>
        )}
    </div>
  );
}
