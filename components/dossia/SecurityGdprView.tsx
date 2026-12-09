'use client';

import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  Lock,
  RefreshCw,
  Server,
  Shield,
  ShieldAlert,
  UserCheck,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import { formatDateFR, tr } from '@/lib/dossia/i18n';
import { downloadJson } from '@/lib/dossia/exportUtils';
import { DsarRequest } from '@/lib/dossia/types';

export function SecurityGdprView() {
  const {
    locale,
    activeOrgId,
    demoClockDate,
    organizations,
    staff,
    documents,
    dsarRequests,
    securityIncidents,
    createDsarRequest,
    updateDsarStatus,
    addToast,
  } = useDossiaStore();

  const [tab, setTab] = useState<'controls' | 'gdpr' | 'resilience'>('controls');
  const [dsarName, setDsarName] = useState('');
  const [dsarEmail, setDsarEmail] = useState('');
  const [dsarType, setDsarType] = useState<DsarRequest['requestType']>('access');
  const [backupDrillStatus, setBackupDrillStatus] = useState<string | null>(null);

  const org = organizations.find((o) => o.id === activeOrgId);
  const orgStaff = staff.filter((s) => s.orgId === activeOrgId);
  const quarantinedDocs = documents.filter(
    (d) => d.orgId === activeOrgId && d.status === 'quarantined'
  );
  const orgDsars = dsarRequests.filter((d) => d.orgId === activeOrgId);

  const controlsMatrix = [
    {
      titleFr: 'MFA & Gestion de sessions (TOTP / Expiration)',
      titleEn: 'MFA & Session Management (TOTP / Expiry)',
      tagFr: 'Simulé (front-end) · Nécessite IdP backend',
      tagEn: 'Simulated (front-end) · Requires backend IdP',
      detailFr: `${orgStaff.filter((s) => s.mfaEnabled).length}/${orgStaff.length} comptes avec MFA simulée active dans cette organisation.`,
      detailEn: `${orgStaff.filter((s) => s.mfaEnabled).length}/${orgStaff.length} accounts have simulated MFA enabled in this organization.`,
    },
    {
      titleFr: 'Isolation multi-tenant & Contrôle RBAC strict',
      titleEn: 'Multi-Tenant Isolation & Strict RBAC',
      tagFr: 'Simulé (front-end) · RLS PostgreSQL proposé',
      tagEn: 'Simulated (front-end) · Proposed PostgreSQL RLS',
      detailFr:
        'Séparation logique stricte par orgId dans le prototype ; politique Row-Level Security (RLS) et jetons scopés requis en production.',
      detailEn:
        'Logical orgId separation in prototype; PostgreSQL Row-Level Security (RLS) and scoped tokens required in production.',
    },
    {
      titleFr: 'Résidence des données Union Européenne',
      titleEn: 'EU Data Residency',
      tagFr: 'Architecture proposée',
      tagEn: 'Proposed Architecture',
      detailFr:
        'Hébergement cible exclusivement en France / UE (Paris eu-west-3 / Francfort) pour base de données, stockage objet et sauvegardes.',
      detailEn:
        'Target hosting exclusively in France / EU (Paris / Frankfurt) for database, object storage, and backups.',
    },
    {
      titleFr: 'Chiffrement en transit & au repos (TLS 1.3 / AES-256 KMS)',
      titleEn: 'Encryption in Transit & at Rest (TLS 1.3 / AES-256 KMS)',
      tagFr: 'Nécessite implémentation backend',
      tagEn: 'Requires Backend Implementation',
      detailFr:
        'Stockage chiffré proposé avec clés gérées par organisation (KMS UE) et URLs signées à durée de vie courte.',
      detailEn:
        'Proposed encrypted object storage with per-tenant EU KMS keys and short-lived signed URLs.',
    },
    {
      titleFr: 'Confidentialité IA & Politique zéro ré-entraînement',
      titleEn: 'AI Data Confidentiality & No-Training Policy',
      tagFr: 'Gouvernance proposée · Vérification contractuelle requise',
      tagEn: 'Proposed Governance · Contractual Verification Required',
      detailFr:
        'Engagement zéro ré-entraînement sur les données clients, minimisation des champs envoyés et revue humaine avant toute amélioration.',
      detailEn:
        'Zero-training policy on client documents, field minimization, and gated human governance before dataset curation.',
    },
    {
      titleFr: 'Validation fichiers & Quarantaine antivirus',
      titleEn: 'File Validation & Malware Quarantine',
      tagFr: 'Simulé (front-end) · Scan serveur requis',
      tagEn: 'Simulated (front-end) · Server Scanning Required',
      detailFr: `${quarantinedDocs.length} document(s) en quarantaine simulée. En production : ClamAV / CDR serveur avant ingestion.`,
      detailEn: `${quarantinedDocs.length} document(s) in simulated quarantine. In production: server-side ClamAV / CDR before ingestion.`,
    },
  ];

  const subprocessors = [
    { name: 'Cloud UE (France / Allemagne) — Proposé', purpose: 'Hébergement applicatif, PostgreSQL & Stockage objet', residency: 'UE (Paris)', dpa: 'À contractualiser (Proposé)' },
    { name: 'Fournisseur OCR / IA UE (Zero Data Retention) — Proposé', purpose: 'Extraction structurée sans entraînement', residency: 'UE', dpa: 'DPA & Annexe IA requis' },
    { name: 'Service E-mail transactionnel UE — Proposé', purpose: 'Invitations, notifications & relances', residency: 'UE', dpa: 'À contractualiser (Proposé)' },
    { name: 'Observabilité & Sauvegardes chiffrées — Proposé', purpose: 'Journaux techniques & PRA', residency: 'UE', dpa: 'À contractualiser (Proposé)' },
  ];

  const auditRemediation = [
    { id: 'AUD-SEC-01', itemFr: 'Test d’intrusion boîte grise (OWASP Top 10 / API)', itemEn: 'Grey-box Penetration Test (OWASP Top 10 / API)', statusFr: 'Audit indépendant requis avant mise en production', statusEn: 'Independent audit required before production' },
    { id: 'AUD-SEC-02', itemFr: 'Vérification isolation multi-tenant (RLS & IAM)', itemEn: 'Multi-tenant isolation verification (RLS & IAM)', statusFr: 'Architecture proposée — À valider par tiers', statusEn: 'Proposed architecture — Third-party verification needed' },
    { id: 'AUD-SEC-03', itemFr: 'Immuabilité piste d’audit (Stockage WORM / horodatage)', itemEn: 'Tamper-evident audit storage (WORM / timestamping)', statusFr: 'Nécessite implémentation backend', statusEn: 'Requires backend implementation' },
  ];

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            {tr(locale, 'Centre Sécurité, Gouvernance & RGPD', 'Security & GDPR Governance Center')}
          </h1>
          <p className="text-sm text-[#64748B]">
            {tr(
              locale,
              'Démonstration des contrôles proposés et simulés pour la cible production européenne.',
              'Demonstration of proposed and simulated security and GDPR controls for European production deployment.'
            )}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-white border border-[#E2E8F0] rounded-lg shrink-0">
          {(
            [
              ['controls', tr(locale, 'Contrôles & Sécurité', 'Security Controls')],
              ['gdpr', tr(locale, 'RGPD, DSAR & Sous-traitants', 'GDPR, DSAR & DPA')],
              ['resilience', tr(locale, 'Sauvegardes, PRA & Audit', 'Backups, DR & Audit')],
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

      {/* Mandatory Transparency Disclosure */}
      <div className="flex items-start gap-3 p-4 bg-white border border-[#DC2626]/35 rounded-xl text-xs text-[#172033]">
        <AlertTriangle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
        <p>
          <strong>{tr(locale, 'Transparence prototype front-end : ', 'Front-End Prototype Disclosure: ')}</strong>
          {tr(
            locale,
            'Ce prototype 100 % front-end illustre les interfaces d’administration sécurité et RGPD. Il ne fournit pas de conformité RGPD effective, de sécurité de production, de chiffrement serveur ni de piste d’audit infalsifiable ; tous les contrôles critiques nécessitent une implémentation backend et une vérification indépendante.',
            'This 100% front-end prototype demonstrates security and GDPR governance interfaces only. It does NOT provide genuine GDPR compliance, production security, server encryption, or tamper-proof audit logs; all production controls require backend engineering and independent verification.'
          )}
        </p>
      </div>

      {/* TAB 1: Security Controls & Quarantine */}
      {tab === 'controls' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {controlsMatrix.map((c) => (
              <div
                key={c.titleFr}
                className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-2.5"
              >
                <div className="flex items-center gap-2 text-xs font-semibold text-[#2563EB]">
                  <Shield className="w-4 h-4 shrink-0" />
                  <span>{locale === 'fr' ? c.tagFr : c.tagEn}</span>
                </div>
                <h2 className="text-sm font-bold text-[#172033]">
                  {locale === 'fr' ? c.titleFr : c.titleEn}
                </h2>
                <p className="text-xs text-[#64748B] leading-relaxed">
                  {locale === 'fr' ? c.detailFr : c.detailEn}
                </p>
              </div>
            ))}
          </div>

          {/* Quarantine Console */}
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
                <ShieldAlert className="w-4 h-4 text-[#DC2626]" />
                {tr(locale, 'Console de quarantaine fichiers (Simulée)', 'File Quarantine Console (Simulated)')}
              </h2>
              <span className="text-xs font-mono text-[#64748B]">
                {quarantinedDocs.length} {tr(locale, 'élément(s)', 'item(s)')}
              </span>
            </div>
            {quarantinedDocs.length === 0 ? (
              <p className="text-xs text-[#64748B]">
                {tr(
                  locale,
                  'Aucun fichier en quarantaine. Testez le bouton « Simuler quarantaine » dans le module Documents.',
                  'No quarantined files. Try the "Simulate Quarantine" action in the Documents module.'
                )}
              </p>
            ) : (
              <div className="divide-y divide-[#E2E8F0] text-xs">
                {quarantinedDocs.map((d) => (
                  <div key={d.id} className="py-2.5 flex items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-[#DC2626]">{d.fileName}</p>
                      <p className="text-[11px] text-[#64748B]">{d.quarantineReason}</p>
                    </div>
                    <span className="font-mono text-[11px] text-[#64748B]">{d.caseId}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: GDPR, DSAR & Subprocessors */}
      {tab === 'gdpr' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
                <UserCheck className="w-4 h-4 text-[#2563EB]" />
                {tr(locale, 'Demandes d’exercice des droits (DSAR — Simulé)', 'Data Subject Access Requests (DSAR — Simulated)')}
              </h2>
              <button
                type="button"
                onClick={() =>
                  downloadJson(`DOSSIA_Export_RGPD_${activeOrgId}.json`, {
                    organization: org,
                    retentionDays: org?.retentionDays,
                    dsarRequests: orgDsars,
                    note: 'Export simulé front-end pour démonstration RGPD',
                  })
                }
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#14263D] border border-[#E2E8F0] rounded-lg hover:bg-[#F6F8FB]"
              >
                <Download className="w-3.5 h-3.5" />
                {tr(locale, 'Exporter registre JSON', 'Export Registry JSON')}
              </button>
            </div>

            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!dsarName.trim() || !dsarEmail.trim()) return;
                createDsarRequest({
                  subjectName: dsarName.trim(),
                  subjectEmail: dsarEmail.trim(),
                  requestType: dsarType,
                });
                setDsarName('');
                setDsarEmail('');
              }}
              className="grid grid-cols-1 sm:grid-cols-4 gap-2 text-xs"
            >
              <input
                required
                value={dsarName}
                onChange={(e) => setDsarName(e.target.value)}
                placeholder={tr(locale, 'Nom personne concernée', 'Subject name')}
                className="px-2.5 py-2 border border-[#E2E8F0] rounded-lg"
              />
              <input
                type="email"
                required
                value={dsarEmail}
                onChange={(e) => setDsarEmail(e.target.value)}
                placeholder="email@demo.fr"
                className="px-2.5 py-2 border border-[#E2E8F0] rounded-lg"
              />
              <select
                value={dsarType}
                onChange={(e) => setDsarType(e.target.value as DsarRequest['requestType'])}
                className="px-2.5 py-2 border border-[#E2E8F0] rounded-lg bg-white"
              >
                <option value="access">Accès</option>
                <option value="erasure">Effacement</option>
                <option value="rectification">Rectification</option>
                <option value="portability">Portabilité</option>
              </select>
              <button
                type="submit"
                className="px-3 py-2 font-semibold text-white bg-[#2563EB] rounded-lg"
              >
                {tr(locale, 'Enregistrer', 'Record')}
              </button>
            </form>

            <div className="divide-y divide-[#E2E8F0] text-xs">
              {orgDsars.map((r) => (
                <div key={r.id} className="py-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-[#172033]">
                      {r.id} · {r.subjectName} ({r.requestType})
                    </p>
                    <p className="text-[11px] text-[#64748B]">
                      {r.subjectEmail} · {tr(locale, 'Échéance légale : ', 'Legal due: ')}
                      <span className="font-mono">{formatDateFR(r.dueDate)}</span>
                    </p>
                  </div>
                  <select
                    value={r.status}
                    onChange={(e) => updateDsarStatus(r.id, e.target.value as DsarRequest['status'])}
                    className="px-2.5 py-1 border border-[#E2E8F0] rounded bg-[#F6F8FB] font-semibold"
                  >
                    <option value="received">Reçue</option>
                    <option value="in_progress">En cours</option>
                    <option value="completed">Clôturée</option>
                  </select>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 text-xs">
            <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
              <Database className="w-4 h-4 text-[#0D9488]" />
              {tr(locale, 'Sous-traitants & Statut DPA (Architecture proposée)', 'Subprocessors & DPA Status (Proposed)')}
            </h2>
            <div className="space-y-2.5">
              {subprocessors.map((sp) => (
                <div key={sp.name} className="p-3 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg">
                  <p className="font-bold text-[#172033]">{sp.name}</p>
                  <p className="text-[#64748B] mt-0.5">{sp.purpose}</p>
                  <p className="font-mono text-[11px] text-[#0D9488] mt-1">
                    {sp.residency} · {sp.dpa}
                  </p>
                </div>
              ))}
            </div>
            <div className="pt-2 border-t border-[#E2E8F0]">
              <p className="text-[#64748B]">
                {tr(locale, 'Politique de rétention configurée (simulée) : ', 'Configured retention policy (simulated): ')}
                <strong className="font-mono text-[#172033]">{org?.retentionDays || 3650} jours</strong> (10 ans comptables France).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: Backups, RPO/RTO, Incidents & Independent Audit */}
      {tab === 'resilience' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 text-xs">
            <div className="flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
                <Server className="w-4 h-4 text-[#2563EB]" />
                {tr(locale, 'Sauvegardes, RPO/RTO & Exercice PRA (Simulé)', 'Backups, RPO/RTO & Restore Drill (Simulated)')}
              </h2>
              <button
                type="button"
                onClick={() => {
                  setBackupDrillStatus(
                    `Exercice de restauration simulé validé le ${formatDateFR(demoClockDate)} (RPO cible : 15 min · RTO simulé : 34 min · Intégrité vérifiée en environnement isolé).`
                  );
                  addToast({
                    title: tr(locale, 'Exercice de restauration simulé terminé', 'Simulated restore drill completed'),
                    tone: 'success',
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-white bg-[#0D9488] rounded-lg"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                {tr(locale, 'Simuler test de restauration', 'Run Restore Drill')}
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="p-3 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg">
                <p className="text-[#64748B]">RPO cible (proposé)</p>
                <p className="text-lg font-bold font-mono text-[#14263D] mt-0.5">15 min</p>
              </div>
              <div className="p-3 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg">
                <p className="text-[#64748B]">RTO cible (proposé)</p>
                <p className="text-lg font-bold font-mono text-[#14263D] mt-0.5">&lt; 2 heures</p>
              </div>
            </div>

            {backupDrillStatus && (
              <div className="p-3 bg-[#16A34A]/10 border border-[#16A34A]/30 rounded-lg text-[#16A34A] flex items-start gap-2">
                <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{backupDrillStatus}</span>
              </div>
            )}

            <div className="space-y-2 pt-2 border-t border-[#E2E8F0]">
              <p className="font-bold text-[#172033]">
                {tr(locale, 'Journal des incidents & exercices', 'Incident & Drill Log')}
              </p>
              {securityIncidents.map((inc) => (
                <div key={inc.id} className="p-3 border border-[#E2E8F0] rounded-lg">
                  <div className="flex justify-between">
                    <span className="font-mono font-bold text-[#14263D]">{inc.id}</span>
                    <span className="text-[#16A34A] font-semibold">{inc.status}</span>
                  </div>
                  <p className="font-semibold text-[#172033] mt-0.5">{inc.title}</p>
                  <p className="text-[#64748B] mt-0.5">{inc.summary}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-6 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 text-xs">
            <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
              <Lock className="w-4 h-4 text-[#DC2626]" />
              {tr(locale, 'Suivi audit de sécurité indépendant & remédiation', 'Independent Security Audit & Remediation')}
            </h2>
            <p className="text-[#64748B]">
              {tr(
                locale,
                'Avant toute mise en production commerciale, les éléments ci-dessous doivent faire l’objet d’une implémentation serveur et d’une vérification par un cabinet tiers qualifié (PASSI / ISO 27001).',
                'Prior to commercial production launch, the items below require backend implementation and independent third-party verification.'
              )}
            </p>
            <div className="space-y-2.5">
              {auditRemediation.map((ar) => (
                <div key={ar.id} className="p-3.5 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg">
                  <p className="font-mono font-bold text-[#2563EB]">{ar.id}</p>
                  <p className="font-semibold text-[#172033] mt-0.5">
                    {locale === 'fr' ? ar.itemFr : ar.itemEn}
                  </p>
                  <p className="text-[#D97706] font-medium mt-1">
                    {locale === 'fr' ? ar.statusFr : ar.statusEn}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
