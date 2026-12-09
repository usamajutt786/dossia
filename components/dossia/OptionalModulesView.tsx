'use client';

import React from 'react';
import { CheckCircle2, Layers, Plug, ShieldOff } from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import { formatDateTimeFR, tr } from '@/lib/dossia/i18n';
import { SimulationDisclosure } from './SharedUI';

export function OptionalModulesView() {
  const { locale, optionalModules, toggleOptionalModule, testOptionalModule } = useDossiaStore();

  const outOfScopeItems = [
    {
      fr: 'Applications mobiles natives (iOS / Android)',
      en: 'Native mobile apps (iOS / Android)',
      reasonFr: 'Interface web responsive privilégiée en MVP ; mobile natif envisagé en phase ultérieure.',
      reasonEn: 'Responsive web prioritized for MVP; native mobile deferred to later roadmap.',
    },
    {
      fr: 'Entraînement de modèles de fondation propriétaires',
      en: 'Proprietary foundation model training',
      reasonFr: 'Stratégie pragmatique basée sur OCR/IA existants + règles déterministes auditables.',
      reasonEn: 'Pragmatic approach leveraging proven OCR/AI + auditable deterministic rules.',
    },
    {
      fr: 'Remplacement complet d’ERP / logiciel de tenue comptable',
      en: 'Full ERP / accounting ledger replacement',
      reasonFr: 'DOSSIA s’intègre en amont des logiciels comptables (Pennylane, Cegid, Sage, ACD).',
      reasonEn: 'DOSSIA complements existing accounting suites rather than replacing full ERPs.',
    },
    {
      fr: 'Expansion fiscale internationale hors UE',
      en: 'Non-EU international tax expansion',
      reasonFr: 'Focus initial sur les règles fiscales, TVA et conformité françaises et européennes.',
      reasonEn: 'Initial focus on French and European VAT, tax, and compliance frameworks.',
    },
    {
      fr: 'Chatbot conversationnel généraliste',
      en: 'General-purpose conversational chatbot',
      reasonFr: 'Remplacé par des workflows structurés, extractions vérifiables et contrôles déterministes.',
      reasonEn: 'Replaced by structured workflows, traceable extractions, and deterministic validation.',
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-[#172033]">
          {tr(locale, 'Modules Avancés Optionnels (Hors Socle MVP)', 'Optional Advanced Modules (Beyond Core MVP)')}
        </h1>
        <p className="text-sm text-[#64748B]">
          {tr(
            locale,
            'Extensions modulaires démontrées séparément du socle MVP avec écrans de configuration et tests de connexion simulés.',
            'Modular add-on capabilities demonstrated separately from the core MVP with simulated configuration and connection tests.'
          )}
        </p>
      </div>

      <SimulationDisclosure
        locale={locale}
        textFr="Tous les connecteurs, webhooks et automatisations ci-dessous sont simulés localement. Aucune intégration externe réelle ni appel API sortant n’est effectué."
        textEn="All connectors, webhooks, and automations below are locally simulated. No real external integrations or outbound API calls are executed."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {optionalModules.map((mod) => (
          <div
            key={mod.id}
            className="bg-white border border-[#E2E8F0] rounded-xl p-5 flex flex-col justify-between gap-4 text-xs"
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-[#2563EB] shrink-0" />
                  <h2 className="text-sm font-bold text-[#172033]">
                    {locale === 'fr' ? mod.nameFr : mod.nameEn}
                  </h2>
                </div>
                <label className="inline-flex items-center gap-1.5 font-semibold cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={mod.enabled}
                    onChange={() => toggleOptionalModule(mod.id)}
                  />
                  <span className={mod.enabled ? 'text-[#16A34A]' : 'text-[#64748B]'}>
                    {mod.enabled ? tr(locale, 'Activé', 'Enabled') : tr(locale, 'Inactif', 'Disabled')}
                  </span>
                </label>
              </div>
              <p className="text-[#64748B] leading-relaxed">
                {locale === 'fr' ? mod.descriptionFr : mod.descriptionEn}
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-2">
                <div>
                  <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                    Endpoint / Canal (simulé)
                  </label>
                  <input
                    value={mod.endpointUrl}
                    onChange={(e) =>
                      toggleOptionalModule(mod.id, {
                        enabled: mod.enabled,
                        endpointUrl: e.target.value,
                      })
                    }
                    className="w-full px-2.5 py-1.5 font-mono text-[11px] border border-[#E2E8F0] rounded-lg bg-[#F8FAFC]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold text-[#64748B] mb-1">
                    Paramètres
                  </label>
                  <input
                    value={mod.configNotes}
                    onChange={(e) =>
                      toggleOptionalModule(mod.id, {
                        enabled: mod.enabled,
                        configNotes: e.target.value,
                      })
                    }
                    className="w-full px-2.5 py-1.5 text-[11px] border border-[#E2E8F0] rounded-lg"
                  />
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between gap-2">
              <div className="text-[11px]">
                {mod.lastTestedAt ? (
                  <span className="inline-flex items-center gap-1 text-[#16A34A] font-semibold">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Test OK · {formatDateTimeFR(mod.lastTestedAt)}
                  </span>
                ) : (
                  <span className="text-[#64748B]">
                    {tr(locale, 'Non testé dans cette session', 'Not tested this session')}
                  </span>
                )}
              </div>
              <button
                type="button"
                onClick={() => testOptionalModule(mod.id)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 font-semibold text-[#14263D] border border-[#E2E8F0] hover:border-[#2563EB] rounded-lg"
              >
                <Plug className="w-3.5 h-3.5 text-[#2563EB]" />
                {tr(locale, 'Tester connexion (simulé)', 'Test Connection (Sim)')}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Explicit Out-of-Scope Core MVP Boundaries */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
        <h2 className="text-sm font-bold text-[#172033] flex items-center gap-2">
          <ShieldOff className="w-4 h-4 text-[#64748B]" />
          {tr(locale, 'Éléments explicitement hors périmètre du MVP initial', 'Explicitly Out of Core MVP Scope')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 text-xs">
          {outOfScopeItems.map((item) => (
            <div key={item.fr} className="p-3.5 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg">
              <p className="font-bold text-[#172033]">{locale === 'fr' ? item.fr : item.en}</p>
              <p className="text-[#64748B] mt-1 leading-relaxed">
                {locale === 'fr' ? item.reasonFr : item.reasonEn}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
