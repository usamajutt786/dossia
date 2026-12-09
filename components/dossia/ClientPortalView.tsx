'use client';

import React, { useRef, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileUp,
  Lock,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import {
  CASE_STATUS_LABELS,
  DOC_TYPE_LABELS,
  formatDateFR,
  tr,
} from '@/lib/dossia/i18n';
import { computeFileSha256, readFileAsDataUrl } from '@/lib/dossia/exportUtils';
import { DocumentType } from '@/lib/dossia/types';

export function ClientPortalView() {
  const {
    locale,
    activeOrgId,
    activeUserId,
    activeRole,
    organizations,
    staff,
    clients,
    cases,
    evidenceRequests,
    submitClientEvidence,
    switchRole,
  } = useDossiaStore();

  const org = organizations.find((o) => o.id === activeOrgId);
  const currentUser = staff.find((s) => s.id === activeUserId);

  // Determine isolated client scope: External Client sees ONLY their own clientId; Firm preview defaults to org's primary client
  const orgClients = clients.filter((c) => c.orgId === activeOrgId && c.status === 'active');
  const defaultClientId =
    activeRole === 'external_client' && currentUser?.clientId
      ? currentUser.clientId
      : orgClients[0]?.id || 'client-horizon-1';

  const [previewClientId, setPreviewClientId] = useState(defaultClientId);
  const submissionSeqRef = useRef(1);
  const effectiveClientId =
    activeRole === 'external_client' && currentUser?.clientId
      ? currentUser.clientId
      : previewClientId;

  const client = clients.find((c) => c.id === effectiveClientId) || orgClients[0];
  const assignedCases = cases.filter(
    (c) => c.clientId === client?.id && !c.archived
  );
  const clientRequests = evidenceRequests.filter((r) => r.clientId === client?.id);

  const handleRealFileSubmit = async (
    reqId: string | undefined,
    caseId: string,
    checklistItemId: string | undefined,
    docType: DocumentType,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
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
    submitClientEvidence({
      requestId: reqId,
      caseId,
      checklistItemId,
      fileName: file.name,
      mimeType: file.type || 'application/pdf',
      sizeBytes: file.size,
      sha256Hash: hash,
      docType,
      previewDataUrl,
    });
    e.target.value = '';
  };

  // One-click realistic synthetic submission for DEMO-VAT-001 (Signed engagement letter or Renewed valid certificate)
  const handleQuickDemoSubmit = (
    reqId: string | undefined,
    caseId: string,
    checklistItemId: string | undefined,
    docType: DocumentType
  ) => {
    const seq = submissionSeqRef.current++;
    if (docType === 'eligibility_certificate') {
      submitClientEvidence({
        requestId: reqId,
        caseId,
        checklistItemId,
        fileName: `CERT-RENOUVELE-${caseId}.pdf`,
        mimeType: 'application/pdf',
        sizeBytes: 174200,
        sha256Hash: `cert-renewed-${caseId}-seq-${seq}`,
        docType: 'eligibility_certificate',
        customFields: [
          { key: 'certificate_ref', labelFr: 'Référence attestation', labelEn: 'Certificate Reference', originalValue: 'CERT-DEMO-2026-V2', currentValue: 'CERT-DEMO-2026-V2', confidence: 99, status: 'verified', sourcePage: 1, corrections: [] },
          { key: 'entity_name', labelFr: 'Entité concernée', labelEn: 'Entity Name', originalValue: client?.name || 'Société Démo Horizon', currentValue: client?.name || 'Société Démo Horizon', confidence: 99, status: 'verified', sourcePage: 1, corrections: [] },
          { key: 'entity_id', labelFr: 'Identifiant entité', labelEn: 'Entity ID', originalValue: client?.code || 'DEMO-CLIENT-001', currentValue: client?.code || 'DEMO-CLIENT-001', confidence: 99, status: 'verified', sourcePage: 1, corrections: [] },
          { key: 'issue_date', labelFr: "Date d'émission", labelEn: 'Issue Date', originalValue: '2026-12-05', currentValue: '2026-12-05', confidence: 99, status: 'verified', sourcePage: 1, corrections: [] },
          { key: 'expiry_date', labelFr: "Date d'expiration", labelEn: 'Expiry Date', originalValue: '2027-11-30', currentValue: '2027-11-30', confidence: 99, status: 'verified', sourcePage: 1, corrections: [] },
          { key: 'issuer', labelFr: 'Organisme émetteur', labelEn: 'Issuer', originalValue: 'Service Démo', currentValue: 'Service Démo', confidence: 99, status: 'verified', sourcePage: 1, corrections: [] },
        ],
      });
      return;
    }

    submitClientEvidence({
      requestId: reqId,
      caseId,
      checklistItemId,
      fileName:
        docType === 'engagement_letter'
          ? `Lettre_de_Mission_Signee_${client?.code || 'CLIENT'}.pdf`
          : `Piece_Justificative_${caseId}.pdf`,
      mimeType: 'application/pdf',
      sizeBytes: 162400,
      sha256Hash: `client-submit-${caseId}-${docType}-seq-${seq}`,
      docType,
      customFields: [
        { key: 'document_title', labelFr: 'Document signé', labelEn: 'Signed Document', originalValue: DOC_TYPE_LABELS[docType][locale], currentValue: DOC_TYPE_LABELS[docType][locale], confidence: 99, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'signatory', labelFr: 'Signataire', labelEn: 'Signatory', originalValue: client?.contactName || 'Marc Delacroix', currentValue: client?.contactName || 'Marc Delacroix', confidence: 99, status: 'verified', sourcePage: 1, corrections: [] },
      ],
    });
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Client Branded Portal Banner */}
      <div
        className="rounded-xl p-6 text-white"
        style={{ backgroundColor: org?.portalBrandColor || '#14263D' }}
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold text-white/80">
              {org?.name} · {tr(locale, 'Portail Client Sécurisé (Simulé)', 'Secure Client Portal (Simulated)')}
            </p>
            <h1 className="text-2xl font-bold mt-1">
              {tr(locale, `Bonjour ${client?.contactName || ''}`, `Hello ${client?.contactName || ''}`)}
            </h1>
            <p className="text-xs text-white/90 mt-1.5 max-w-2xl">
              {org?.portalWelcomeMessage}
            </p>
          </div>
          {activeRole !== 'external_client' && (
            <div className="bg-white/15 rounded-lg p-3 text-xs space-y-2 shrink-0">
              <p className="font-semibold">
                {tr(locale, 'Aperçu côté cabinet', 'Firm Preview Mode')}
              </p>
              <select
                value={effectiveClientId}
                onChange={(e) => setPreviewClientId(e.target.value)}
                className="w-full px-2.5 py-1.5 rounded bg-white text-[#172033] text-xs font-medium"
              >
                {orgClients.map((cl) => (
                  <option key={cl.id} value={cl.id}>
                    {cl.name}
                  </option>
                ))}
              </select>
              <button
                type="button"
                onClick={() => switchRole('external_client')}
                className="w-full py-1.5 bg-[#14263D] text-white rounded font-semibold"
              >
                {tr(locale, 'Basculer en session Client externe', 'Switch to External Client Role')}
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Strict Data Isolation Proof */}
      <div className="flex items-start gap-2.5 px-4 py-3 bg-white border border-[#E2E8F0] rounded-xl text-xs text-[#64748B]">
        <Lock className="w-4 h-4 text-[#0D9488] shrink-0 mt-0.5" />
        <span>
          {tr(
            locale,
            'Cloisonnement client strict actif : cet espace affiche uniquement les dossiers assignés à ' +
              (client?.name || 'ce client') +
              '. Les notes internes, scores de confiance IA, analyses d’exposition financière, discussions de révision et autres clients du cabinet sont entièrement masqués.',
            'Strict client isolation active: only cases assigned to ' +
              (client?.name || 'this client') +
              ' are visible. Internal notes, AI confidence scores, financial exposure analysis, review discussions, and other clients are completely hidden.'
          )}
        </span>
      </div>

      {/* Outstanding Document Requests */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-[#172033]">
            {tr(locale, 'Pièces demandées par votre cabinet', 'Documents Requested by Your Firm')}
          </h2>
          <span className="text-xs font-mono text-[#64748B]">
            {clientRequests.filter((r) => r.status === 'pending').length}{' '}
            {tr(locale, 'en attente', 'pending')}
          </span>
        </div>

        <div className="divide-y divide-[#E2E8F0]">
          {clientRequests.map((req) => (
            <div
              key={req.id}
              className="py-4 flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="font-mono font-semibold text-[#2563EB]">{req.caseId}</span>
                  <span className="text-[#CBD5E1]">·</span>
                  <span className="text-[#64748B]">{DOC_TYPE_LABELS[req.docType][locale]}</span>
                  <span className="text-[#CBD5E1]">·</span>
                  <span className="font-mono text-[#64748B]">
                    {tr(locale, 'Échéance ', 'Due ')}
                    {formatDateFR(req.dueDate)}
                  </span>
                </div>
                <p className="text-sm font-bold text-[#172033]">{req.title}</p>
                <p className="text-xs text-[#64748B]">{req.description}</p>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                {req.status === 'submitted' || req.status === 'accepted' ? (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#16A34A]">
                    <CheckCircle2 className="w-4 h-4" />
                    {tr(locale, 'Déposée (relances stoppées)', 'Submitted (reminders stopped)')}
                  </span>
                ) : (
                  <>
                    <label className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer whitespace-nowrap">
                      <Upload className="w-3.5 h-3.5" />
                      {tr(locale, 'Déposer un fichier', 'Upload File')}
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) =>
                          handleRealFileSubmit(
                            req.id,
                            req.caseId,
                            req.checklistItemId,
                            req.docType,
                            e
                          )
                        }
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        handleQuickDemoSubmit(
                          req.id,
                          req.caseId,
                          req.checklistItemId,
                          req.docType
                        )
                      }
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#14263D] border border-[#E2E8F0] hover:border-[#0D9488] rounded-lg whitespace-nowrap"
                    >
                      <FileUp className="w-3.5 h-3.5 text-[#0D9488]" />
                      {tr(locale, 'Simuler dépôt conforme', 'Simulate Compliant Upload')}
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
          {clientRequests.length === 0 && (
            <p className="py-6 text-center text-xs text-[#64748B]">
              {tr(locale, 'Aucune pièce en attente pour le moment.', 'No pending document requests.')}
            </p>
          )}
        </div>
      </div>

      {/* Assigned Cases & Checklist Submission Status */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-4">
        <h2 className="text-base font-bold text-[#172033]">
          {tr(locale, 'Vos dossiers en cours', 'Your Assigned Cases')} ({assignedCases.length})
        </h2>
        <div className="space-y-4">
          {assignedCases.map((c) => (
            <div key={c.id} className="border border-[#E2E8F0] rounded-xl p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-mono font-bold text-[#2563EB]">{c.id}</p>
                  <p className="text-sm font-bold text-[#172033]">{c.title}</p>
                </div>
                <div className="text-right text-xs">
                  <p className="font-semibold text-[#172033]">
                    {CASE_STATUS_LABELS[c.status][locale]}
                  </p>
                  <p className="text-[#64748B] font-mono">
                    {tr(locale, 'Échéance : ', 'Due: ')}
                    {formatDateFR(c.deadline)}
                  </p>
                </div>
              </div>

              <div className="divide-y divide-[#F1F5F9] text-xs">
                {c.checklist.map((item) => (
                  <div
                    key={item.id}
                    className="py-2.5 flex flex-wrap items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2">
                      {item.status === 'provided' || item.status === 'validated' ? (
                        <ShieldCheck className="w-4 h-4 text-[#16A34A]" />
                      ) : (
                        <Clock className="w-4 h-4 text-[#D97706]" />
                      )}
                      <span className="font-medium text-[#172033]">
                        {item.index}. {locale === 'fr' ? item.labelFr : item.labelEn}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      {item.status === 'missing' || item.status === 'rejected' ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickDemoSubmit(undefined, c.id, item.id, item.docType)
                          }
                          className="px-2.5 py-1 text-[11px] font-semibold text-white bg-[#2563EB] rounded-md"
                        >
                          {tr(locale, 'Soumettre pièce (démo)', 'Submit Document (Demo)')}
                        </button>
                      ) : item.docType === 'eligibility_certificate' ? (
                        <button
                          type="button"
                          onClick={() =>
                            handleQuickDemoSubmit(undefined, c.id, item.id, 'eligibility_certificate')
                          }
                          className="px-2.5 py-1 text-[11px] font-semibold text-[#0D9488] border border-[#0D9488]/30 rounded-md hover:bg-[#0D9488]/5"
                        >
                          {tr(locale, 'Déposer attestation renouvelée', 'Upload Renewed Certificate')}
                        </button>
                      ) : (
                        <span className="text-[#16A34A] font-semibold">
                          {tr(locale, 'Reçue', 'Received')}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
