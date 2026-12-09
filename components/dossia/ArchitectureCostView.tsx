'use client';

import React, { useState } from 'react';
import {
  ArrowRight,
  Calculator,
  Database,
  Layers,
  Server,
  Shield,
} from 'lucide-react';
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
import { formatCurrency, tr } from '@/lib/dossia/i18n';
import { SimulationDisclosure } from './SharedUI';

const ARCH_NODES = [
  { id: 'frontend', label: 'React / Next.js', sub: 'Interface SaaS & Portail client', detail: 'Application SPA/SSR responsive servie via CDN UE. Validation client légère, aucune clé secrète exposée.' },
  { id: 'auth', label: 'Authentification', sub: 'OIDC, MFA TOTP & RBAC', detail: 'Fournisseur d’identité dédié avec jetons JWT courte durée, MFA obligatoire pour collaborateurs et isolation tenant.' },
  { id: 'api', label: 'API FastAPI', sub: 'Orchestration & Autorisations', detail: 'Passerelle métier Python typée (Pydantic), validation des schémas, contrôle RBAC strict et journalisation.' },
  { id: 'db', label: 'PostgreSQL (UE)', sub: 'RLS Multi-Tenant & Audit', detail: 'Base relationnelle avec Row-Level Security par org_id, relations clients/dossiers/pièces/anomalies et réplication synchrone.' },
  { id: 'storage', label: 'Stockage UE', sub: 'S3 chiffré AES-256 KMS', detail: 'Stockage objet souverain UE pour originaux immuables, antivirus/CDR en ingestion et URLs signées éphémères.' },
  { id: 'workers', label: 'Workers Async', sub: 'File Redis / Celery', detail: 'Traitement asynchrone des lots PDF, calcul SHA-256, relances planifiées et génération d’exports lourds.' },
  { id: 'ocr_ai', label: 'OCR / Extraction IA', sub: 'Zero-Retention & Schéma', detail: 'Extraction structurée multi-fournisseurs (API UE ou Open-Source) avec scores de confiance et abstention sur incertitude.' },
  { id: 'rules', label: 'Règles Déterministes', sub: 'Moteur TVA & Rapprochements', detail: 'Calculs arithmétiques, TVA, rapprochements paiements, dates d’expiration et identités exécutés hors LLM (100% reproductible).' },
  { id: 'review', label: 'Revue Humaine', sub: 'Corrections & Approbation', detail: 'Workflow bloquant tant que les pièces obligatoires, anomalies critiques et visas réviseurs ne sont pas validés.' },
  { id: 'audit', label: 'Audit & Reporting', sub: 'WORM, Exports PDF/CSV/JSON', detail: 'Conservation des traces horodatées, rapports de mission et archivage légal 10 ans.' },
];

export function ArchitectureCostView() {
  const { locale } = useDossiaStore();
  const [selectedNodeId, setSelectedNodeId] = useState('rules');

  // Editable Cost Calculator State (Default: 10 firms, 2,000 pages/month)
  const [firms, setFirms] = useState(10);
  const [pagesPerMonth, setPagesPerMonth] = useState(2000);
  const [ocrCostPerPage, setOcrCostPerPage] = useState(0.035);
  const [hostingMonthly, setHostingMonthly] = useState(180);
  const [dbMonthly, setDbMonthly] = useState(140);
  const [storageMonthly, setStorageMonthly] = useState(45);
  const [emailMonthly, setEmailMonthly] = useState(35);
  const [backupMonthly, setBackupMonthly] = useState(55);
  const [monitoringMonthly, setMonitoringMonthly] = useState(65);
  const [maintenanceMonthly, setMaintenanceMonthly] = useState(450);
  const [overagePages, setOveragePages] = useState(0);
  const [overageCostPerPage, setOverageCostPerPage] = useState(0.05);

  const applyPreset = (preset: '10_firms' | '50_firms') => {
    if (preset === '10_firms') {
      setFirms(10);
      setPagesPerMonth(2000);
      setOcrCostPerPage(0.035);
      setHostingMonthly(180);
      setDbMonthly(140);
      setStorageMonthly(45);
      setEmailMonthly(35);
      setBackupMonthly(55);
      setMonitoringMonthly(65);
      setMaintenanceMonthly(450);
      setOveragePages(0);
    } else {
      setFirms(50);
      setPagesPerMonth(10000);
      setOcrCostPerPage(0.028);
      setHostingMonthly(420);
      setDbMonthly(340);
      setStorageMonthly(140);
      setEmailMonthly(90);
      setBackupMonthly(130);
      setMonitoringMonthly(150);
      setMaintenanceMonthly(1100);
      setOveragePages(500);
    }
  };

  const ocrMonthly = pagesPerMonth * ocrCostPerPage;
  const overageMonthly = overagePages * overageCostPerPage;
  const infraMonthly =
    hostingMonthly + dbMonthly + storageMonthly + emailMonthly + backupMonthly + monitoringMonthly;
  const totalMonthly = ocrMonthly + overageMonthly + infraMonthly + maintenanceMonthly;
  const totalAnnual = totalMonthly * 12;
  const costPerFirm = firms > 0 ? totalMonthly / firms : 0;
  const totalPages = pagesPerMonth + overagePages;
  const costPerPage = totalPages > 0 ? totalMonthly / totalPages : 0;

  const costBreakdownData = [
    { name: 'OCR / IA', value: Math.round(ocrMonthly + overageMonthly) },
    { name: 'Hosting & DB', value: hostingMonthly + dbMonthly },
    { name: 'Stockage & Backup', value: storageMonthly + backupMonthly },
    { name: 'E-mail & Monit.', value: emailMonthly + monitoringMonthly },
    { name: 'Maintenance', value: maintenanceMonthly },
  ];

  const selectedNode = ARCH_NODES.find((n) => n.id === selectedNodeId) || ARCH_NODES[0];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172033]">
          {tr(locale, 'Architecture Technique Proposée & Calculateur de Coûts', 'Proposed Technical Architecture & Cost Calculator')}
        </h1>
        <p className="text-sm text-[#64748B]">
          {tr(
            locale,
            'Illustration conceptuelle du système de production cible (non implémenté dans ce prototype front-end) et simulateur de coûts éditable.',
            'Conceptual illustration of the proposed future production backend (not implemented in this front-end prototype) and editable infrastructure cost model.'
          )}
        </p>
      </div>

      <SimulationDisclosure
        locale={locale}
        textFr="Illustration architecturale uniquement : aucun backend FastAPI, PostgreSQL ni service cloud n’est exécuté dans ce prototype. Toutes les hypothèses de tarification sont éditables et strictement illustratives."
        textEn="Architectural illustration only: no FastAPI backend, PostgreSQL database, or cloud service runs in this prototype. All pricing assumptions are editable and strictly illustrative."
      />

      {/* Interactive Pipeline Architecture Diagram */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
            <Server className="w-4 h-4 text-[#2563EB]" />
            {tr(locale, 'Chaîne technique cible (cliquez sur un composant pour les détails)', 'Proposed Production Pipeline (click any node to inspect)')}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {ARCH_NODES.map((node, idx) => (
            <React.Fragment key={node.id}>
              <button
                type="button"
                onClick={() => setSelectedNodeId(node.id)}
                className={`px-3.5 py-2.5 rounded-lg border text-left transition-colors ${
                  selectedNodeId === node.id
                    ? 'bg-[#14263D] text-white border-[#14263D]'
                    : 'bg-[#F6F8FB] text-[#172033] border-[#E2E8F0] hover:border-[#2563EB]'
                }`}
              >
                <p className="text-xs font-bold whitespace-nowrap">{node.label}</p>
                <p
                  className={`text-[10px] whitespace-nowrap ${
                    selectedNodeId === node.id ? 'text-slate-300' : 'text-[#64748B]'
                  }`}
                >
                  {node.sub}
                </p>
              </button>
              {idx < ARCH_NODES.length - 1 && (
                <ArrowRight className="w-3.5 h-3.5 text-[#94A3B8] shrink-0" />
              )}
            </React.Fragment>
          ))}
        </div>

        <div className="p-4 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg text-xs">
          <p className="font-bold text-[#14263D] text-sm">
            {selectedNode.label} — {selectedNode.sub}
          </p>
          <p className="text-[#172033] mt-1 leading-relaxed">{selectedNode.detail}</p>
        </div>

        {/* Conceptual Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-2">
          <div className="p-4 border border-[#E2E8F0] rounded-lg space-y-1.5">
            <p className="font-bold text-[#172033] flex items-center gap-1.5">
              <Database className="w-4 h-4 text-[#2563EB]" />
              Modèle relationnel & Isolation
            </p>
            <p className="text-[#64748B] leading-relaxed">
              Organizations 1→N Users / Clients / Cases 1→N Documents / Findings / AuditEvents.
              Isolation garantie par clé étrangère <code className="font-mono">org_id</code> et politiques PostgreSQL RLS.
            </p>
          </div>
          <div className="p-4 border border-[#E2E8F0] rounded-lg space-y-1.5">
            <p className="font-bold text-[#172033] flex items-center gap-1.5">
              <Layers className="w-4 h-4 text-[#0D9488]" />
              Traitement modulaire multi-secteurs
            </p>
            <p className="text-[#64748B] leading-relaxed">
              Parseurs et schémas extensibles par type de document (TVA, fiscal, subvention, juridique) découplés du moteur de règles déterministes.
            </p>
          </div>
          <div className="p-4 border border-[#E2E8F0] rounded-lg space-y-1.5">
            <p className="font-bold text-[#172033] flex items-center gap-1.5">
              <Shield className="w-4 h-4 text-[#14263D]" />
              Rétention, Monitoring & PRA
            </p>
            <p className="text-[#64748B] leading-relaxed">
              Sauvegardes PITR chiffrées en région UE secondaire, RPO cible 15 min, RTO &lt; 2 h, alertes OpenTelemetry et purge automatique selon rétention légale.
            </p>
          </div>
        </div>
      </div>

      {/* Editable Infrastructure Cost Calculator */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E8F0] pb-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#2563EB]" />
            <div>
              <h2 className="text-base font-bold text-[#172033]">
                {tr(locale, 'Calculateur de coûts d’infrastructure (Éditable & Illustratif)', 'Editable Infrastructure Cost Calculator (Illustrative)')}
              </h2>
              <p className="text-xs text-[#64748B]">
                {tr(locale, 'Comparez 10 cabinets (2 000 p./mois) et 50 cabinets (10 000 p./mois) ou ajustez chaque ligne.', 'Compare 10 firms (2,000 pages/mo) and 50 firms (10,000 pages/mo) or tune any parameter.')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => applyPreset('10_firms')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                firms === 10 && pagesPerMonth === 2000
                  ? 'bg-[#14263D] text-white border-[#14263D]'
                  : 'border-[#E2E8F0] hover:bg-[#F6F8FB]'
              }`}
            >
              10 cabinets · 2 000 p./mois
            </button>
            <button
              type="button"
              onClick={() => applyPreset('50_firms')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-lg border ${
                firms === 50 && pagesPerMonth === 10000
                  ? 'bg-[#14263D] text-white border-[#14263D]'
                  : 'border-[#E2E8F0] hover:bg-[#F6F8FB]'
              }`}
            >
              50 cabinets · 10 000 p./mois
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Editable Inputs */}
          <div className="lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs">
            {[
              ['Cabinets', firms, setFirms, 1],
              ['Pages / mois', pagesPerMonth, setPagesPerMonth, 100],
              ['OCR/IA (€/page)', ocrCostPerPage, setOcrCostPerPage, 0.005],
              ['Hébergement (€/m)', hostingMonthly, setHostingMonthly, 10],
              ['PostgreSQL (€/m)', dbMonthly, setDbMonthly, 10],
              ['Stockage UE (€/m)', storageMonthly, setStorageMonthly, 5],
              ['E-mails (€/m)', emailMonthly, setEmailMonthly, 5],
              ['Sauvegardes (€/m)', backupMonthly, setBackupMonthly, 5],
              ['Monitoring (€/m)', monitoringMonthly, setMonitoringMonthly, 5],
              ['Maintenance (€/m)', maintenanceMonthly, setMaintenanceMonthly, 50],
              ['Dépassement (pages)', overagePages, setOveragePages, 50],
              ['Tarif dépassement (€)', overageCostPerPage, setOverageCostPerPage, 0.01],
            ].map(([label, val, setter, step]) => (
              <div key={String(label)}>
                <label className="block font-semibold text-[#64748B] mb-1">{String(label)}</label>
                <input
                  type="number"
                  min={0}
                  step={Number(step)}
                  value={Number(val)}
                  onChange={(e) => (setter as (n: number) => void)(Number(e.target.value))}
                  className="w-full px-2.5 py-1.5 font-mono border border-[#E2E8F0] rounded-lg"
                />
              </div>
            ))}
          </div>

          {/* Outputs & Chart */}
          <div className="lg:col-span-6 space-y-4">
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 bg-[#14263D] text-white rounded-xl">
                <p className="text-slate-300">{tr(locale, 'Coût mensuel estimé', 'Estimated Monthly Cost')}</p>
                <p className="text-xl font-bold font-mono tabular-nums mt-1">
                  {formatCurrency(totalMonthly, locale)}
                </p>
              </div>
              <div className="p-3.5 bg-[#F6F8FB] border border-[#E2E8F0] rounded-xl">
                <p className="text-[#64748B]">{tr(locale, 'Coût annuel estimé', 'Estimated Annual Cost')}</p>
                <p className="text-xl font-bold font-mono tabular-nums text-[#172033] mt-1">
                  {formatCurrency(totalAnnual, locale)}
                </p>
              </div>
              <div className="p-3.5 bg-[#F6F8FB] border border-[#E2E8F0] rounded-xl">
                <p className="text-[#64748B]">{tr(locale, 'Coût par cabinet / mois', 'Cost per Firm / Month')}</p>
                <p className="text-lg font-bold font-mono tabular-nums text-[#2563EB] mt-0.5">
                  {formatCurrency(costPerFirm, locale)}
                </p>
              </div>
              <div className="p-3.5 bg-[#F6F8FB] border border-[#E2E8F0] rounded-xl">
                <p className="text-[#64748B]">{tr(locale, 'Coût complet par page', 'All-in Cost per Page')}</p>
                <p className="text-lg font-bold font-mono tabular-nums text-[#0D9488] mt-0.5">
                  {costPerPage.toFixed(3)} €
                </p>
              </div>
            </div>

            <div className="h-[180px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={costBreakdownData} margin={{ top: 6, right: 10, left: -10, bottom: 6 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#64748B' }} />
                  <YAxis tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip
                    formatter={(v) => formatCurrency(Number(v), locale)}
                    contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }}
                  />
                  <Bar dataKey="value" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={36} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
