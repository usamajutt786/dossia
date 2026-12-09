import { CaseStatus, DocumentStatus, DocumentType, FindingStatus, Locale, Severity, UserRole } from './types';

export function formatCurrency(amount: number, locale: Locale = 'fr'): string {
  const safe = Number.isFinite(amount) ? amount : 0;
  if (locale === 'fr') {
    return new Intl.NumberFormat('fr-FR', {
      style: 'currency',
      currency: 'EUR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(safe);
  }
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency: 'EUR',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function formatNumber(value: number, locale: Locale = 'fr', decimals = 0): string {
  const safe = Number.isFinite(value) ? value : 0;
  return new Intl.NumberFormat(locale === 'fr' ? 'fr-FR' : 'en-GB', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(safe);
}

export function formatDateFR(isoDate: string): string {
  if (!isoDate) return '—';
  const clean = isoDate.slice(0, 10);
  const parts = clean.split('-');
  if (parts.length !== 3) return isoDate;
  return `${parts[2]}/${parts[1]}/${parts[0]}`;
}

export function formatDateTimeFR(isoDateTime: string): string {
  if (!isoDateTime) return '—';
  const datePart = formatDateFR(isoDateTime);
  const timeMatch = isoDateTime.match(/T(\d{2}:\d{2})/);
  return timeMatch ? `${datePart} ${timeMatch[1]} (Paris)` : datePart;
}

export const ROLE_LABELS: Record<UserRole, { fr: string; en: string }> = {
  firm_admin: { fr: 'Administrateur du cabinet', en: 'Firm Administrator' },
  reviewer: { fr: 'Responsable / Réviseur', en: 'Supervising Manager / Reviewer' },
  case_handler: { fr: 'Collaborateur / Gestionnaire', en: 'Case Handler' },
  external_client: { fr: 'Client externe', en: 'External Client' },
  platform_admin: { fr: 'Administrateur plateforme', en: 'Platform Administrator' },
};

export const CASE_STATUS_LABELS: Record<CaseStatus, { fr: string; en: string }> = {
  draft: { fr: 'Brouillon', en: 'Draft' },
  awaiting_evidence: { fr: 'En attente de pièces', en: 'Awaiting Evidence' },
  under_review: { fr: 'En révision', en: 'Under Review' },
  action_required: { fr: 'Action requise', en: 'Action Required' },
  approved: { fr: 'Approuvé', en: 'Approved' },
  closed: { fr: 'Clôturé', en: 'Closed' },
};

export const DOC_STATUS_LABELS: Record<DocumentStatus, { fr: string; en: string }> = {
  processing: { fr: 'En traitement', en: 'Processing' },
  validated: { fr: 'Validé', en: 'Validated' },
  rejected: { fr: 'Rejeté', en: 'Rejected' },
  duplicate: { fr: 'Doublon détecté', en: 'Duplicate' },
  unsupported: { fr: 'Format non supporté', en: 'Unsupported' },
  superseded: { fr: 'Remplacé', en: 'Superseded' },
  quarantined: { fr: 'Quarantaine (simulé)', en: 'Quarantined (Simulated)' },
};

export const DOC_TYPE_LABELS: Record<DocumentType, { fr: string; en: string }> = {
  supplier_invoice: { fr: 'Facture fournisseur', en: 'Supplier Invoice' },
  payment_proof: { fr: 'Justificatif de paiement', en: 'Proof of Payment' },
  eligibility_certificate: { fr: "Attestation d'éligibilité", en: 'Eligibility Certificate' },
  engagement_letter: { fr: 'Lettre de mission signée', en: 'Signed Engagement Letter' },
  tax_return: { fr: 'Déclaration fiscale (CA3/LIASSE)', en: 'Tax Return' },
  bank_statement: { fr: 'Relevé bancaire', en: 'Bank Statement' },
  legal_contract: { fr: 'Contrat / Acte juridique', en: 'Legal Contract' },
  identity_document: { fr: "Pièce d'identité / Kbis", en: 'Identity / Kbis' },
  subsidy_application: { fr: 'Dossier de subvention', en: 'Subsidy Application' },
  other: { fr: 'Autre pièce', en: 'Other Document' },
};

export const SEVERITY_LABELS: Record<Severity, { fr: string; en: string }> = {
  critical: { fr: 'Critique', en: 'Critical' },
  high: { fr: 'Élevée', en: 'High' },
  medium: { fr: 'Moyenne', en: 'Medium' },
  low: { fr: 'Faible', en: 'Low' },
};

export const FINDING_STATUS_LABELS: Record<FindingStatus, { fr: string; en: string }> = {
  open: { fr: 'Ouvert', en: 'Open' },
  in_review: { fr: 'En cours', en: 'In Review' },
  escalated: { fr: 'Escaladé', en: 'Escalated' },
  resolved: { fr: 'Résolu', en: 'Resolved' },
  exception_approved: { fr: 'Exception justifiée', en: 'Justified Exception' },
};

export function tr(locale: Locale, fr: string, en: string): string {
  return locale === 'fr' ? fr : en;
}

export const NAV_LABELS: Record<string, { fr: string; en: string }> = {
  dashboard: { fr: 'Tableau de bord', en: 'Dashboard' },
  clients: { fr: 'Clients', en: 'Clients' },
  cases: { fr: 'Dossiers', en: 'Cases' },
  documents: { fr: 'Documents', en: 'Documents' },
  intelligence: { fr: 'Intelligence IA', en: 'AI Intelligence' },
  compliance: { fr: 'Conformité & Anomalies', en: 'Compliance & Findings' },
  exposure: { fr: 'Exposition financière', en: 'Financial Exposure' },
  workflows: { fr: 'Workflows & Modèles', en: 'Workflows & Templates' },
  validation_queue: { fr: 'Validation humaine', en: 'Human Validation' },
  client_portal: { fr: 'Portail client', en: 'Client Portal' },
  tasks: { fr: 'Tâches & Relances', en: 'Tasks & Deadlines' },
  reports: { fr: 'Rapports & Audit', en: 'Reports & Audit Trail' },
  security_gdpr: { fr: 'Sécurité & RGPD', en: 'Security & GDPR' },
  subscription: { fr: 'Abonnement & Quotas', en: 'Subscription & Quotas' },
  platform_admin: { fr: 'Admin Plateforme', en: 'Platform Admin' },
  settings: { fr: 'Paramètres', en: 'Settings' },
  ai_accuracy: { fr: 'Précision IA & Éval', en: 'AI Accuracy Center' },
  architecture: { fr: 'Architecture & Coûts', en: 'Architecture & Costs' },
  optional_modules: { fr: 'Modules avancés', en: 'Optional Modules' },
  demo_center: { fr: 'Centre de démo', en: 'Demo Center' },
};
