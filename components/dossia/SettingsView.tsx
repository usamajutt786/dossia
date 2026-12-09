'use client';

import React, { useState } from 'react';
import { Check, Plus, Save, Users, X } from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import { ROLE_LABELS, tr } from '@/lib/dossia/i18n';
import { UserRole } from '@/lib/dossia/types';

export function SettingsView() {
  const {
    locale,
    setLocale,
    activeOrgId,
    activeUserId,
    organizations,
    staff,
    updateOrganizationSettings,
    inviteStaffMember,
    updateStaffMember,
    navigate,
  } = useDossiaStore();

  const org = organizations.find((o) => o.id === activeOrgId) || organizations[0];
  const me = staff.find((s) => s.id === activeUserId);
  const orgStaff = staff.filter((s) => s.orgId === activeOrgId && s.role !== 'platform_admin');

  const [tab, setTab] = useState<'org' | 'team' | 'permissions' | 'ai_portal'>('org');

  // Organization settings form
  const [orgName, setOrgName] = useState(org.name);
  const [orgCity, setOrgCity] = useState(org.city);
  const [retentionDays, setRetentionDays] = useState(org.retentionDays);
  const [confidenceThreshold, setConfidenceThreshold] = useState(org.aiConfidenceThreshold);
  const [dualSignOff, setDualSignOff] = useState(org.requireDualSignOff);
  const [brandColor, setBrandColor] = useState(org.portalBrandColor);
  const [welcomeMsg, setWelcomeMsg] = useState(org.portalWelcomeMessage);

  // Staff Invite
  const [invName, setInvName] = useState('');
  const [invEmail, setInvEmail] = useState('');
  const [invRole, setInvRole] = useState<UserRole>('case_handler');
  const [invTitle, setInvTitle] = useState('Collaborateur Comptable');

  const permissionMatrix = [
    { capFr: 'Créer / gérer clients et dossiers', capEn: 'Create / manage clients & cases', admin: true, rev: true, handler: true, client: false, plat: false },
    { capFr: 'Analyser pièces & corriger champs extraits', capEn: 'Inspect docs & correct extracted fields', admin: true, rev: true, handler: true, client: false, plat: false },
    { capFr: 'Approuver dossier & accorder exceptions justifiées', capEn: 'Approve cases & grant justified exceptions', admin: true, rev: true, handler: false, client: false, plat: false },
    { capFr: 'Configurer règles de conformité & workflows', capEn: 'Configure compliance rules & workflows', admin: true, rev: true, handler: false, client: false, plat: false },
    { capFr: 'Gérer équipe, rôles & paramètres cabinet', capEn: 'Manage staff, roles & firm settings', admin: true, rev: false, handler: false, client: false, plat: false },
    { capFr: 'Déposer pièces demandées (portail isolé)', capEn: 'Submit requested evidence (isolated portal)', admin: false, rev: false, handler: false, client: true, plat: false },
    { capFr: 'Voir métriques plateforme agrégées (sans docs clients)', capEn: 'View aggregate platform metrics (no client docs)', admin: false, rev: false, handler: false, client: false, plat: true },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            {tr(locale, 'Paramètres du cabinet & Gestion des rôles', 'Firm Settings & Role Management')}
          </h1>
          <p className="text-sm text-[#64748B]">
            {org.name} · {tr(locale, 'Profil, localisation, équipe, matrice RBAC, rétention, IA et portail client.', 'Profile, localization, team, RBAC matrix, retention, AI config, and client portal branding.')}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-white border border-[#E2E8F0] rounded-lg shrink-0">
          {(
            [
              ['org', tr(locale, 'Organisation & Profil', 'Org & Profile')],
              ['team', tr(locale, 'Équipe & Invitations', 'Team & Invites')],
              ['permissions', tr(locale, 'Matrice des rôles', 'Permission Matrix')],
              ['ai_portal', tr(locale, 'IA, Rétention & Portail', 'AI, Retention & Portal')],
            ] as const
          ).map(([id, lbl]) => (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md whitespace-nowrap ${
                tab === id ? 'bg-[#14263D] text-white' : 'text-[#64748B]'
              }`}
            >
              {lbl}
            </button>
          ))}
        </div>
      </div>

      {/* TAB 1: Org, Profile, Localization & Financial Prefs */}
      {tab === 'org' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 text-xs">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#172033]">
              {tr(locale, 'Identité du cabinet & Préférences financières', 'Firm Identity & Financial Preferences')}
            </h2>
            <div className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">{tr(locale, 'Nom de l’organisation', 'Organization Name')}</label>
                <input
                  value={orgName}
                  onChange={(e) => setOrgName(e.target.value)}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">{tr(locale, 'Ville', 'City')}</label>
                  <input
                    value={orgCity}
                    onChange={(e) => setOrgCity(e.target.value)}
                    className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">SIRET</label>
                  <input
                    disabled
                    value={org.siret}
                    className="w-full px-3 py-2 font-mono bg-[#F8FAFC] border border-[#E2E8F0] rounded-lg text-[#64748B]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-3 gap-3 p-3 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg">
                <div>
                  <span className="text-[#64748B] block">{tr(locale, 'Devise', 'Currency')}</span>
                  <span className="font-mono font-bold text-[#172033]">EUR (€)</span>
                </div>
                <div>
                  <span className="text-[#64748B] block">{tr(locale, 'Fuseau horaire', 'Timezone')}</span>
                  <span className="font-mono font-bold text-[#172033]">Europe/Paris</span>
                </div>
                <div>
                  <span className="text-[#64748B] block">{tr(locale, 'Format date', 'Date format')}</span>
                  <span className="font-mono font-bold text-[#172033]">DD/MM/YYYY</span>
                </div>
              </div>
              <button
                type="button"
                onClick={() => updateOrganizationSettings(org.id, { name: orgName, city: orgCity })}
                className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-[#2563EB] rounded-lg"
              >
                <Save className="w-3.5 h-3.5" />
                {tr(locale, 'Enregistrer', 'Save Changes')}
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
            <h2 className="text-sm font-bold text-[#172033]">
              {tr(locale, 'Profil actif & Langue d’interface', 'Active Profile & Interface Language')}
            </h2>
            <div className="p-3.5 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg space-y-1">
              <p className="font-bold text-[#172033] text-sm">{me?.name}</p>
              <p className="text-[#64748B]">{me?.email} · {me?.title}</p>
              <p className="text-[#0D9488] font-semibold">
                MFA : {me?.mfaEnabled ? 'Activée (simulée)' : 'Désactivée'}
              </p>
            </div>
            <div>
              <label className="block font-semibold mb-2">{tr(locale, 'Langue de l’application', 'Application Language')}</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setLocale('fr')}
                  className={`px-4 py-2 font-semibold rounded-lg border ${
                    locale === 'fr' ? 'bg-[#14263D] text-white border-[#14263D]' : 'border-[#E2E8F0]'
                  }`}
                >
                  Français (Défaut)
                </button>
                <button
                  type="button"
                  onClick={() => setLocale('en')}
                  className={`px-4 py-2 font-semibold rounded-lg border ${
                    locale === 'en' ? 'bg-[#14263D] text-white border-[#14263D]' : 'border-[#E2E8F0]'
                  }`}
                >
                  English
                </button>
              </div>
            </div>
            <div className="pt-3 border-t border-[#E2E8F0] flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => navigate('workflows')}
                className="px-3 py-1.5 border border-[#E2E8F0] rounded-lg font-semibold hover:bg-[#F6F8FB]"
              >
                {tr(locale, 'Modèles de workflows', 'Workflow Templates')}
              </button>
              <button
                type="button"
                onClick={() => navigate('subscription')}
                className="px-3 py-1.5 border border-[#E2E8F0] rounded-lg font-semibold hover:bg-[#F6F8FB]"
              >
                {tr(locale, 'Abonnement & Quotas', 'Subscription & Quotas')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Staff Invitations & Role Activation */}
      {tab === 'team' && (
        <div className="space-y-5 text-xs">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!invName.trim() || !invEmail.trim()) return;
              inviteStaffMember({
                name: invName.trim(),
                email: invEmail.trim(),
                role: invRole,
                title: invTitle.trim(),
              });
              setInvName('');
              setInvEmail('');
            }}
            className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3"
          >
            <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
              <Users className="w-4 h-4 text-[#2563EB]" />
              {tr(locale, 'Inviter un collaborateur (Simulé)', 'Invite Team Member (Simulated)')}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
              <input
                required
                value={invName}
                onChange={(e) => setInvName(e.target.value)}
                placeholder={tr(locale, 'Nom complet', 'Full name')}
                className="px-3 py-2 border border-[#E2E8F0] rounded-lg"
              />
              <input
                type="email"
                required
                value={invEmail}
                onChange={(e) => setInvEmail(e.target.value)}
                placeholder="collaborateur@cabinet-demo.fr"
                className="px-3 py-2 border border-[#E2E8F0] rounded-lg"
              />
              <input
                value={invTitle}
                onChange={(e) => setInvTitle(e.target.value)}
                placeholder={tr(locale, 'Fonction', 'Title')}
                className="px-3 py-2 border border-[#E2E8F0] rounded-lg"
              />
              <select
                value={invRole}
                onChange={(e) => setInvRole(e.target.value as UserRole)}
                className="px-3 py-2 border border-[#E2E8F0] rounded-lg bg-white"
              >
                <option value="case_handler">{ROLE_LABELS.case_handler[locale]}</option>
                <option value="reviewer">{ROLE_LABELS.reviewer[locale]}</option>
                <option value="firm_admin">{ROLE_LABELS.firm_admin[locale]}</option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-1 px-4 py-2 font-semibold text-white bg-[#2563EB] rounded-lg"
              >
                <Plus className="w-3.5 h-3.5" />
                {tr(locale, 'Inviter', 'Invite')}
              </button>
            </div>
          </form>

          <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                  <th className="py-3 px-4 font-semibold">{tr(locale, 'Utilisateur', 'User')}</th>
                  <th className="py-3 px-3 font-semibold">{tr(locale, 'Rôle', 'Role')}</th>
                  <th className="py-3 px-3 font-semibold">MFA</th>
                  <th className="py-3 px-4 font-semibold text-right">{tr(locale, 'Statut du compte', 'Account Status')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {orgStaff.map((m) => (
                  <tr key={m.id}>
                    <td className="py-3 px-4">
                      <p className="font-semibold text-[#172033]">{m.name}</p>
                      <p className="text-[11px] text-[#64748B]">
                        {m.email} · {m.title}
                      </p>
                    </td>
                    <td className="py-3 px-3">
                      <select
                        value={m.role}
                        onChange={(e) =>
                          updateStaffMember(m.id, { role: e.target.value as UserRole })
                        }
                        className="px-2 py-1 border border-[#E2E8F0] rounded bg-[#F6F8FB]"
                      >
                        <option value="firm_admin">{ROLE_LABELS.firm_admin[locale]}</option>
                        <option value="reviewer">{ROLE_LABELS.reviewer[locale]}</option>
                        <option value="case_handler">{ROLE_LABELS.case_handler[locale]}</option>
                        <option value="external_client">{ROLE_LABELS.external_client[locale]}</option>
                      </select>
                    </td>
                    <td className="py-3 px-3">
                      <button
                        type="button"
                        onClick={() => updateStaffMember(m.id, { mfaEnabled: !m.mfaEnabled })}
                        className={`font-semibold ${
                          m.mfaEnabled ? 'text-[#16A34A]' : 'text-[#D97706]'
                        }`}
                      >
                        {m.mfaEnabled ? 'MFA Active' : 'MFA Inactive'}
                      </button>
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => updateStaffMember(m.id, { active: !m.active })}
                        className={`px-3 py-1 rounded-md border font-semibold ${
                          m.active
                            ? 'border-[#16A34A]/40 text-[#16A34A]'
                            : 'border-[#DC2626]/40 text-[#DC2626]'
                        }`}
                      >
                        {m.active ? tr(locale, 'Actif', 'Active') : tr(locale, 'Désactivé', 'Deactivated')}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: Permission Matrix */}
      {tab === 'permissions' && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden text-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B]">
                  <th className="py-3 px-4 font-semibold">{tr(locale, 'Capacité / Permission', 'Capability / Permission')}</th>
                  <th className="py-3 px-3 text-center font-semibold">Admin Cabinet</th>
                  <th className="py-3 px-3 text-center font-semibold">Réviseur</th>
                  <th className="py-3 px-3 text-center font-semibold">Collaborateur</th>
                  <th className="py-3 px-3 text-center font-semibold">Client Externe</th>
                  <th className="py-3 px-3 text-center font-semibold">Admin Plateforme</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E2E8F0]">
                {permissionMatrix.map((row) => (
                  <tr key={row.capFr}>
                    <td className="py-3 px-4 font-medium text-[#172033]">
                      {locale === 'fr' ? row.capFr : row.capEn}
                    </td>
                    {[row.admin, row.rev, row.handler, row.client, row.plat].map((ok, i) => (
                      <td key={i} className="py-3 px-3 text-center">
                        {ok ? (
                          <Check className="w-4 h-4 text-[#16A34A] mx-auto" />
                        ) : (
                          <X className="w-4 h-4 text-[#CBD5E1] mx-auto" />
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 4: AI Config, Retention & Client Portal Branding */}
      {tab === 'ai_portal' && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5 text-xs max-w-2xl">
          <h2 className="text-sm font-bold text-[#172033]">
            {tr(locale, 'Traitement IA, Conservation & Personnalisation Portail Client', 'AI Config, Data Retention & Client Portal Branding')}
          </h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block font-semibold mb-1">
                {tr(locale, 'Seuil de revue humaine IA (%)', 'AI Human-Review Threshold (%)')}
              </label>
              <input
                type="number"
                min={50}
                max={99}
                value={confidenceThreshold}
                onChange={(e) => setConfidenceThreshold(Number(e.target.value))}
                className="w-full px-3 py-2 font-mono border border-[#E2E8F0] rounded-lg"
              />
            </div>
            <div>
              <label className="block font-semibold mb-1">
                {tr(locale, 'Rétention documentaire (jours)', 'Document Retention (days)')}
              </label>
              <input
                type="number"
                min={365}
                max={7300}
                value={retentionDays}
                onChange={(e) => setRetentionDays(Number(e.target.value))}
                className="w-full px-3 py-2 font-mono border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>

          <label className="flex items-center gap-2">
            <input
              type="checkbox"
              checked={dualSignOff}
              onChange={(e) => setDualSignOff(e.target.checked)}
            />
            <span>
              {tr(
                locale,
                'Exiger un visa réviseur explicite avant toute approbation de dossier',
                'Require explicit reviewer sign-off prior to any case approval'
              )}
            </span>
          </label>

          <div className="pt-3 border-t border-[#E2E8F0] space-y-3">
            <div>
              <label className="block font-semibold mb-1">
                {tr(locale, 'Couleur bandeau portail client', 'Client Portal Banner Color')}
              </label>
              <div className="flex items-center gap-2">
                {['#14263D', '#2563EB', '#0D9488'].map((col) => (
                  <button
                    key={col}
                    type="button"
                    onClick={() => setBrandColor(col)}
                    className={`w-8 h-8 rounded-lg border-2 ${
                      brandColor === col ? 'border-[#172033]' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: col }}
                  />
                ))}
                <input
                  value={brandColor}
                  onChange={(e) => setBrandColor(e.target.value)}
                  className="px-2.5 py-1.5 font-mono border border-[#E2E8F0] rounded-lg w-28"
                />
              </div>
            </div>
            <div>
              <label className="block font-semibold mb-1">
                {tr(locale, 'Message d’accueil portail client', 'Client Portal Welcome Message')}
              </label>
              <textarea
                rows={2}
                value={welcomeMsg}
                onChange={(e) => setWelcomeMsg(e.target.value)}
                className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              updateOrganizationSettings(org.id, {
                aiConfidenceThreshold: confidenceThreshold,
                retentionDays,
                requireDualSignOff: dualSignOff,
                portalBrandColor: brandColor,
                portalWelcomeMessage: welcomeMsg,
              })
            }
            className="inline-flex items-center gap-1.5 px-4 py-2 font-semibold text-white bg-[#2563EB] rounded-lg"
          >
            <Save className="w-3.5 h-3.5" />
            {tr(locale, 'Enregistrer la configuration', 'Save Configuration')}
          </button>
        </div>
      )}
    </div>
  );
}
