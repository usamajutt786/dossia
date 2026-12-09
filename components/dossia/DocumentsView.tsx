'use client';

import React, { useMemo, useState } from 'react';
import {
  Copy,
  Download,
  Eye,
  FileSearch,
  History,
  RefreshCw,
  Search,
  ShieldAlert,
  Upload,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import {
  DOC_STATUS_LABELS,
  DOC_TYPE_LABELS,
  formatDateFR,
  tr,
} from '@/lib/dossia/i18n';
import { computeFileSha256, downloadJson, formatBytes, readFileAsDataUrl } from '@/lib/dossia/exportUtils';
import { DocumentRecord, DocumentStatus, DocumentType } from '@/lib/dossia/types';
import { SemanticStatus, SyntheticDocumentCanvas } from './SharedUI';

export function DocumentsView() {
  const {
    locale,
    activeOrgId,
    cases,
    documents,
    uploadDocument,
    updateDocumentStatus,
    navigate,
  } = useDossiaStore();

  const orgCases = cases.filter((c) => c.orgId === activeOrgId && !c.archived);
  const [selectedCaseId, setSelectedCaseId] = useState(orgCases[0]?.id || 'DEMO-VAT-001');
  const [uploadType, setUploadType] = useState<DocumentType>('supplier_invoice');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<DocumentStatus | 'all'>('all');
  const [isDragging, setIsDragging] = useState(false);

  const [previewDoc, setPreviewDoc] = useState<DocumentRecord | null>(null);
  const [previewZoom, setPreviewZoom] = useState(85);
  const [previewPage, setPreviewPage] = useState(1);

  const filteredDocs = useMemo(() => {
    return documents
      .filter((d) => d.orgId === activeOrgId)
      .filter((d) => statusFilter === 'all' || d.status === statusFilter)
      .filter((d) => {
        if (!search.trim()) return true;
        const q = search.toLowerCase();
        return (
          d.fileName.toLowerCase().includes(q) ||
          d.caseId.toLowerCase().includes(q) ||
          d.sha256Hash.toLowerCase().includes(q)
        );
      });
  }, [documents, activeOrgId, statusFilter, search]);

  const handleFiles = async (fileList: FileList | null, replaceDocId?: string) => {
    if (!fileList || fileList.length === 0) return;
    const targetCase = orgCases.some((c) => c.id === selectedCaseId)
      ? selectedCaseId
      : orgCases[0]?.id || '';
    if (!targetCase) return;

    for (const file of Array.from(fileList)) {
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
        caseId: targetCase,
        fileName: file.name,
        mimeType: file.type || 'application/octet-stream',
        sizeBytes: file.size,
        sha256Hash: hash,
        docType: uploadType,
        previewDataUrl,
        replaceDocumentId: replaceDocId,
      });
    }
  };

  const simulateDuplicateFacDemo = () => {
    const fac = documents.find(
      (d) => d.orgId === activeOrgId && d.docType === 'supplier_invoice' && d.status !== 'duplicate'
    );
    if (!fac) return;
    uploadDocument({
      caseId: fac.caseId,
      fileName: `DOUBLON_${fac.fileName}`,
      mimeType: 'application/pdf',
      sizeBytes: fac.sizeBytes,
      sha256Hash: fac.sha256Hash,
      docType: fac.docType,
      extractedFields: fac.extractedFields,
      isSyntheticKnown: true,
    });
  };

  const simulateQuarantine = () => {
    const targetCase = orgCases[0]?.id || 'DEMO-VAT-001';
    uploadDocument({
      caseId: targetCase,
      fileName: 'piece_suspecte_test_eicar.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 42100,
      sha256Hash: `quarantine-sim-${Date.now()}`,
      docType: 'other',
      simulateQuarantine: true,
    });
  };

  const statusTone = (st: DocumentStatus) => {
    if (st === 'validated') return 'success' as const;
    if (st === 'duplicate' || st === 'superseded' || st === 'processing') return 'warning' as const;
    if (st === 'rejected' || st === 'quarantined' || st === 'unsupported') return 'critical' as const;
    return 'neutral' as const;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            {tr(locale, 'Gestion documentaire (GED)', 'Document Management')}
          </h1>
          <p className="text-sm text-[#64748B]">
            {tr(
              locale,
              'Téléversement multi-fichiers (PDF, JPEG, PNG), empreinte SHA-256 anti-doublon, préservation des originaux et historique de versions.',
              'Multi-file upload (PDF, JPEG, PNG), SHA-256 duplicate detection, original preservation, and version history.'
            )}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={simulateDuplicateFacDemo}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#14263D] bg-white border border-[#E2E8F0] hover:border-[#D97706] rounded-lg whitespace-nowrap"
          >
            <Copy className="w-3.5 h-3.5 text-[#D97706]" />
            {tr(locale, 'Simuler doublon facture', 'Test Duplicate Invoice')}
          </button>
          <button
            type="button"
            onClick={simulateQuarantine}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-[#DC2626] bg-white border border-[#E2E8F0] hover:border-[#DC2626] rounded-lg whitespace-nowrap"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            {tr(locale, 'Simuler quarantaine', 'Simulate Quarantine')}
          </button>
        </div>
      </div>

      {/* Drag & Drop Upload Zone */}
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setIsDragging(true);
        }}
        onDragLeave={() => setIsDragging(false)}
        onDrop={(e) => {
          e.preventDefault();
          setIsDragging(false);
          handleFiles(e.dataTransfer.files);
        }}
        className={`bg-white border-2 border-dashed rounded-xl p-5 transition-colors ${
          isDragging ? 'border-[#2563EB] bg-[#2563EB]/5' : 'border-[#CBD5E1]'
        }`}
      >
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#F6F8FB] border border-[#E2E8F0] flex items-center justify-center shrink-0">
              <Upload className="w-5 h-5 text-[#2563EB]" />
            </div>
            <div>
              <p className="text-sm font-bold text-[#172033]">
                {tr(
                  locale,
                  'Glissez-déposez vos pièces justificatives (PDF, JPEG, PNG)',
                  'Drag and drop supporting documents (PDF, JPEG, PNG)'
                )}
              </p>
              <p className="text-xs text-[#64748B] mt-0.5">
                {tr(
                  locale,
                  'Contrôle local du format + calcul SHA-256 pour bloquer les doublons. Les téléversements inconnus ouvrent la saisie manuelle sans inventer de valeurs IA.',
                  'Local format validation + SHA-256 duplicate blocking. Unknown uploads open manual field entry without fabricating AI values.'
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <select
              aria-label={tr(locale, 'Dossier cible', 'Target case')}
              value={selectedCaseId}
              onChange={(e) => setSelectedCaseId(e.target.value)}
              className="px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-[#F6F8FB]"
            >
              {orgCases.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id} — {c.title.slice(0, 32)}
                </option>
              ))}
            </select>
            <select
              aria-label={tr(locale, 'Type de pièce', 'Document type')}
              value={uploadType}
              onChange={(e) => setUploadType(e.target.value as DocumentType)}
              className="px-2.5 py-2 text-xs border border-[#E2E8F0] rounded-lg bg-[#F6F8FB]"
            >
              {(Object.keys(DOC_TYPE_LABELS) as DocumentType[]).map((dt) => (
                <option key={dt} value={dt}>
                  {DOC_TYPE_LABELS[dt][locale]}
                </option>
              ))}
            </select>
            <label className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg cursor-pointer whitespace-nowrap">
              <Upload className="w-3.5 h-3.5" />
              {tr(locale, 'Parcourir', 'Browse Files')}
              <input
                type="file"
                multiple
                accept=".pdf,.jpg,.jpeg,.png"
                onChange={(e) => {
                  handleFiles(e.target.files);
                  e.target.value = '';
                }}
                className="hidden"
              />
            </label>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="relative flex-1 min-w-[220px] max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr(locale, 'Nom de fichier, dossier ou hash SHA-256...', 'File name, case ID, or SHA-256...')}
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
        </div>
        <div className="flex flex-wrap items-center gap-1 p-1 bg-[#F6F8FB] rounded-lg">
          {(
            [
              'all',
              'validated',
              'processing',
              'duplicate',
              'rejected',
              'superseded',
              'quarantined',
            ] as const
          ).map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-2.5 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                statusFilter === st ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              {st === 'all' ? tr(locale, 'Tous', 'All') : DOC_STATUS_LABELS[st][locale]}
            </button>
          ))}
        </div>
      </div>

      {/* Documents Table */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                <th className="py-3 px-4 font-semibold">{tr(locale, 'Document', 'Document')}</th>
                <th className="py-3 px-3 font-semibold">{tr(locale, 'Dossier', 'Case')}</th>
                <th className="py-3 px-3 font-semibold">{tr(locale, 'Classification', 'Classification')}</th>
                <th className="py-3 px-3 font-semibold">{tr(locale, 'Statut', 'Status')}</th>
                <th className="py-3 px-3 font-semibold">SHA-256</th>
                <th className="py-3 px-4 font-semibold text-right">{tr(locale, 'Actions', 'Actions')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredDocs.map((d) => (
                <tr key={d.id} className="hover:bg-[#F6F8FB] transition-colors">
                  <td className="py-3 px-4">
                    <p className="font-semibold text-[#172033]">{d.fileName}</p>
                    <p className="text-[11px] text-[#64748B]">
                      v{d.version} · {d.pages} p. · {formatBytes(d.sizeBytes)} · {d.uploadedBy} ·{' '}
                      {formatDateFR(d.uploadedAt)}
                    </p>
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => navigate('case_detail', d.caseId)}
                      className="font-mono font-semibold text-[#2563EB] hover:underline"
                    >
                      {d.caseId}
                    </button>
                  </td>
                  <td className="py-3 px-3 text-[#64748B] whitespace-nowrap">
                    {DOC_TYPE_LABELS[d.docType][locale]}
                  </td>
                  <td className="py-3 px-3 whitespace-nowrap">
                    <SemanticStatus
                      tone={statusTone(d.status)}
                      label={DOC_STATUS_LABELS[d.status][locale]}
                    />
                  </td>
                  <td className="py-3 px-3 font-mono text-[11px] text-[#64748B]">
                    {d.sha256Hash.slice(0, 12)}…
                  </td>
                  <td className="py-3 px-4 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPreviewDoc(d);
                          setPreviewZoom(85);
                          setPreviewPage(1);
                        }}
                        className="p-1.5 text-[#64748B] hover:text-[#172033] rounded"
                        title={tr(locale, 'Aperçu local & versions', 'Local preview & versions')}
                      >
                        <Eye className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => navigate('intelligence', d.id)}
                        className="p-1.5 text-[#2563EB] hover:bg-[#2563EB]/10 rounded"
                        title={tr(locale, 'Ouvrir dans Intelligence IA', 'Open in AI Intelligence')}
                      >
                        <FileSearch className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => downloadJson(`${d.fileName}.metadata.json`, d)}
                        className="p-1.5 text-[#64748B] hover:text-[#172033] rounded"
                        title={tr(locale, 'Télécharger métadonnées JSON', 'Download metadata JSON')}
                      >
                        <Download className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
              {filteredDocs.length === 0 && (
                <tr>
                  <td colSpan={6} className="py-10 text-center text-[#64748B]">
                    {tr(locale, 'Aucun document trouvé.', 'No documents found.')}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Document Preview, Metadata & Replacement Modal */}
      {previewDoc && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14263D]/55 p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-5xl w-full h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex items-center justify-between gap-3">
              <div className="min-w-0">
                <p className="text-sm font-bold text-[#172033] truncate">{previewDoc.fileName}</p>
                <p className="text-xs text-[#64748B] font-mono">
                  {previewDoc.id} · {previewDoc.caseId} · SHA-256 : {previewDoc.sha256Hash.slice(0, 20)}…
                </p>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => setPreviewZoom((z) => Math.max(55, z - 15))}
                  className="p-1.5 border border-[#E2E8F0] rounded-lg hover:bg-[#F6F8FB]"
                >
                  <ZoomOut className="w-4 h-4" />
                </button>
                <span className="font-mono text-xs w-11 text-center">{previewZoom}%</span>
                <button
                  type="button"
                  onClick={() => setPreviewZoom((z) => Math.min(130, z + 15))}
                  className="p-1.5 border border-[#E2E8F0] rounded-lg hover:bg-[#F6F8FB]"
                >
                  <ZoomIn className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewDoc(null)}
                  className="p-1.5 text-[#64748B] hover:text-[#172033] ml-2"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
              <div className="lg:col-span-8 bg-[#EEF2F7] overflow-auto p-6 flex flex-col items-center">
                <SyntheticDocumentCanvas
                  doc={previewDoc}
                  zoom={previewZoom}
                  locale={locale}
                />
                <div className="mt-4 flex items-center gap-2 text-xs text-[#64748B]">
                  <button
                    type="button"
                    disabled={previewPage <= 1}
                    onClick={() => setPreviewPage((p) => Math.max(1, p - 1))}
                    className="px-2.5 py-1 bg-white border border-[#E2E8F0] rounded disabled:opacity-40"
                  >
                    ←
                  </button>
                  <span className="font-mono">
                    Page {previewPage} / {previewDoc.pages}
                  </span>
                  <button
                    type="button"
                    disabled={previewPage >= previewDoc.pages}
                    onClick={() => setPreviewPage((p) => Math.min(previewDoc.pages, p + 1))}
                    className="px-2.5 py-1 bg-white border border-[#E2E8F0] rounded disabled:opacity-40"
                  >
                    →
                  </button>
                </div>
              </div>

              <div className="lg:col-span-4 border-l border-[#E2E8F0] p-5 overflow-y-auto space-y-5 text-xs">
                <div>
                  <h4 className="font-bold text-[#172033] mb-2">
                    {tr(locale, 'Actions documentaires', 'Document Actions')}
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPreviewDoc(null);
                        navigate('intelligence', previewDoc.id);
                      }}
                      className="px-3 py-1.5 font-semibold text-white bg-[#2563EB] rounded-lg"
                    >
                      {tr(locale, 'Ouvrir extraction IA', 'Open AI Extraction')}
                    </button>
                    {previewDoc.status !== 'rejected' && (
                      <button
                        type="button"
                        onClick={() => {
                          updateDocumentStatus(previewDoc.id, 'rejected', 'Rejeté lors de la revue documentaire');
                          setPreviewDoc({ ...previewDoc, status: 'rejected' });
                        }}
                        className="px-3 py-1.5 font-semibold text-[#DC2626] border border-[#DC2626]/30 rounded-lg"
                      >
                        {tr(locale, 'Rejeter', 'Reject')}
                      </button>
                    )}
                    <label className="inline-flex items-center gap-1 px-3 py-1.5 font-semibold text-[#14263D] border border-[#E2E8F0] rounded-lg cursor-pointer hover:bg-[#F6F8FB]">
                      <RefreshCw className="w-3.5 h-3.5" />
                      {tr(locale, 'Remplacer (v+1)', 'Replace (v+1)')}
                      <input
                        type="file"
                        accept=".pdf,.jpg,.jpeg,.png"
                        onChange={(e) => {
                          handleFiles(e.target.files, previewDoc.id);
                          setPreviewDoc(null);
                        }}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>

                <div>
                  <h4 className="font-bold text-[#172033] mb-2 flex items-center gap-1.5">
                    <History className="w-3.5 h-3.5 text-[#2563EB]" />
                    {tr(locale, 'Historique des versions', 'Version History')}
                  </h4>
                  <div className="space-y-2">
                    {previewDoc.versions.map((v) => (
                      <div key={v.version} className="p-2.5 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg">
                        <p className="font-semibold text-[#172033]">
                          v{v.version} · {v.fileName}
                        </p>
                        <p className="text-[11px] text-[#64748B] mt-0.5">
                          {v.uploadedBy} · {formatDateFR(v.uploadedAt)}
                        </p>
                        <p className="text-[11px] text-[#64748B]">{v.note}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {previewDoc.quarantineReason && (
                  <div className="p-3 bg-[#DC2626]/5 border border-[#DC2626]/30 rounded-lg text-[#DC2626]">
                    <strong>{tr(locale, 'Motif quarantaine : ', 'Quarantine reason: ')}</strong>
                    {previewDoc.quarantineReason}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
