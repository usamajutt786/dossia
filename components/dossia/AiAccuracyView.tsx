'use client';

import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Cpu,
  Lock,
  ShieldCheck,
  Sliders,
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
import { tr } from '@/lib/dossia/i18n';

interface EvalInvoiceRow {
  id: string;
  docFormat: 'Native PDF' | 'Scanned PDF';
  supplier: string;
  exactMatch: boolean;
  anomalyPresent: boolean;
  anomalyDetected: boolean;
  abstained: boolean;
  confidence: number;
}

// Deterministic 60-invoice illustrative acceptance dataset (clearly synthetic, NOT measured AI performance)
const ILLUSTRATIVE_DATASET: EvalInvoiceRow[] = Array.from({ length: 60 }, (_, i) => {
  const isScan = i % 3 === 0;
  const anomalyPresent = i % 4 === 0;
  const falseNegative = i === 16; // 1 FN out of 15
  const falsePositive = i === 29; // 1 FP out of 45
  const abstained = i === 9 || i === 33 || i === 51;
  const exactMatch = !abstained && i !== 21;
  return {
    id: `EVAL-FR-${String(i + 1).padStart(3, '0')}`,
    docFormat: isScan ? 'Scanned PDF' : 'Native PDF',
    supplier: `Fournisseur Test ${String.fromCharCode(65 + (i % 12))}`,
    exactMatch,
    anomalyPresent,
    anomalyDetected: (anomalyPresent && !falseNegative) || falsePositive,
    abstained,
    confidence: abstained ? 71 : isScan ? 91 + (i % 7) : 96 + (i % 4),
  };
});

export function AiAccuracyView() {
  const { locale } = useDossiaStore();

  // Editable Evaluation Calculator State (illustrative defaults)
  const [totalFields, setTotalFields] = useState(600);
  const [exactMatches, setExactMatches] = useState(578);
  const [abstentions, setAbstentions] = useState(14);
  const [tp, setTp] = useState(46);
  const [fp, setFp] = useState(3);
  const [fn, setFn] = useState(4);

  const [formatFilter, setFormatFilter] = useState<'all' | 'Native PDF' | 'Scanned PDF'>('all');
  const [modelStrategy, setModelStrategy] = useState<'hybrid' | 'api' | 'opensource'>('hybrid');

  const exactMatchRate = totalFields > 0 ? (exactMatches / totalFields) * 100 : 0;
  const precision = tp + fp > 0 ? (tp / (tp + fp)) * 100 : 0;
  const recall = tp + fn > 0 ? (tp / (tp + fn)) * 100 : 0;
  const abstentionRate = totalFields > 0 ? (abstentions / totalFields) * 100 : 0;

  const filteredDataset = useMemo(
    () =>
      ILLUSTRATIVE_DATASET.filter(
        (row) => formatFilter === 'all' || row.docFormat === formatFilter
      ),
    [formatFilter]
  );

  const nativeVsScanChart = [
    {
      format: 'Native PDF (40)',
      exactMatch: 97.5,
      precision: 95.0,
      recall: 95.0,
    },
    {
      format: 'Scanned PDF (20)',
      exactMatch: 90.0,
      precision: 90.0,
      recall: 88.0,
    },
  ];

  return (
    <div className="space-y-5">
      <div>
        <h1 className="text-2xl font-bold text-[#172033]">
          {tr(locale, 'Centre Précision IA, Évaluation & Amélioration Continue', 'AI Accuracy & Continuous Improvement Center')}
        </h1>
        <p className="text-sm text-[#64748B]">
          {tr(
            locale,
            'Stratégie d’extraction documentaire française, seuils d’acceptation proposés, calculateur d’évaluation éditable et gouvernance de rétroaction humaine.',
            'French document extraction strategy, proposed acceptance targets, editable evaluation calculator, and human-feedback governance.'
          )}
        </p>
      </div>

      {/* Mandatory Synthetic Metrics Disclosure */}
      <div className="flex items-start gap-3 p-4 bg-white border border-[#D97706]/40 rounded-xl text-xs text-[#172033]">
        <AlertTriangle className="w-4 h-4 text-[#D97706] shrink-0 mt-0.5" />
        <p>
          <strong>{tr(locale, 'Données d’évaluation illustratives uniquement : ', 'Illustrative Evaluation Data Only: ')}</strong>
          {tr(
            locale,
            'Les chiffres et le jeu de 60 factures ci-dessous illustrent la méthodologie d’évaluation proposée avant mise en production. Ils ne constituent PAS des performances IA réellement mesurées sur des documents clients.',
            'Metrics and the 60-invoice dataset below illustrate the proposed acceptance testing methodology. They do NOT represent genuinely measured AI performance.'
          )}
        </p>
      </div>

      {/* Proposed Acceptance Targets & Editable Calculator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-4 text-xs">
          <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
            <Sliders className="w-4 h-4 text-[#2563EB]" />
            {tr(locale, 'Calculateur d’évaluation éditable (illustratif)', 'Editable Evaluation Calculator (Illustrative)')}
          </h2>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-semibold text-[#64748B] mb-1">Champs évalués</label>
              <input type="number" min={1} value={totalFields} onChange={(e) => setTotalFields(Number(e.target.value))} className="w-full px-2.5 py-1.5 font-mono border border-[#E2E8F0] rounded" />
            </div>
            <div>
              <label className="block font-semibold text-[#64748B] mb-1">Correspondances exactes</label>
              <input type="number" min={0} max={totalFields} value={exactMatches} onChange={(e) => setExactMatches(Number(e.target.value))} className="w-full px-2.5 py-1.5 font-mono border border-[#E2E8F0] rounded" />
            </div>
            <div>
              <label className="block font-semibold text-[#64748B] mb-1">Vrais Positifs (TP anom.)</label>
              <input type="number" min={0} value={tp} onChange={(e) => setTp(Number(e.target.value))} className="w-full px-2.5 py-1.5 font-mono border border-[#E2E8F0] rounded" />
            </div>
            <div>
              <label className="block font-semibold text-[#64748B] mb-1">Faux Positifs (FP)</label>
              <input type="number" min={0} value={fp} onChange={(e) => setFp(Number(e.target.value))} className="w-full px-2.5 py-1.5 font-mono border border-[#E2E8F0] rounded" />
            </div>
            <div>
              <label className="block font-semibold text-[#64748B] mb-1">Faux Négatifs (FN)</label>
              <input type="number" min={0} value={fn} onChange={(e) => setFn(Number(e.target.value))} className="w-full px-2.5 py-1.5 font-mono border border-[#E2E8F0] rounded" />
            </div>
            <div>
              <label className="block font-semibold text-[#64748B] mb-1">Abstentions (revue humaine)</label>
              <input type="number" min={0} value={abstentions} onChange={(e) => setAbstentions(Number(e.target.value))} className="w-full px-2.5 py-1.5 font-mono border border-[#E2E8F0] rounded" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-[#E2E8F0]">
            <div className="p-3 bg-[#F6F8FB] rounded-lg">
              <p className="text-[#64748B]">Exact-Match (Cible ≥ 95%)</p>
              <p className={`text-lg font-bold font-mono ${exactMatchRate >= 95 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                {exactMatchRate.toFixed(1)}%
              </p>
            </div>
            <div className="p-3 bg-[#F6F8FB] rounded-lg">
              <p className="text-[#64748B]">Précision anom. (Cible ≥ 90%)</p>
              <p className={`text-lg font-bold font-mono ${precision >= 90 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                {precision.toFixed(1)}%
              </p>
            </div>
            <div className="p-3 bg-[#F6F8FB] rounded-lg">
              <p className="text-[#64748B]">Rappel anom. (Cible ≥ 90%)</p>
              <p className={`text-lg font-bold font-mono ${recall >= 90 ? 'text-[#16A34A]' : 'text-[#DC2626]'}`}>
                {recall.toFixed(1)}%
              </p>
            </div>
            <div className="p-3 bg-[#F6F8FB] rounded-lg">
              <p className="text-[#64748B]">Taux d’abstention</p>
              <p className="text-lg font-bold font-mono text-[#14263D]">{abstentionRate.toFixed(1)}%</p>
            </div>
          </div>
        </div>

        {/* Native PDF vs Scanned + Model Strategy */}
        <div className="lg:col-span-7 space-y-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5">
            <h2 className="text-sm font-bold text-[#172033] mb-3">
              {tr(locale, 'Évaluation séparée : PDF natifs vs Documents scannés (Illustratif %)', 'Separate Evaluation: Native PDF vs Scanned Documents (Illustrative %)')}
            </h2>
            <div className="h-[190px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={nativeVsScanChart}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis dataKey="format" tick={{ fontSize: 11, fill: '#172033' }} />
                  <YAxis domain={[70, 100]} tick={{ fontSize: 11, fill: '#64748B' }} />
                  <Tooltip contentStyle={{ borderRadius: 8, border: '1px solid #E2E8F0', fontSize: 12 }} />
                  <Bar dataKey="exactMatch" name="Exact-Match %" fill="#2563EB" radius={[4, 4, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="precision" name="Précision %" fill="#0D9488" radius={[4, 4, 0, 0]} maxBarSize={32} />
                  <Bar dataKey="recall" name="Rappel %" fill="#14263D" radius={[4, 4, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
                <Cpu className="w-4 h-4 text-[#2563EB]" />
                {tr(locale, 'Stratégie OCR / IA : API existantes vs Modèles Open-Source', 'OCR / AI Strategy: Existing APIs vs Open-Source Models')}
              </h2>
              <div className="flex items-center gap-1 p-1 bg-[#F6F8FB] rounded-lg">
                {(
                  [
                    ['hybrid', 'Hybride (Recommandé)'],
                    ['api', 'APIs managées UE'],
                    ['opensource', 'Open-Source auto-hébergé'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setModelStrategy(k)}
                    className={`px-2.5 py-1 font-semibold rounded ${
                      modelStrategy === k ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <p className="text-[#64748B] leading-relaxed">
              {modelStrategy === 'hybrid'
                ? 'Pipeline proposé : extraction texte natif PDF (pdfplumber) + OCR spécialisé factures françaises + validation stricte par schéma JSON/Pydantic + règles déterministes hors LLM pour zéro hallucination arithmétique.'
                : modelStrategy === 'api'
                ? 'APIs hébergées en UE avec clause Zero Data Retention : démarrage rapide, coûts variables à la page, aucune infrastructure GPU à opérer.'
                : 'Modèles Open-Source (DocTR / PaddleOCR / VLM quantifié sur GPU UE dédié) : souveraineté maximale, coût fixe GPU plus élevé au démarrage, pertinent au-delà de 100 000 pages/mois.'}
            </p>
          </div>
        </div>
      </div>

      {/* Controlled Human Feedback Governance (NEVER automatic training) */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3 text-xs">
        <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
          <Lock className="w-4 h-4 text-[#0D9488]" />
          {tr(
            locale,
            'Gouvernance des corrections humaines (Jamais d’entraînement automatique)',
            'Human Correction Feedback Governance (Never Automatic Training)'
          )}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          {[
            { step: '1. Correction auditée', desc: 'Le collaborateur corrige le champ avec motif. La pièce originale et la valeur brute restent séparées.' },
            { step: '2. Revue & Anonymisation', desc: 'Toute inclusion dans un jeu de test passe par masquage PII (noms, IBAN, SIREN) et revue qualité.' },
            { step: '3. Autorisation explicite', desc: 'Aucune donnée client n’alimente un entraînement ou RAG sans consentement contractuel explicite.' },
            { step: '4. Jeux versionnés & unseen', desc: 'Validation sur un jeu d’acceptation aveugle (50–100 factures non vues) avant déploiement.' },
          ].map((s) => (
            <div key={s.step} className="p-3 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg">
              <p className="font-bold text-[#14263D]">{s.step}</p>
              <p className="text-[#64748B] mt-1 leading-relaxed">{s.desc}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 60-Invoice Illustrative Acceptance Dataset Explorer */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[#E2E8F0] flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold text-[#172033]">
              {tr(locale, 'Jeu de données d’acceptation illustratif (60 factures fictives)', 'Illustrative Acceptance Dataset (60 Synthetic Invoices)')}
            </h2>
            <p className="text-xs text-[#64748B]">
              {tr(locale, 'Séparation PDF natifs (40) et PDF scannés (20) · Traçabilité complète.', 'Separated Native PDFs (40) & Scanned PDFs (20) · Complete traceability.')}
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#F6F8FB] rounded-lg text-xs">
            {(['all', 'Native PDF', 'Scanned PDF'] as const).map((fmt) => (
              <button
                key={fmt}
                type="button"
                onClick={() => setFormatFilter(fmt)}
                className={`px-2.5 py-1 font-semibold rounded ${
                  formatFilter === fmt ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B]'
                }`}
              >
                {fmt === 'all' ? 'Tous (60)' : fmt}
              </button>
            ))}
          </div>
        </div>

        <div className="max-h-[300px] overflow-y-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead className="sticky top-0 bg-[#F8FAFC] border-b border-[#E2E8F0] text-[#64748B]">
              <tr>
                <th className="py-2.5 px-4 font-semibold">ID</th>
                <th className="py-2.5 px-3 font-semibold">Format</th>
                <th className="py-2.5 px-3 font-semibold">Fournisseur</th>
                <th className="py-2.5 px-3 font-semibold">Exact-Match</th>
                <th className="py-2.5 px-3 font-semibold">Anomalie</th>
                <th className="py-2.5 px-4 font-semibold text-right">Confiance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredDataset.map((r) => (
                <tr key={r.id} className="hover:bg-[#F6F8FB]">
                  <td className="py-2 px-4 font-mono font-semibold text-[#14263D]">{r.id}</td>
                  <td className="py-2 px-3 text-[#64748B]">{r.docFormat}</td>
                  <td className="py-2 px-3">{r.supplier}</td>
                  <td className="py-2 px-3">
                    {r.abstained ? (
                      <span className="text-[#D97706] font-semibold">Abstention (revue)</span>
                    ) : r.exactMatch ? (
                      <span className="text-[#16A34A] font-semibold inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Exact
                      </span>
                    ) : (
                      <span className="text-[#DC2626] font-semibold">Écart champ</span>
                    )}
                  </td>
                  <td className="py-2 px-3 text-[#64748B]">
                    {r.anomalyPresent && r.anomalyDetected
                      ? 'TP (Détectée)'
                      : !r.anomalyPresent && !r.anomalyDetected
                      ? 'TN (Conforme)'
                      : r.anomalyPresent && !r.anomalyDetected
                      ? 'FN (Manquée)'
                      : 'FP (Fausse alerte)'}
                  </td>
                  <td className="py-2 px-4 text-right font-mono tabular-nums font-semibold">
                    {r.confidence}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Acceptance Criteria Summary */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-4 flex flex-wrap items-center gap-4 text-xs text-[#172033]">
        <ShieldCheck className="w-5 h-5 text-[#16A34A] shrink-0" />
        <span><strong>Critères d’acceptation cibles :</strong> Exact-match ≥ 95% · Précision anomalies ≥ 90% · Rappel anomalies ≥ 90% · Traçabilité source 100% · Corrections auditées · Revue humaine sur faible confiance.</span>
      </div>
    </div>
  );
}
