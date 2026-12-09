'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import { ROLE_LABELS, tr } from '@/lib/dossia/i18n';

type AuthMode = 'login' | 'mfa' | 'register' | 'recovery' | 'invite';

export function AuthPortal() {
  const {
    locale,
    setLocale,
    staff,
    organizations,
    loginAsUser,
    registerSimulatedAccount,
    addToast,
  } = useDossiaStore();

  const [mode, setMode] = useState<AuthMode>('login');
  const [email, setEmail] = useState('t.vasseur@horizon-demo.fr');
  const [password, setPassword] = useState('DemoPass2026!');
  const [mfaCode, setMfaCode] = useState('482910');
  const [pendingUserId, setPendingUserId] = useState<string>('staff-h-2');
  const [emailVerifiedStep, setEmailVerifiedStep] = useState(false);

  // Register onboarding state
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regOrg, setRegOrg] = useState('');
  const [regSector, setRegSector] = useState('Expertise comptable & Conseil fiscal');
  const [regCity, setRegCity] = useState('Paris');

  // Recovery / invite state
  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [recoverySent, setRecoverySent] = useState(false);
  const [inviteCode, setInviteCode] = useState('INV-HORIZON-2026');

  const demoQuickProfiles = [
    staff.find((s) => s.id === 'staff-h-1'), // Firm Admin
    staff.find((s) => s.id === 'staff-h-2'), // Reviewer
    staff.find((s) => s.id === 'staff-h-3'), // Case Handler
    staff.find((s) => s.id === 'staff-h-4'), // External Client
    staff.find((s) => s.id === 'staff-p-1'), // Platform Admin
  ].filter(Boolean);

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const matched =
      staff.find((s) => s.email.toLowerCase() === email.trim().toLowerCase()) ||
      staff.find((s) => s.id === 'staff-h-2')!;
    setPendingUserId(matched.id);
    setMode('mfa');
  };

  const handleMfaVerify = (e: React.FormEvent) => {
    e.preventDefault();
    if (mfaCode.trim().length < 6) {
      addToast({
        title: tr(locale, 'Code MFA à 6 chiffres requis', '6-digit MFA code required'),
        tone: 'warning',
      });
      return;
    }
    loginAsUser(pendingUserId);
  };

  const handleRegister = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regName.trim() || !regEmail.trim() || !regOrg.trim()) return;
    if (!emailVerifiedStep) {
      setEmailVerifiedStep(true);
      addToast({
        title: tr(
          locale,
          'Lien de vérification e-mail simulé envoyé',
          'Simulated email verification link sent'
        ),
        tone: 'info',
      });
      return;
    }
    registerSimulatedAccount({
      name: regName.trim(),
      email: regEmail.trim(),
      orgName: regOrg.trim(),
      sector: regSector,
      city: regCity,
    });
  };

  const handleAcceptInvite = (e: React.FormEvent) => {
    e.preventDefault();
    addToast({
      title: tr(locale, 'Invitation cabinet acceptée (simulation)', 'Firm invitation accepted (simulated)'),
      description: inviteCode,
      tone: 'success',
    });
    loginAsUser('staff-h-3');
  };

  return (
    <div className="min-h-screen bg-[#F6F8FB] flex flex-col lg:flex-row">
      {/* Left Enterprise Brand Panel */}
      <div className="lg:w-[44%] bg-[#14263D] text-white p-8 lg:p-14 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-[#2563EB] flex items-center justify-center font-bold text-lg tracking-tight">
                D
              </div>
              <span className="text-xl font-bold tracking-tight">DOSSIA</span>
            </div>
            <div className="flex items-center gap-1 bg-white/10 p-1 rounded-lg">
              <button
                type="button"
                onClick={() => setLocale('fr')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  locale === 'fr' ? 'bg-white text-[#14263D]' : 'text-slate-300 hover:text-white'
                }`}
              >
                FR
              </button>
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors ${
                  locale === 'en' ? 'bg-white text-[#14263D]' : 'text-slate-300 hover:text-white'
                }`}
              >
                EN
              </button>
            </div>
          </div>

          <h1 className="mt-12 text-3xl lg:text-4xl font-bold tracking-tight leading-tight text-balance">
            {tr(
              locale,
              'Intelligence documentaire, conformité et maîtrise financière pour cabinets.',
              'Document intelligence, compliance, and financial accuracy for advisory firms.'
            )}
          </h1>
          <p className="mt-4 text-sm text-slate-300 leading-relaxed max-w-md">
            {tr(
              locale,
              'Plateforme B2B multi-cabinets conçue pour les experts-comptables, avocats, fiscalistes et conseils en financement : extraction structurée, contrôle déterministe, validation humaine obligatoire et piste d’audit complète.',
              'Multi-tenant B2B platform for accounting, law, tax, and funding advisory firms: structured extraction, deterministic rules, mandatory human validation, and full auditability.'
            )}
          </p>

          <div className="mt-10 space-y-4 border-t border-white/10 pt-8 text-sm">
            <div className="flex items-start gap-3">
              <ShieldCheck className="w-5 h-5 text-[#0D9488] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  {tr(locale, 'Simulation 100 % Front-End', '100% Front-End Simulation')}
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  {tr(
                    locale,
                    'Authentification, MFA, isolation multi-tenant et extraction IA sont simulées localement dans le navigateur avec persistance LocalStorage. Aucune donnée réelle ni serveur externe.',
                    'Authentication, MFA, multi-tenant isolation, and AI extraction are simulated locally in the browser with LocalStorage persistence. No real backend or external APIs.'
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Building2 className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  {tr(locale, '3 organisations synthétiques isolées', '3 Isolated Synthetic Organizations')}
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                  {organizations.map((o) => o.name).join(' · ')}
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="mt-10 text-xs text-slate-400">
          DOSSIA · {tr(locale, 'Prototype SaaS Entreprise Europe (EUR · Europe/Paris)', 'European Enterprise SaaS Prototype (EUR · Europe/Paris)')}
        </p>
      </div>

      {/* Right Interactive Auth Form & Quick Role Switcher */}
      <div className="flex-1 p-6 lg:p-12 flex flex-col justify-center max-w-2xl mx-auto w-full">
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 lg:p-8">
          <div className="flex items-center gap-2 border-b border-[#E2E8F0] pb-4 mb-6 overflow-x-auto">
            {(
              [
                ['login', tr(locale, 'Connexion', 'Sign In')],
                ['register', tr(locale, 'Créer un cabinet', 'Register Firm')],
                ['invite', tr(locale, 'Invitation', 'Invitation')],
                ['recovery', tr(locale, 'Mot de passe', 'Recovery')],
              ] as [AuthMode, string][]
            ).map(([k, label]) => (
              <button
                key={k}
                type="button"
                onClick={() => setMode(k)}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
                  mode === k || (mode === 'mfa' && k === 'login')
                    ? 'bg-[#14263D] text-white'
                    : 'text-[#64748B] hover:text-[#172033] hover:bg-[#F6F8FB]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <h2 className="text-lg font-bold text-[#172033]">
                  {tr(locale, 'Connexion sécurisée (simulée)', 'Secure Sign-In (Simulated)')}
                </h2>
                <p className="text-xs text-[#64748B] mt-1">
                  {tr(
                    locale,
                    'Utilisez un compte démo ci-dessous ou saisissez un e-mail de démonstration.',
                    'Use any quick demo profile below or enter a demo email.'
                  )}
                </p>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1">
                  {tr(locale, 'Adresse e-mail professionnelle', 'Work email')}
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1">
                  {tr(locale, 'Mot de passe (simulé)', 'Password (simulated)')}
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-[#64748B] absolute left-3 top-2.5" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 text-sm border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-lg transition-colors"
              >
                {tr(locale, 'Continuer vers la vérification MFA', 'Continue to MFA verification')}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          )}

          {mode === 'mfa' && (
            <form onSubmit={handleMfaVerify} className="space-y-4">
              <div className="flex items-center gap-2.5 text-[#0D9488]">
                <KeyRound className="w-5 h-5" />
                <h2 className="text-lg font-bold text-[#172033]">
                  {tr(locale, 'Authentification multifacteur (MFA simulée)', 'Multi-Factor Authentication (Simulated)')}
                </h2>
              </div>
              <p className="text-xs text-[#64748B]">
                {tr(
                  locale,
                  'Un code à usage unique à 6 chiffres est pré-rempli pour cette démonstration front-end.',
                  'A 6-digit one-time code is pre-filled for this front-end demonstration.'
                )}
              </p>
              <div>
                <label className="block text-xs font-semibold text-[#172033] mb-1">
                  {tr(locale, 'Code TOTP (6 chiffres)', 'TOTP Code (6 digits)')}
                </label>
                <input
                  type="text"
                  maxLength={6}
                  value={mfaCode}
                  onChange={(e) => setMfaCode(e.target.value)}
                  className="w-full px-4 py-2.5 font-mono text-lg tracking-widest text-center border border-[#E2E8F0] rounded-lg focus:outline-none focus:ring-2 focus:ring-[#2563EB]/30 focus:border-[#2563EB]"
                />
              </div>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => setMode('login')}
                  className="px-4 py-2.5 text-sm font-medium border border-[#E2E8F0] rounded-lg hover:bg-[#F6F8FB]"
                >
                  {tr(locale, 'Retour', 'Back')}
                </button>
                <button
                  type="submit"
                  className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-lg"
                >
                  {tr(locale, 'Vérifier et ouvrir la session', 'Verify and start session')}
                  <CheckCircle2 className="w-4 h-4" />
                </button>
              </div>
            </form>
          )}

          {mode === 'register' && (
            <form onSubmit={handleRegister} className="space-y-4">
              <h2 className="text-lg font-bold text-[#172033]">
                {tr(locale, 'Onboarding nouvelle organisation (simulé)', 'New Organization Onboarding (Simulated)')}
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold mb-1">{tr(locale, 'Nom complet', 'Full name')}</label>
                  <input
                    required
                    value={regName}
                    onChange={(e) => setRegName(e.target.value)}
                    placeholder="Jean-Baptiste Renaud"
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{tr(locale, 'E-mail pro', 'Work email')}</label>
                  <input
                    type="email"
                    required
                    value={regEmail}
                    onChange={(e) => setRegEmail(e.target.value)}
                    placeholder="jb.renaud@cabinet-demo.fr"
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{tr(locale, 'Nom du cabinet', 'Firm name')}</label>
                  <input
                    required
                    value={regOrg}
                    onChange={(e) => setRegOrg(e.target.value)}
                    placeholder="Cabinet Renaud & Associés Démo"
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1">{tr(locale, 'Ville', 'City')}</label>
                  <input
                    value={regCity}
                    onChange={(e) => setRegCity(e.target.value)}
                    className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">{tr(locale, 'Secteur principal', 'Primary sector')}</label>
                <select
                  value={regSector}
                  onChange={(e) => setRegSector(e.target.value)}
                  className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg bg-white"
                >
                  <option>Expertise comptable & Conseil fiscal</option>
                  <option>Cabinet d&apos;avocats d&apos;affaires</option>
                  <option>Conseil en financement & subventions (CIR/CII)</option>
                  <option>Audit & Commissariat aux comptes</option>
                </select>
              </div>
              {emailVerifiedStep && (
                <div className="p-3 bg-[#16A34A]/10 border border-[#16A34A]/30 rounded-lg text-xs text-[#16A34A] flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>
                    {tr(
                      locale,
                      'Vérification e-mail simulée confirmée. Cliquez à nouveau pour créer l’espace isolé du cabinet.',
                      'Simulated email verification confirmed. Click again to provision the isolated firm workspace.'
                    )}
                  </span>
                </div>
              )}
              <button
                type="submit"
                className="w-full px-4 py-2.5 bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold rounded-lg"
              >
                {emailVerifiedStep
                  ? tr(locale, 'Finaliser la création du cabinet', 'Complete Firm Provisioning')
                  : tr(locale, 'Envoyer la vérification e-mail (simulé)', 'Send Email Verification (Simulated)')}
              </button>
            </form>
          )}

          {mode === 'invite' && (
            <form onSubmit={handleAcceptInvite} className="space-y-4">
              <h2 className="text-lg font-bold text-[#172033]">
                {tr(locale, 'Rejoindre un cabinet via invitation', 'Join Firm via Invitation')}
              </h2>
              <div>
                <label className="block text-xs font-semibold mb-1">
                  {tr(locale, "Code d'invitation simulé", 'Simulated invitation token')}
                </label>
                <input
                  required
                  value={inviteCode}
                  onChange={(e) => setInviteCode(e.target.value)}
                  className="w-full px-3 py-2 font-mono text-sm border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <button
                type="submit"
                className="w-full px-4 py-2.5 bg-[#0D9488] hover:bg-[#0F766E] text-white text-sm font-semibold rounded-lg"
              >
                {tr(locale, 'Accepter l’invitation (Cabinet Horizon Démo)', 'Accept Invitation (Cabinet Horizon Démo)')}
              </button>
            </form>
          )}

          {mode === 'recovery' && (
            <div className="space-y-4">
              <h2 className="text-lg font-bold text-[#172033]">
                {tr(locale, 'Récupération de mot de passe (simulée)', 'Password Recovery (Simulated)')}
              </h2>
              <input
                type="email"
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                placeholder="c.moreau@horizon-demo.fr"
                className="w-full px-3 py-2 text-sm border border-[#E2E8F0] rounded-lg"
              />
              <button
                type="button"
                onClick={() => {
                  setRecoverySent(true);
                  addToast({
                    title: tr(locale, 'E-mail de réinitialisation simulé envoyé', 'Simulated reset email sent'),
                    tone: 'info',
                  });
                }}
                className="w-full px-4 py-2.5 bg-[#14263D] hover:bg-[#1E3A5F] text-white text-sm font-semibold rounded-lg"
              >
                {tr(locale, 'Envoyer le lien de réinitialisation', 'Send Reset Link')}
              </button>
              {recoverySent && (
                <p className="text-xs text-[#16A34A]">
                  {tr(
                    locale,
                    'Un lien de réinitialisation simulé a été généré dans le journal d’audit (aucun e-mail réel envoyé).',
                    'A simulated reset link has been logged (no real email dispatched).'
                  )}
                </p>
              )}
            </div>
          )}

          {/* 1-Click 5 Demo Roles Access */}
          <div className="mt-8 pt-6 border-t border-[#E2E8F0]">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#64748B] mb-3">
              <Users className="w-4 h-4 text-[#2563EB]" />
              <span>
                {tr(
                  locale,
                  'Accès rapide par rôle de démonstration (5 rôles)',
                  'Quick Access by Demo Role (5 Roles)'
                )}
              </span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {demoQuickProfiles.map((u) =>
                u ? (
                  <button
                    key={u.id}
                    type="button"
                    onClick={() => loginAsUser(u.id)}
                    className="flex items-start justify-between gap-2 p-3 text-left border border-[#E2E8F0] rounded-lg hover:border-[#2563EB] hover:bg-[#F6F8FB] transition-colors"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#172033] truncate">{u.name}</p>
                      <p className="text-[11px] font-medium text-[#2563EB] truncate">
                        {ROLE_LABELS[u.role][locale]}
                      </p>
                      <p className="text-[11px] text-[#64748B] truncate">{u.email}</p>
                    </div>
                    <UserCheck className="w-4 h-4 text-[#64748B] shrink-0 mt-0.5" />
                  </button>
                ) : null
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
