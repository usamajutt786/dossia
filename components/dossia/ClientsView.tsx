'use client';

import React, { useMemo, useState } from 'react';
import {
  Archive,
  Building,
  Edit3,
  FolderOpen,
  Mail,
  Phone,
  Plus,
  RotateCcw,
  Search,
  X,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import { CASE_STATUS_LABELS, formatCurrency, tr } from '@/lib/dossia/i18n';
import { Client } from '@/lib/dossia/types';

export function ClientsView() {
  const {
    locale,
    activeOrgId,
    clients,
    staff,
    cases,
    documents,
    findings,
    evidenceRequests,
    createClient,
    updateClient,
    toggleArchiveClient,
    navigate,
  } = useDossiaStore();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<'active' | 'archived' | 'all'>('active');
  const [selectedClientId, setSelectedClientId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<Client | null>(null);

  const orgStaff = staff.filter(
    (s) => s.orgId === activeOrgId && s.role !== 'external_client' && s.role !== 'platform_admin'
  );
  const orgClients = useMemo(
    () =>
      clients
        .filter((c) => c.orgId === activeOrgId)
        .filter((c) => statusFilter === 'all' || c.status === statusFilter)
        .filter(
          (c) =>
            !search.trim() ||
            c.name.toLowerCase().includes(search.toLowerCase()) ||
            c.code.toLowerCase().includes(search.toLowerCase()) ||
            c.contactName.toLowerCase().includes(search.toLowerCase())
        ),
    [clients, activeOrgId, statusFilter, search]
  );

  // Form state
  const [form, setForm] = useState({
    code: '',
    name: '',
    sector: 'Conseil & Services B2B',
    siret: '',
    vatNumber: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '+33 1 42 00 00 00',
    address: '',
    assignedStaffId: orgStaff[0]?.id || '',
    portalInvited: true,
  });

  const openCreateModal = () => {
    setEditingClient(null);
    setForm({
      code: `CLI-${String(clients.length + 101)}`,
      name: '',
      sector: 'Conseil & Services B2B',
      siret: '901 234 567 00018',
      vatNumber: 'FR55901234567',
      contactName: '',
      contactEmail: '',
      contactPhone: '+33 1 42 00 00 00',
      address: '10 Rue de la Bourse, 75002 Paris',
      assignedStaffId: orgStaff[0]?.id || '',
      portalInvited: true,
    });
    setModalOpen(true);
  };

  const openEditModal = (c: Client) => {
    setEditingClient(c);
    setForm({
      code: c.code,
      name: c.name,
      sector: c.sector,
      siret: c.siret,
      vatNumber: c.vatNumber,
      contactName: c.contactName,
      contactEmail: c.contactEmail,
      contactPhone: c.contactPhone,
      address: c.address,
      assignedStaffId: c.assignedStaffId,
      portalInvited: c.portalInvited,
    });
    setModalOpen(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim()) return;
    if (editingClient) {
      updateClient(editingClient.id, form);
    } else {
      const created = createClient({ ...form, status: 'active' });
      setSelectedClientId(created.id);
    }
    setModalOpen(false);
  };

  const selectedClient =
    clients.find((c) => c.id === selectedClientId && c.orgId === activeOrgId) ||
    orgClients[0] ||
    null;

  const clientCases = selectedClient
    ? cases.filter((cs) => cs.clientId === selectedClient.id)
    : [];
  const clientDocs = selectedClient
    ? documents.filter((d) => d.clientId === selectedClient.id)
    : [];
  const clientReqs = selectedClient
    ? evidenceRequests.filter((r) => r.clientId === selectedClient.id)
    : [];
  const clientExposure = selectedClient
    ? findings
        .filter(
          (f) =>
            clientCases.some((c) => c.id === f.caseId) &&
            f.status !== 'resolved' &&
            f.status !== 'exception_approved'
        )
        .reduce((sum, f) => sum + (f.financialAmount || 0), 0)
    : 0;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            {tr(locale, 'Gestion des clients', 'Client Directory')}
          </h1>
          <p className="text-sm text-[#64748B]">
            {tr(
              locale,
              'Portefeuille clients isolé par organisation, historique des dossiers et exposition suivie.',
              'Organization-isolated client portfolio, case history, and tracked financial exposure.'
            )}
          </p>
        </div>
        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center gap-2 px-4 py-2 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-xs font-semibold rounded-lg whitespace-nowrap shrink-0"
        >
          <Plus className="w-4 h-4" />
          {tr(locale, 'Nouveau client', 'New Client')}
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-white border border-[#E2E8F0] rounded-xl p-3.5">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={tr(
              locale,
              'Rechercher par raison sociale, code client ou contact...',
              'Search by company name, code, or contact...'
            )}
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-lg focus:outline-none focus:border-[#2563EB]"
          />
        </div>
        <div className="flex items-center gap-1 p-1 bg-[#F6F8FB] rounded-lg">
          {(
            [
              ['active', tr(locale, 'Actifs', 'Active')],
              ['archived', tr(locale, 'Archivés', 'Archived')],
              ['all', tr(locale, 'Tous', 'All')],
            ] as const
          ).map(([val, label]) => (
            <button
              key={val}
              type="button"
              onClick={() => setStatusFilter(val)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                statusFilter === val
                  ? 'bg-white text-[#172033] shadow-sm'
                  : 'text-[#64748B] hover:text-[#172033]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      </div>

      {/* Master-Detail Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
        {/* Clients Table */}
        <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                  <th className="py-3 px-4 font-semibold">{tr(locale, 'Client', 'Client')}</th>
                  <th className="py-3 px-3 font-semibold">{tr(locale, 'Code', 'Code')}</th>
                  <th className="py-3 px-3 font-semibold text-right">{tr(locale, 'Dossiers', 'Cases')}</th>
                  <th className="py-3 px-3 font-semibold text-right">{tr(locale, 'Écarts suivis', 'Discrepancies')}</th>
                  <th className="py-3 px-4 font-semibold text-right">{tr(locale, 'Actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {orgClients.map((c) => {
                  const cCases = cases.filter((cs) => cs.clientId === c.id);
                  const exp = findings
                    .filter(
                      (f) =>
                        cCases.some((cs) => cs.id === f.caseId) &&
                        f.status !== 'resolved' &&
                        f.status !== 'exception_approved'
                    )
                    .reduce((acc, f) => acc + (f.financialAmount || 0), 0);
                  const isSel = selectedClient?.id === c.id;
                  return (
                    <tr
                      key={c.id}
                      onClick={() => setSelectedClientId(c.id)}
                      className={`cursor-pointer transition-colors ${
                        isSel ? 'bg-[#2563EB]/5' : 'hover:bg-[#F6F8FB]'
                      }`}
                    >
                      <td className="py-3 px-4">
                        <p className="font-semibold text-[#172033]">{c.name}</p>
                        <p className="text-[11px] text-[#64748B]">
                          {c.sector} · {c.contactName}
                        </p>
                      </td>
                      <td className="py-3 px-3 font-mono text-[#64748B] whitespace-nowrap">
                        {c.code}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold">
                        {cCases.length}
                      </td>
                      <td className="py-3 px-3 text-right font-mono tabular-nums font-semibold text-[#172033]">
                        {exp > 0 ? formatCurrency(exp, locale) : '—'}
                      </td>
                      <td
                        className="py-3 px-4 text-right whitespace-nowrap"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => openEditModal(c)}
                          className="p-1.5 text-[#64748B] hover:text-[#2563EB] rounded"
                          title={tr(locale, 'Modifier', 'Edit')}
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleArchiveClient(c.id)}
                          className="p-1.5 text-[#64748B] hover:text-[#D97706] rounded"
                          title={
                            c.status === 'active'
                              ? tr(locale, 'Archiver', 'Archive')
                              : tr(locale, 'Réactiver', 'Restore')
                          }
                        >
                          {c.status === 'active' ? (
                            <Archive className="w-3.5 h-3.5" />
                          ) : (
                            <RotateCcw className="w-3.5 h-3.5" />
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
                {orgClients.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-10 text-center text-[#64748B]">
                      {tr(locale, 'Aucun client trouvé.', 'No clients found.')}
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Client Detail Drawer */}
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-5">
          {selectedClient ? (
            <>
              <div className="flex items-start justify-between gap-3 border-b border-[#E2E8F0] pb-4">
                <div>
                  <div className="flex items-center gap-2 text-xs text-[#64748B]">
                    <Building className="w-3.5 h-3.5 text-[#2563EB]" />
                    <span className="font-mono">{selectedClient.code}</span>
                    <span>·</span>
                    <span>SIRET {selectedClient.siret}</span>
                  </div>
                  <h2 className="text-lg font-bold text-[#172033] mt-1">{selectedClient.name}</h2>
                  <p className="text-xs text-[#64748B]">{selectedClient.address}</p>
                </div>
                <button
                  type="button"
                  onClick={() => openEditModal(selectedClient)}
                  className="px-3 py-1.5 text-xs font-semibold border border-[#E2E8F0] rounded-lg hover:bg-[#F6F8FB] whitespace-nowrap"
                >
                  {tr(locale, 'Modifier', 'Edit')}
                </button>
              </div>

              <div className="grid grid-cols-3 gap-3 text-xs">
                <div className="p-3 bg-[#F6F8FB] rounded-lg">
                  <p className="text-[#64748B]">{tr(locale, 'Dossiers', 'Cases')}</p>
                  <p className="text-base font-bold font-mono tabular-nums mt-0.5">
                    {clientCases.length}
                  </p>
                </div>
                <div className="p-3 bg-[#F6F8FB] rounded-lg">
                  <p className="text-[#64748B]">{tr(locale, 'Documents', 'Documents')}</p>
                  <p className="text-base font-bold font-mono tabular-nums mt-0.5">
                    {clientDocs.length}
                  </p>
                </div>
                <div className="p-3 bg-[#F6F8FB] rounded-lg">
                  <p className="text-[#64748B]">{tr(locale, 'Écarts ouverts', 'Open Discrep.')}</p>
                  <p className="text-base font-bold font-mono tabular-nums mt-0.5 text-[#172033]">
                    {formatCurrency(clientExposure, locale)}
                  </p>
                </div>
              </div>

              <div className="space-y-2 text-xs border-b border-[#E2E8F0] pb-4">
                <p className="font-semibold text-[#172033]">
                  {tr(locale, 'Contact principal & Référent cabinet', 'Primary Contact & Firm Owner')}
                </p>
                <p className="text-[#172033]">{selectedClient.contactName}</p>
                <p className="text-[#64748B] flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5" /> {selectedClient.contactEmail}
                </p>
                <p className="text-[#64748B] flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5" /> {selectedClient.contactPhone}
                </p>
                <p className="text-[#64748B]">
                  {tr(locale, 'Collaborateur référent : ', 'Assigned staff: ')}
                  <span className="font-medium text-[#172033]">
                    {staff.find((s) => s.id === selectedClient.assignedStaffId)?.name || '—'}
                  </span>
                </p>
                <p className="text-[#64748B]">
                  {tr(locale, 'TVA intracommunautaire : ', 'EU VAT Number: ')}
                  <span className="font-mono text-[#172033]">{selectedClient.vatNumber}</span>
                </p>
              </div>

              <div>
                <h3 className="text-xs font-bold text-[#172033] mb-2.5">
                  {tr(locale, 'Historique des dossiers', 'Case History')} ({clientCases.length})
                </h3>
                <div className="space-y-2">
                  {clientCases.map((cs) => (
                    <button
                      key={cs.id}
                      type="button"
                      onClick={() => navigate('case_detail', cs.id)}
                      className="w-full flex items-center justify-between gap-2 p-2.5 border border-[#E2E8F0] rounded-lg hover:border-[#2563EB] text-left transition-colors"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#172033] truncate">{cs.title}</p>
                        <p className="text-[11px] font-mono text-[#64748B]">{cs.id}</p>
                      </div>
                      <span className="text-[11px] font-semibold text-[#2563EB] whitespace-nowrap">
                        {CASE_STATUS_LABELS[cs.status][locale]}
                      </span>
                    </button>
                  ))}
                  {clientCases.length === 0 && (
                    <p className="text-xs text-[#64748B]">
                      {tr(locale, 'Aucun dossier associé.', 'No linked cases yet.')}
                    </p>
                  )}
                </div>
              </div>

              {clientReqs.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold text-[#172033] mb-2">
                    {tr(locale, 'Demandes de pièces', 'Evidence Requests')} ({clientReqs.length})
                  </h3>
                  <div className="space-y-1.5 text-xs">
                    {clientReqs.slice(0, 4).map((r) => (
                      <div
                        key={r.id}
                        className="flex items-center justify-between py-1.5 border-b border-[#F1F5F9]"
                      >
                        <span className="truncate text-[#172033]">{r.title}</span>
                        <span className="font-mono text-[11px] text-[#64748B] shrink-0 ml-2">
                          {r.status}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => navigate('cases')}
                className="w-full inline-flex items-center justify-center gap-2 py-2 text-xs font-semibold text-[#2563EB] border border-[#2563EB]/30 rounded-lg hover:bg-[#2563EB]/5"
              >
                <FolderOpen className="w-3.5 h-3.5" />
                {tr(locale, 'Ouvrir un dossier pour ce client', 'Create or view cases for this client')}
              </button>
            </>
          ) : (
            <p className="text-xs text-[#64748B]">
              {tr(locale, 'Sélectionnez un client.', 'Select a client.')}
            </p>
          )}
        </div>
      </div>

      {/* Create / Edit Client Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14263D]/45 p-4">
          <form
            onSubmit={handleSubmit}
            className="bg-white border border-[#E2E8F0] rounded-xl max-w-lg w-full p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-base font-bold text-[#172033]">
                {editingClient
                  ? tr(locale, 'Modifier la fiche client', 'Edit Client')
                  : tr(locale, 'Créer un nouveau client', 'Create New Client')}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="text-[#64748B] hover:text-[#172033]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div>
                <label className="block font-semibold mb-1">{tr(locale, 'Raison sociale *', 'Company Name *')}</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">{tr(locale, 'Code client *', 'Client Code *')}</label>
                <input
                  required
                  value={form.code}
                  onChange={(e) => setForm({ ...form, code: e.target.value })}
                  className="w-full px-3 py-2 font-mono border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">SIRET</label>
                <input
                  value={form.siret}
                  onChange={(e) => setForm({ ...form, siret: e.target.value })}
                  className="w-full px-3 py-2 font-mono border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">{tr(locale, 'N° TVA', 'VAT Number')}</label>
                <input
                  value={form.vatNumber}
                  onChange={(e) => setForm({ ...form, vatNumber: e.target.value })}
                  className="w-full px-3 py-2 font-mono border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">{tr(locale, 'Contact principal *', 'Primary Contact *')}</label>
                <input
                  required
                  value={form.contactName}
                  onChange={(e) => setForm({ ...form, contactName: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">{tr(locale, 'E-mail contact *', 'Contact Email *')}</label>
                <input
                  type="email"
                  required
                  value={form.contactEmail}
                  onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">{tr(locale, 'Secteur', 'Sector')}</label>
                <input
                  value={form.sector}
                  onChange={(e) => setForm({ ...form, sector: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">{tr(locale, 'Référent cabinet', 'Assigned Staff')}</label>
                <select
                  value={form.assignedStaffId}
                  onChange={(e) => setForm({ ...form, assignedStaffId: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg bg-white"
                >
                  {orgStaff.map((m) => (
                    <option key={m.id} value={m.id}>
                      {m.name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="block font-semibold mb-1">{tr(locale, 'Adresse', 'Address')}</label>
                <input
                  value={form.address}
                  onChange={(e) => setForm({ ...form, address: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 text-xs font-medium border border-[#E2E8F0] rounded-lg"
              >
                {tr(locale, 'Annuler', 'Cancel')}
              </button>
              <button
                type="submit"
                className="px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg"
              >
                {tr(locale, 'Enregistrer', 'Save')}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
