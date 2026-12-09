import {
  AuditEntry,
  BillingInvoice,
  CaseRecord,
  CaseStatus,
  Client,
  ComplianceRule,
  DocumentRecord,
  DocumentType,
  DsarRequest,
  EvidenceRequest,
  Finding,
  NotificationItem,
  OptionalModuleConfig,
  Organization,
  SecurityIncident,
  StaffMember,
  SupportAccessRequest,
  TaskItem,
  WorkflowTemplate,
} from './types';
import { runCaseValidation } from './validationEngine';

export const DEFAULT_DEMO_DATE = '2026-12-08';

export function buildDemoVatCaseRecords(): {
  demoCase: CaseRecord;
  demoDocs: DocumentRecord[];
  demoEvidenceRequest: EvidenceRequest;
} {
  const demoCase: CaseRecord = {
    id: 'DEMO-VAT-001',
    orgId: 'org-horizon',
    clientId: 'client-horizon-1',
    title: 'Revue justificatifs TVA T4 2026 — Société Démo Horizon',
    sector: 'Expertise comptable & TVA',
    workflowTemplateId: 'wf-vat-fr',
    status: 'action_required',
    priority: 'urgent',
    assignedHandlerId: 'staff-h-3',
    assignedReviewerId: 'staff-h-2',
    deadline: '2026-12-15',
    referenceDate: DEFAULT_DEMO_DATE,
    archived: false,
    createdAt: '2026-11-28T09:15:00',
    updatedAt: '2026-12-08T08:45:00',
    reviewerSignedOff: false,
    description:
      'Dossier de démonstration TVA France : contrôle de la facture fournisseur FAC-DEMO-001 (1 000 € HT), rapprochement du virement PAY-DEMO-001 (1 100 €), vérification de l’attestation CERT-DEMO-001 et collecte de la lettre de mission signée.',
    checklist: [
      {
        id: 'chk-vat-1',
        index: 1,
        labelFr: 'Facture fournisseur',
        labelEn: 'Supplier invoice',
        docType: 'supplier_invoice',
        mandatory: true,
        status: 'provided',
        linkedDocumentId: 'DOC-DEMO-FAC-001',
      },
      {
        id: 'chk-vat-2',
        index: 2,
        labelFr: 'Justificatif de paiement',
        labelEn: 'Proof of payment',
        docType: 'payment_proof',
        mandatory: true,
        status: 'provided',
        linkedDocumentId: 'DOC-DEMO-PAY-001',
      },
      {
        id: 'chk-vat-3',
        index: 3,
        labelFr: "Attestation d'éligibilité valide",
        labelEn: 'Valid eligibility certificate',
        docType: 'eligibility_certificate',
        mandatory: true,
        status: 'provided',
        linkedDocumentId: 'DOC-DEMO-CERT-001',
      },
      {
        id: 'chk-vat-4',
        index: 4,
        labelFr: 'Lettre de mission signée',
        labelEn: 'Signed engagement letter',
        docType: 'engagement_letter',
        mandatory: true,
        status: 'missing',
      },
    ],
    notes: [
      {
        id: 'note-demo-1',
        authorId: 'staff-h-3',
        authorName: 'Camille Laurent',
        createdAt: '2026-12-08T08:30:00',
        content:
          'Extraction IA simulée terminée sur les 3 pièces reçues. Écart de TVA de 20 € et écart de règlement de 80 € détectés ; attestation expirée au 30/11/2026 et identifiant incohérent. Lettre de mission relancée sur le portail client.',
      },
    ],
    approvalHistory: [],
  };

  const demoDocs: DocumentRecord[] = [
    {
      id: 'DOC-DEMO-FAC-001',
      orgId: 'org-horizon',
      caseId: 'DEMO-VAT-001',
      clientId: 'client-horizon-1',
      fileName: 'FAC-DEMO-001_Atelier_Demo_Alpha.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 248320,
      pages: 1,
      sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb924facdemo001hashv1',
      docType: 'supplier_invoice',
      status: 'validated',
      uploadedAt: '2026-12-01T10:12:00',
      uploadedBy: 'Camille Laurent',
      version: 1,
      versions: [
        {
          version: 1,
          fileName: 'FAC-DEMO-001_Atelier_Demo_Alpha.pdf',
          uploadedAt: '2026-12-01T10:12:00',
          uploadedBy: 'Camille Laurent',
          hash: 'e3b0c44298fc1c149afbf4c8996fb924facdemo001hashv1',
          note: 'Import initial (facture originale préservée)',
        },
      ],
      pipelineStage: 6,
      isSyntheticKnown: true,
      modelVersion: 'DOSSIA-SimExtract v2.4 (Déterministe)',
      lineItems: [
        {
          description: 'Prestation de conseil fictive',
          quantity: 2,
          unitPrice: 500,
          totalHt: 1000,
        },
      ],
      extractedFields: [
        {
          key: 'supplier_name',
          labelFr: 'Fournisseur',
          labelEn: 'Supplier',
          originalValue: 'Atelier Démo Alpha',
          currentValue: 'Atelier Démo Alpha',
          confidence: 99,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 8, leftPct: 6, widthPct: 42, heightPct: 9, label: 'En-tête fournisseur' },
          corrections: [],
        },
        {
          key: 'supplier_id',
          labelFr: 'Identifiant fournisseur',
          labelEn: 'Supplier ID',
          originalValue: 'DEMO-SUPPLIER-001',
          currentValue: 'DEMO-SUPPLIER-001',
          confidence: 98,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 16, leftPct: 6, widthPct: 36, heightPct: 5, label: 'ID Fournisseur' },
          corrections: [],
        },
        {
          key: 'customer_name',
          labelFr: 'Client facturé',
          labelEn: 'Customer',
          originalValue: 'Société Démo Horizon',
          currentValue: 'Société Démo Horizon',
          confidence: 99,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 24, leftPct: 54, widthPct: 40, heightPct: 7, label: 'Bloc Client' },
          corrections: [],
        },
        {
          key: 'customer_id',
          labelFr: 'Identifiant client',
          labelEn: 'Customer ID',
          originalValue: 'DEMO-CLIENT-001',
          currentValue: 'DEMO-CLIENT-001',
          confidence: 98,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 30, leftPct: 54, widthPct: 35, heightPct: 5, label: 'ID Client' },
          corrections: [],
        },
        {
          key: 'invoice_ref',
          labelFr: 'Référence facture',
          labelEn: 'Invoice Reference',
          originalValue: 'FAC-DEMO-001',
          currentValue: 'FAC-DEMO-001',
          confidence: 99,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 8, leftPct: 58, widthPct: 36, heightPct: 6, label: 'Numéro de facture' },
          corrections: [],
        },
        {
          key: 'invoice_date',
          labelFr: 'Date de facture',
          labelEn: 'Invoice Date',
          originalValue: '2026-11-15',
          currentValue: '2026-11-15',
          confidence: 97,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 14, leftPct: 58, widthPct: 34, heightPct: 5, label: 'Date émission' },
          corrections: [],
        },
        {
          key: 'due_date',
          labelFr: "Date d'échéance",
          labelEn: 'Payment Due Date',
          originalValue: '2026-12-15',
          currentValue: '2026-12-15',
          confidence: 96,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 19, leftPct: 58, widthPct: 34, heightPct: 5, label: 'Date échéance' },
          corrections: [],
        },
        {
          key: 'currency',
          labelFr: 'Devise',
          labelEn: 'Currency',
          originalValue: 'EUR',
          currentValue: 'EUR',
          confidence: 100,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 62, leftPct: 60, widthPct: 34, heightPct: 22, label: 'Bloc Totaux' },
          corrections: [],
        },
        {
          key: 'amount_ht',
          labelFr: 'Montant HT (€)',
          labelEn: 'Net Amount HT (€)',
          originalValue: '1000.00',
          currentValue: '1000.00',
          confidence: 99,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 64, leftPct: 58, widthPct: 36, heightPct: 5, label: 'Total HT' },
          corrections: [],
        },
        {
          key: 'vat_rate',
          labelFr: 'Taux TVA (%)',
          labelEn: 'VAT Rate (%)',
          originalValue: '20',
          currentValue: '20',
          confidence: 98,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 70, leftPct: 58, widthPct: 18, heightPct: 5, label: 'Taux TVA' },
          corrections: [],
        },
        {
          key: 'vat_amount',
          labelFr: 'Montant TVA imprimé (€)',
          labelEn: 'Printed VAT Amount (€)',
          originalValue: '180.00',
          currentValue: '180.00',
          confidence: 74,
          status: 'low_confidence',
          sourcePage: 1,
          region: { page: 1, topPct: 70, leftPct: 74, widthPct: 20, heightPct: 5, label: 'TVA imprimée (anomalie F01)' },
          corrections: [],
        },
        {
          key: 'amount_ttc',
          labelFr: 'Montant TTC imprimé (€)',
          labelEn: 'Printed TTC Amount (€)',
          originalValue: '1180.00',
          currentValue: '1180.00',
          confidence: 88,
          status: 'uncertain',
          sourcePage: 1,
          region: { page: 1, topPct: 77, leftPct: 58, widthPct: 36, heightPct: 6, label: 'Total TTC imprimé' },
          corrections: [],
        },
      ],
    },
    {
      id: 'DOC-DEMO-PAY-001',
      orgId: 'org-horizon',
      caseId: 'DEMO-VAT-001',
      clientId: 'client-horizon-1',
      fileName: 'PAY-DEMO-001_Virement_SEPA.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 134900,
      pages: 1,
      sha256Hash: 'a7f5d2218bc09e4421f99a1100paydemo001hashv1',
      docType: 'payment_proof',
      status: 'validated',
      uploadedAt: '2026-12-03T14:22:00',
      uploadedBy: 'Marc Delacroix (Client)',
      version: 1,
      versions: [
        {
          version: 1,
          fileName: 'PAY-DEMO-001_Virement_SEPA.pdf',
          uploadedAt: '2026-12-03T14:22:00',
          uploadedBy: 'Marc Delacroix (Client)',
          hash: 'a7f5d2218bc09e4421f99a1100paydemo001hashv1',
          note: 'Téléversé via portail client',
        },
      ],
      pipelineStage: 6,
      isSyntheticKnown: true,
      modelVersion: 'DOSSIA-SimExtract v2.4 (Déterministe)',
      extractedFields: [
        {
          key: 'payment_ref',
          labelFr: 'Référence virement',
          labelEn: 'Payment Reference',
          originalValue: 'PAY-DEMO-001',
          currentValue: 'PAY-DEMO-001',
          confidence: 99,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 12, leftPct: 8, widthPct: 40, heightPct: 6, label: 'Référence SEPA' },
          corrections: [],
        },
        {
          key: 'payment_date',
          labelFr: "Date d'exécution",
          labelEn: 'Payment Date',
          originalValue: '2026-12-02',
          currentValue: '2026-12-02',
          confidence: 98,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 22, leftPct: 8, widthPct: 38, heightPct: 5, label: 'Date valeur' },
          corrections: [],
        },
        {
          key: 'payer_name',
          labelFr: 'Donneur d’ordre',
          labelEn: 'Payer',
          originalValue: 'Société Démo Horizon',
          currentValue: 'Société Démo Horizon',
          confidence: 98,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 32, leftPct: 8, widthPct: 44, heightPct: 6, label: 'Émetteur' },
          corrections: [],
        },
        {
          key: 'payer_id',
          labelFr: 'Identifiant payeur',
          labelEn: 'Payer ID',
          originalValue: 'DEMO-CLIENT-001',
          currentValue: 'DEMO-CLIENT-001',
          confidence: 97,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 38, leftPct: 8, widthPct: 36, heightPct: 5, label: 'ID Payeur' },
          corrections: [],
        },
        {
          key: 'beneficiary',
          labelFr: 'Bénéficiaire',
          labelEn: 'Beneficiary',
          originalValue: 'Atelier Démo Alpha',
          currentValue: 'Atelier Démo Alpha',
          confidence: 99,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 48, leftPct: 8, widthPct: 44, heightPct: 6, label: 'Bénéficiaire' },
          corrections: [],
        },
        {
          key: 'invoice_ref',
          labelFr: 'Référence facture liée',
          labelEn: 'Invoice Reference',
          originalValue: 'FAC-DEMO-001',
          currentValue: 'FAC-DEMO-001',
          confidence: 99,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 58, leftPct: 8, widthPct: 46, heightPct: 6, label: 'Libellé facture' },
          corrections: [],
        },
        {
          key: 'payment_amount',
          labelFr: 'Montant viré (€)',
          labelEn: 'Payment Amount (€)',
          originalValue: '1100.00',
          currentValue: '1100.00',
          confidence: 96,
          status: 'uncertain',
          sourcePage: 1,
          region: { page: 1, topPct: 68, leftPct: 54, widthPct: 38, heightPct: 8, label: 'Montant exécuté (écart F02)' },
          corrections: [],
        },
        {
          key: 'payment_status',
          labelFr: 'Statut simulé',
          labelEn: 'Simulated Status',
          originalValue: 'Exécuté',
          currentValue: 'Exécuté',
          confidence: 99,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 12, leftPct: 66, widthPct: 26, heightPct: 6, label: 'Statut virement' },
          corrections: [],
        },
      ],
    },
    {
      id: 'DOC-DEMO-CERT-001',
      orgId: 'org-horizon',
      caseId: 'DEMO-VAT-001',
      clientId: 'client-horizon-1',
      fileName: 'CERT-DEMO-001_Attestation_Eligibilite.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 186400,
      pages: 1,
      sha256Hash: '91bc34029ff80123ee551290certdemo001hashv1',
      docType: 'eligibility_certificate',
      status: 'validated',
      uploadedAt: '2026-12-02T11:05:00',
      uploadedBy: 'Marc Delacroix (Client)',
      version: 1,
      versions: [
        {
          version: 1,
          fileName: 'CERT-DEMO-001_Attestation_Eligibilite.pdf',
          uploadedAt: '2026-12-02T11:05:00',
          uploadedBy: 'Marc Delacroix (Client)',
          hash: '91bc34029ff80123ee551290certdemo001hashv1',
          note: 'Téléversé via portail client',
        },
      ],
      pipelineStage: 6,
      isSyntheticKnown: true,
      modelVersion: 'DOSSIA-SimExtract v2.4 (Déterministe)',
      extractedFields: [
        {
          key: 'certificate_ref',
          labelFr: 'Référence attestation',
          labelEn: 'Certificate Reference',
          originalValue: 'CERT-DEMO-001',
          currentValue: 'CERT-DEMO-001',
          confidence: 99,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 12, leftPct: 8, widthPct: 40, heightPct: 6, label: 'Référence attestation' },
          corrections: [],
        },
        {
          key: 'entity_name',
          labelFr: 'Entité concernée',
          labelEn: 'Entity Name',
          originalValue: 'Société Démo Horizon',
          currentValue: 'Société Démo Horizon',
          confidence: 98,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 28, leftPct: 8, widthPct: 46, heightPct: 6, label: 'Dénomination sociale' },
          corrections: [],
        },
        {
          key: 'entity_id',
          labelFr: 'Identifiant entité',
          labelEn: 'Entity ID',
          originalValue: 'DEMO-CLIENT-002',
          currentValue: 'DEMO-CLIENT-002',
          confidence: 82,
          status: 'low_confidence',
          sourcePage: 1,
          region: { page: 1, topPct: 36, leftPct: 8, widthPct: 40, heightPct: 6, label: 'Identifiant entité (anomalie F04)' },
          corrections: [],
        },
        {
          key: 'issue_date',
          labelFr: "Date d'émission",
          labelEn: 'Issue Date',
          originalValue: '2026-11-01',
          currentValue: '2026-11-01',
          confidence: 97,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 50, leftPct: 8, widthPct: 34, heightPct: 5, label: 'Date émission' },
          corrections: [],
        },
        {
          key: 'expiry_date',
          labelFr: "Date d'expiration",
          labelEn: 'Expiry Date',
          originalValue: '2026-11-30',
          currentValue: '2026-11-30',
          confidence: 98,
          status: 'uncertain',
          sourcePage: 1,
          region: { page: 1, topPct: 50, leftPct: 52, widthPct: 38, heightPct: 6, label: 'Expiration (anomalie F03)' },
          corrections: [],
        },
        {
          key: 'issuer',
          labelFr: 'Organisme émetteur',
          labelEn: 'Issuer',
          originalValue: 'Service Démo',
          currentValue: 'Service Démo',
          confidence: 99,
          status: 'verified',
          sourcePage: 1,
          region: { page: 1, topPct: 68, leftPct: 8, widthPct: 38, heightPct: 6, label: 'Autorité émettrice' },
          corrections: [],
        },
      ],
    },
  ];

  const demoEvidenceRequest: EvidenceRequest = {
    id: 'REQ-DEMO-001',
    orgId: 'org-horizon',
    caseId: 'DEMO-VAT-001',
    clientId: 'client-horizon-1',
    checklistItemId: 'chk-vat-4',
    title: 'Lettre de mission signée — Exercice 2026',
    description:
      'Merci de déposer la lettre de mission dûment signée pour compléter l’élément n°4 de la checklist obligatoire du dossier DEMO-VAT-001.',
    docType: 'engagement_letter',
    dueDate: '2026-12-12',
    status: 'pending',
    requestedBy: 'Camille Laurent',
    createdAt: '2026-12-04T09:00:00',
    reminderCount: 1,
    lastReminderAt: '2026-12-07T09:00:00',
  };

  return { demoCase, demoDocs, demoEvidenceRequest };
}

export interface InitialSeedData {
  organizations: Organization[];
  staff: StaffMember[];
  clients: Client[];
  cases: CaseRecord[];
  documents: DocumentRecord[];
  findings: Finding[];
  rules: ComplianceRule[];
  workflows: WorkflowTemplate[];
  evidenceRequests: EvidenceRequest[];
  tasks: TaskItem[];
  notifications: NotificationItem[];
  auditTrail: AuditEntry[];
  supportRequests: SupportAccessRequest[];
  dsarRequests: DsarRequest[];
  securityIncidents: SecurityIncident[];
  billingInvoices: BillingInvoice[];
  optionalModules: OptionalModuleConfig[];
}

export function createInitialSeedData(): InitialSeedData {
  const organizations: Organization[] = [
    {
      id: 'org-horizon',
      name: 'Cabinet Horizon Démo',
      sector: 'Expertise comptable & Conseil fiscal',
      siret: '812 450 921 00024',
      city: 'Paris 8e',
      plan: 'cabinet_pro',
      monthlyPageQuota: 5000,
      storageQuotaMb: 25000,
      portalBrandColor: '#2563EB',
      portalWelcomeMessage:
        'Bienvenue sur l’espace sécurisé simulé du Cabinet Horizon Démo. Déposez vos justificatifs comptables et fiscaux en toute simplicité.',
      retentionDays: 3650,
      aiConfidenceThreshold: 85,
      requireDualSignOff: true,
      createdAt: '2025-02-14',
    },
    {
      id: 'org-fiscalia',
      name: 'Fiscalia Démo Conseil',
      sector: 'Conseil fiscal & Financement (CIR/CII)',
      siret: '849 120 338 00019',
      city: 'Lyon 3e',
      plan: 'entreprise',
      monthlyPageQuota: 15000,
      storageQuotaMb: 100000,
      portalBrandColor: '#0D9488',
      portalWelcomeMessage:
        'Portail client Fiscalia Démo Conseil — Dépôt des justificatifs CIR, subventions et contrôles fiscaux.',
      retentionDays: 3650,
      aiConfidenceThreshold: 88,
      requireDualSignOff: true,
      createdAt: '2025-05-03',
    },
    {
      id: 'org-juris',
      name: 'Juris Démo Associés',
      sector: "Cabinet d'avocats d'affaires & Conformité",
      siret: '798 633 104 00031',
      city: 'Bordeaux',
      plan: 'essentiel',
      monthlyPageQuota: 2000,
      storageQuotaMb: 10000,
      portalBrandColor: '#14263D',
      portalWelcomeMessage:
        'Espace sécurisé Juris Démo Associés — Transmission confidentielle de vos pièces contractuelles et sociétaires.',
      retentionDays: 1825,
      aiConfidenceThreshold: 90,
      requireDualSignOff: true,
      createdAt: '2025-09-18',
    },
  ];

  // 15 staff members (5 per org including firm_admin, reviewer, case_handler, external_client, plus platform_admin)
  const staff: StaffMember[] = [
    // Cabinet Horizon Démo
    { id: 'staff-h-1', orgId: 'org-horizon', name: 'Claire Moreau', email: 'c.moreau@horizon-demo.fr', role: 'firm_admin', title: 'Associée Gérante — Expert-Comptable', active: true, mfaEnabled: true, emailVerified: true, lastActive: '2026-12-08T08:50:00' },
    { id: 'staff-h-2', orgId: 'org-horizon', name: 'Thomas Vasseur', email: 't.vasseur@horizon-demo.fr', role: 'reviewer', title: 'Directeur de Mission & Réviseur', active: true, mfaEnabled: true, emailVerified: true, lastActive: '2026-12-08T08:40:00' },
    { id: 'staff-h-3', orgId: 'org-horizon', name: 'Camille Laurent', email: 'c.laurent@horizon-demo.fr', role: 'case_handler', title: 'Collaboratrice Comptable Confirmée', active: true, mfaEnabled: true, emailVerified: true, lastActive: '2026-12-08T08:48:00' },
    { id: 'staff-h-4', orgId: 'org-horizon', name: 'Marc Delacroix', email: 'm.delacroix@societe-demo-horizon.fr', role: 'external_client', title: 'DAF — Société Démo Horizon', active: true, mfaEnabled: true, emailVerified: true, lastActive: '2026-12-07T17:15:00', clientId: 'client-horizon-1' },
    { id: 'staff-h-5', orgId: 'org-horizon', name: 'Sophie Garnier', email: 's.garnier@horizon-demo.fr', role: 'case_handler', title: 'Assistante Révision TVA', active: true, mfaEnabled: false, emailVerified: true, lastActive: '2026-12-07T16:20:00' },

    // Fiscalia Démo Conseil
    { id: 'staff-f-1', orgId: 'org-fiscalia', name: 'Henri Rochefort', email: 'h.rochefort@fiscalia-demo.fr', role: 'firm_admin', title: 'Directeur Associé Fiscalité', active: true, mfaEnabled: true, emailVerified: true, lastActive: '2026-12-08T08:12:00' },
    { id: 'staff-f-2', orgId: 'org-fiscalia', name: 'Élodie Mercier', email: 'e.mercier@fiscalia-demo.fr', role: 'reviewer', title: 'Manager Conformité CIR/CII', active: true, mfaEnabled: true, emailVerified: true, lastActive: '2026-12-08T07:55:00' },
    { id: 'staff-f-3', orgId: 'org-fiscalia', name: 'Lucas Chevalier', email: 'l.chevalier@fiscalia-demo.fr', role: 'case_handler', title: 'Consultant Financement Innovation', active: true, mfaEnabled: true, emailVerified: true, lastActive: '2026-12-07T18:05:00' },
    { id: 'staff-f-4', orgId: 'org-fiscalia', name: 'Nadia Benali', email: 'n.benali@fiscalia-demo.fr', role: 'case_handler', title: 'Analyste Subventions Publiques', active: true, mfaEnabled: true, emailVerified: true, lastActive: '2026-12-07T15:30:00' },
    { id: 'staff-f-5', orgId: 'org-fiscalia', name: 'Antoine Lefèvre', email: 'a.lefevre@novamed-demo.fr', role: 'external_client', title: 'Directeur R&D — NovaMed Démo', active: true, mfaEnabled: true, emailVerified: true, lastActive: '2026-12-06T11:40:00', clientId: 'client-fiscalia-1' },

    // Juris Démo Associés
    { id: 'staff-j-1', orgId: 'org-juris', name: 'Me Isabelle Fontaine', email: 'i.fontaine@juris-demo.fr', role: 'firm_admin', title: 'Avocate Associée — Droit des Sociétés', active: true, mfaEnabled: true, emailVerified: true, lastActive: '2026-12-08T08:25:00' },
    { id: 'staff-j-2', orgId: 'org-juris', name: 'Me Julien Carpentier', email: 'j.carpentier@juris-demo.fr', role: 'reviewer', title: 'Avocat Counsel Conformité', active: true, mfaEnabled: true, emailVerified: true, lastActive: '2026-12-08T08:05:00' },
    { id: 'staff-j-3', orgId: 'org-juris', name: 'Chloé Perrot', email: 'c.perrot@juris-demo.fr', role: 'case_handler', title: 'Juriste Corporate Senior', active: true, mfaEnabled: true, emailVerified: true, lastActive: '2026-12-07T17:45:00' },
    { id: 'staff-j-4', orgId: 'org-juris', name: 'David Renard', email: 'd.renard@atlantique-logistique-demo.fr', role: 'external_client', title: 'Secrétaire Général — Atlantique Logistique', active: true, mfaEnabled: false, emailVerified: true, lastActive: '2026-12-05T14:00:00', clientId: 'client-juris-1' },
    { id: 'staff-p-1', orgId: 'org-horizon', name: 'Olivier Marchand', email: 'o.marchand@dossia-platform.demo', role: 'platform_admin', title: 'Administrateur Plateforme DOSSIA (Opérations)', active: true, mfaEnabled: true, emailVerified: true, lastActive: '2026-12-08T08:55:00' },
  ];

  // 20 Clients across 3 organizations
  const clients: Client[] = [
    // Horizon (8)
    { id: 'client-horizon-1', orgId: 'org-horizon', code: 'DEMO-CLIENT-001', name: 'Société Démo Horizon', sector: 'Conseil & Services B2B', siret: '892 310 445 00018', vatNumber: 'FR42892310445', contactName: 'Marc Delacroix', contactEmail: 'm.delacroix@societe-demo-horizon.fr', contactPhone: '+33 1 42 68 10 20', address: '24 Rue du Faubourg Saint-Honoré, 75008 Paris', assignedStaffId: 'staff-h-3', status: 'active', portalInvited: true, createdAt: '2025-03-10' },
    { id: 'client-horizon-2', orgId: 'org-horizon', code: 'CLI-H-002', name: 'Maison Valois Gastronomie SAS', sector: 'Agroalimentaire', siret: '804 512 908 00027', vatNumber: 'FR19804512908', contactName: 'Hélène Valois', contactEmail: 'h.valois@valois-demo.fr', contactPhone: '+33 1 45 22 31 09', address: '18 Avenue Kléber, 75116 Paris', assignedStaffId: 'staff-h-3', status: 'active', portalInvited: true, createdAt: '2025-04-02' },
    { id: 'client-horizon-3', orgId: 'org-horizon', code: 'CLI-H-003', name: 'Énergies Clairefontaine SARL', sector: 'Transition énergétique', siret: '831 994 210 00015', vatNumber: 'FR63831994210', contactName: 'Benoît Girard', contactEmail: 'b.girard@clairefontaine-demo.fr', contactPhone: '+33 1 40 71 84 12', address: '52 Rue de Courcelles, 75008 Paris', assignedStaffId: 'staff-h-5', status: 'active', portalInvited: true, createdAt: '2025-05-19' },
    { id: 'client-horizon-4', orgId: 'org-horizon', code: 'CLI-H-004', name: 'Atelier Lumière Architecture', sector: 'Architecture & Ingénierie', siret: '853 402 119 00012', vatNumber: 'FR77853402119', contactName: 'Céline Aubert', contactEmail: 'c.aubert@atelier-lumiere-demo.fr', contactPhone: '+33 1 53 19 44 60', address: '9 Rue de Turenne, 75004 Paris', assignedStaffId: 'staff-h-3', status: 'active', portalInvited: true, createdAt: '2025-06-28' },
    { id: 'client-horizon-5', orgId: 'org-horizon', code: 'CLI-H-005', name: 'Hexagone Systèmes Industriels', sector: 'Industrie mécanique', siret: '790 882 341 00044', vatNumber: 'FR25790882341', contactName: 'Philippe Dumas', contactEmail: 'p.dumas@hexagone-ind-demo.fr', contactPhone: '+33 1 47 89 02 15', address: '110 Boulevard Haussmann, 75008 Paris', assignedStaffId: 'staff-h-5', status: 'active', portalInvited: true, createdAt: '2025-08-14' },
    { id: 'client-horizon-6', orgId: 'org-horizon', code: 'CLI-H-006', name: 'Clinique Dentaire Montaigne', sector: 'Santé & Professions libérales', siret: '877 610 554 00011', vatNumber: 'FR50877610554', contactName: 'Dr Arnaud Tissier', contactEmail: 'a.tissier@montaigne-demo.fr', contactPhone: '+33 1 44 31 55 88', address: '37 Avenue Montaigne, 75008 Paris', assignedStaffId: 'staff-h-3', status: 'active', portalInvited: false, createdAt: '2025-09-22' },
    { id: 'client-horizon-7', orgId: 'org-horizon', code: 'CLI-H-007', name: 'Vignobles Beauregard Distribution', sector: 'Négoce vins & spiritueux', siret: '818 220 673 00039', vatNumber: 'FR91818220673', contactName: 'Guillaume Lemaire', contactEmail: 'g.lemaire@beauregard-demo.fr', contactPhone: '+33 1 42 93 77 41', address: '14 Rue Royale, 75008 Paris', assignedStaffId: 'staff-h-5', status: 'active', portalInvited: true, createdAt: '2025-11-03' },
    { id: 'client-horizon-8', orgId: 'org-horizon', code: 'CLI-H-008', name: 'Studio Rivoli Éditions (Archivé)', sector: 'Édition & Médias', siret: '802 144 902 00010', vatNumber: 'FR33802144902', contactName: 'Pauline Maillard', contactEmail: 'p.maillard@rivoli-demo.fr', contactPhone: '+33 1 40 20 11 90', address: '82 Rue de Rivoli, 75004 Paris', assignedStaffId: 'staff-h-3', status: 'archived', portalInvited: false, createdAt: '2024-10-12' },

    // Fiscalia (6)
    { id: 'client-fiscalia-1', orgId: 'org-fiscalia', code: 'CLI-F-001', name: 'NovaMed Biotech Démo SAS', sector: 'Biotechnologie & R&D', siret: '884 201 776 00014', vatNumber: 'FR12884201776', contactName: 'Antoine Lefèvre', contactEmail: 'a.lefevre@novamed-demo.fr', contactPhone: '+33 4 72 18 40 12', address: '120 Rue Garibaldi, 69003 Lyon', assignedStaffId: 'staff-f-3', status: 'active', portalInvited: true, createdAt: '2025-06-01' },
    { id: 'client-fiscalia-2', orgId: 'org-fiscalia', code: 'CLI-F-002', name: 'Alpin Robotics Solutions', sector: 'Robotique industrielle', siret: '899 541 220 00019', vatNumber: 'FR44899541220', contactName: 'Stéphane Bonnet', contactEmail: 's.bonnet@alpin-robotics-demo.fr', contactPhone: '+33 4 76 42 19 80', address: '45 Cours Jean Jaurès, 38000 Grenoble', assignedStaffId: 'staff-f-3', status: 'active', portalInvited: true, createdAt: '2025-07-11' },
    { id: 'client-fiscalia-3', orgId: 'org-fiscalia', code: 'CLI-F-003', name: 'Rhône Matériaux Composites', sector: 'Industrie & Matériaux', siret: '825 603 184 00028', vatNumber: 'FR61825603184', contactName: 'Valérie Perrin', contactEmail: 'v.perrin@rhone-composites-demo.fr', contactPhone: '+33 4 78 60 22 45', address: '88 Avenue Jean Mermoz, 69008 Lyon', assignedStaffId: 'staff-f-4', status: 'active', portalInvited: true, createdAt: '2025-08-21' },
    { id: 'client-fiscalia-4', orgId: 'org-fiscalia', code: 'CLI-F-004', name: 'Kinetix Logiciels Cloud SAS', sector: 'Éditeur SaaS B2B', siret: '905 712 448 00017', vatNumber: 'FR83905712448', contactName: 'Jérôme Fabre', contactEmail: 'j.fabre@kinetix-demo.fr', contactPhone: '+33 4 72 44 90 11', address: '22 Quai Saint-Antoine, 69002 Lyon', assignedStaffId: 'staff-f-3', status: 'active', portalInvited: true, createdAt: '2025-09-14' },
    { id: 'client-fiscalia-5', orgId: 'org-fiscalia', code: 'CLI-F-005', name: 'Solaire Occitanie Développement', sector: 'Énergies renouvelables', siret: '872 339 005 00021', vatNumber: 'FR29872339005', contactName: 'Mélanie Roux', contactEmail: 'm.roux@solaire-occitanie-demo.fr', contactPhone: '+33 5 61 23 88 14', address: '15 Allées Jean Jaurès, 31000 Toulouse', assignedStaffId: 'staff-f-4', status: 'active', portalInvited: true, createdAt: '2025-10-08' },
    { id: 'client-fiscalia-6', orgId: 'org-fiscalia', code: 'CLI-F-006', name: 'Laboratoire Synthèse Verte', sector: 'Chimie durable', siret: '861 904 312 00016', vatNumber: 'FR74861904312', contactName: 'Dr Mathieu Colin', contactEmail: 'm.colin@synthese-verte-demo.fr', contactPhone: '+33 4 72 91 33 02', address: '7 Rue de la République, 69001 Lyon', assignedStaffId: 'staff-f-4', status: 'active', portalInvited: false, createdAt: '2025-11-19' },

    // Juris (6)
    { id: 'client-juris-1', orgId: 'org-juris', code: 'CLI-J-001', name: 'Atlantique Logistique Maritime', sector: 'Transport & Logistique', siret: '788 450 112 00033', vatNumber: 'FR55788450112', contactName: 'David Renard', contactEmail: 'd.renard@atlantique-logistique-demo.fr', contactPhone: '+33 5 56 48 12 90', address: '31 Quai des Chartrons, 33000 Bordeaux', assignedStaffId: 'staff-j-3', status: 'active', portalInvited: true, createdAt: '2025-09-25' },
    { id: 'client-juris-2', orgId: 'org-juris', code: 'CLI-J-002', name: 'Aquitaine Immobilier Foncière', sector: 'Promotion immobilière', siret: '814 772 990 00024', vatNumber: 'FR68814772990', contactName: 'Sandrine Boyer', contactEmail: 's.boyer@aquitaine-fonciere-demo.fr', contactPhone: '+33 5 56 81 04 33', address: '12 Cours de l’Intendance, 33000 Bordeaux', assignedStaffId: 'staff-j-3', status: 'active', portalInvited: true, createdAt: '2025-10-02' },
    { id: 'client-juris-3', orgId: 'org-juris', code: 'CLI-J-003', name: 'Gironde Aéronautique Précision', sector: 'Sous-traitance aéronautique', siret: '795 301 664 00018', vatNumber: 'FR17795301664', contactName: 'Olivier Blanc', contactEmail: 'o.blanc@gironde-aero-demo.fr', contactPhone: '+33 5 57 12 65 40', address: '6 Avenue Marcel Dassault, 33700 Mérignac', assignedStaffId: 'staff-j-3', status: 'active', portalInvited: true, createdAt: '2025-10-18' },
    { id: 'client-juris-4', orgId: 'org-juris', code: 'CLI-J-004', name: 'Domaine Saint-Émilion Prestige', sector: 'Viticulture & Export', siret: '809 441 887 00029', vatNumber: 'FR82809441887', contactName: 'François Chevalier', contactEmail: 'f.chevalier@st-emilion-demo.fr', contactPhone: '+33 5 57 24 70 18', address: '4 Place de la Comédie, 33000 Bordeaux', assignedStaffId: 'staff-j-3', status: 'active', portalInvited: true, createdAt: '2025-11-01' },
    { id: 'client-juris-5', orgId: 'org-juris', code: 'CLI-J-005', name: 'Océan Santé Holding SAS', sector: 'Cliniques privées', siret: '842 119 503 00015', vatNumber: 'FR39842119503', contactName: 'Claire-Lise Giraud', contactEmail: 'cl.giraud@ocean-sante-demo.fr', contactPhone: '+33 5 56 30 91 00', address: '58 Cours Georges Clemenceau, 33000 Bordeaux', assignedStaffId: 'staff-j-3', status: 'active', portalInvited: false, createdAt: '2025-11-12' },
    { id: 'client-juris-6', orgId: 'org-juris', code: 'CLI-J-006', name: 'Nouvelle-Aquitaine Retail Group', sector: 'Distribution spécialisée', siret: '833 290 741 00022', vatNumber: 'FR90833290741', contactName: 'Romain Vidal', contactEmail: 'r.vidal@na-retail-demo.fr', contactPhone: '+33 5 56 99 14 27', address: '19 Rue Sainte-Catherine, 33000 Bordeaux', assignedStaffId: 'staff-j-3', status: 'active', portalInvited: true, createdAt: '2025-11-28' },
  ];

  // Configurable Compliance Rules
  const rules: ComplianceRule[] = [
    {
      id: 'RULE-VAT-01',
      code: 'TVA-CALC-01',
      nameFr: 'Vérification du calcul de TVA (HT × Taux = TVA)',
      nameEn: 'VAT Calculation Check (HT × Rate = VAT)',
      category: 'vat_calculation',
      descriptionFr:
        'Contrôle que le montant de TVA imprimé correspond au montant HT multiplié par le taux de TVA applicable. Comptabilise un écart de TVA et son impact TTC comme une anomalie unique.',
      descriptionEn:
        'Verifies that printed VAT equals HT × VAT rate. Counts the VAT discrepancy and resulting TTC difference as a single underlying issue.',
      severity: 'critical',
      version: 'v2.1',
      active: true,
      blocksApproval: true,
      allowException: true,
      toleranceEur: 0.01,
      updatedAt: '2026-11-01',
    },
    {
      id: 'RULE-PAY-01',
      code: 'RAPP-PAY-01',
      nameFr: 'Rapprochement montant payé vs total TTC facture',
      nameEn: 'Payment Amount vs Printed Invoice TTC Reconciliation',
      category: 'payment_reconciliation',
      descriptionFr:
        'Compare le montant exécuté sur le justificatif de paiement au montant TTC imprimé sur la facture correspondante.',
      descriptionEn:
        'Compares executed payment amount against printed invoice TTC total.',
      severity: 'high',
      version: 'v1.8',
      active: true,
      blocksApproval: true,
      allowException: true,
      toleranceEur: 0.01,
      updatedAt: '2026-10-15',
    },
    {
      id: 'RULE-EXP-01',
      code: 'DOC-EXP-01',
      nameFr: 'Validité temporelle des attestations et certificats',
      nameEn: 'Document Expiry Validation',
      category: 'expired_document',
      descriptionFr:
        'Vérifie que la date d’expiration des attestations (éligibilité, vigilance URSSAF, régularité fiscale) est postérieure à la date de référence de revue.',
      descriptionEn:
        'Verifies that certificate expiry date is on or after the reference review date.',
      severity: 'high',
      version: 'v1.4',
      active: true,
      blocksApproval: true,
      allowException: true,
      toleranceEur: 0,
      updatedAt: '2026-09-20',
    },
    {
      id: 'RULE-ID-01',
      code: 'ID-MATCH-01',
      nameFr: 'Cohérence des identifiants client inter-documents',
      nameEn: 'Cross-Document Customer Identity Match',
      category: 'identity_mismatch',
      descriptionFr:
        'Contrôle que l’identifiant entité/SIREN figurant sur les attestations et pièces justificatives correspond à l’identifiant client du dossier.',
      descriptionEn:
        'Verifies that entity identifier on certificates matches the case customer identifier.',
      severity: 'critical',
      version: 'v1.6',
      active: true,
      blocksApproval: true,
      allowException: false,
      toleranceEur: 0,
      updatedAt: '2026-10-02',
    },
    {
      id: 'RULE-MISS-01',
      code: 'CHK-MISS-01',
      nameFr: 'Présence des pièces obligatoires de la checklist',
      nameEn: 'Mandatory Checklist Evidence Presence',
      category: 'missing_evidence',
      descriptionFr:
        'Vérifie que chaque élément marqué obligatoire dans la checklist du workflow dispose d’une pièce fournie non rejetée.',
      descriptionEn:
        'Ensures every mandatory workflow checklist item has an accepted or provided document.',
      severity: 'high',
      version: 'v1.2',
      active: true,
      blocksApproval: true,
      allowException: true,
      toleranceEur: 0,
      updatedAt: '2026-08-10',
    },
    {
      id: 'RULE-ARITH-01',
      code: 'ARITH-01',
      nameFr: 'Cohérence arithmétique lignes HT et totaux imprimés',
      nameEn: 'Line-Item & Printed Total Arithmetic Consistency',
      category: 'financial_arithmetic',
      descriptionFr:
        'Vérifie que Quantité × Prix unitaire = Total HT et que HT + TVA imprimée = TTC imprimé (contrôles négatifs inclus).',
      descriptionEn:
        'Verifies Quantity × Unit price = HT and HT + printed VAT = printed TTC.',
      severity: 'high',
      version: 'v2.0',
      active: true,
      blocksApproval: true,
      allowException: false,
      toleranceEur: 0.01,
      updatedAt: '2026-11-10',
    },
    {
      id: 'RULE-DUP-01',
      code: 'DUP-HASH-01',
      nameFr: 'Détection de doublon par empreinte SHA-256',
      nameEn: 'Duplicate Document SHA-256 Detection',
      category: 'duplicate_document',
      descriptionFr:
        'Empêche le double comptage d’une pièce déjà importée dans les totaux financiers, compteurs de pièces et anomalies.',
      descriptionEn:
        'Prevents duplicate files from inflating financial exposure, evidence counts, or findings.',
      severity: 'medium',
      version: 'v1.5',
      active: true,
      blocksApproval: false,
      allowException: true,
      toleranceEur: 0,
      updatedAt: '2026-10-28',
    },
    {
      id: 'RULE-REQ-01',
      code: 'FIELD-REQ-01',
      nameFr: 'Présence des mentions légales obligatoires (Art. 242 nonies A CGI)',
      nameEn: 'Mandatory Legal Invoice Fields Presence',
      category: 'required_field',
      descriptionFr:
        'Contrôle la présence des champs clés : référence facture, dates d’émission/échéance, identifiants et montants.',
      descriptionEn:
        'Checks presence of key legal fields: invoice reference, issue/due dates, IDs, and totals.',
      severity: 'medium',
      version: 'v1.3',
      active: true,
      blocksApproval: false,
      allowException: true,
      toleranceEur: 0,
      updatedAt: '2026-09-05',
    },
  ];

  // 5 Prebuilt Workflow Templates
  const workflows: WorkflowTemplate[] = [
    {
      id: 'wf-vat-fr',
      nameFr: 'Revue des justificatifs TVA (France)',
      nameEn: 'French VAT Supporting-Document Review',
      sector: 'Expertise comptable & TVA',
      descriptionFr:
        'Contrôle complet des factures fournisseurs, preuves de paiement, attestations d’éligibilité et lettre de mission avant télédéclaration CA3.',
      descriptionEn:
        'Full verification of supplier invoices, payment evidence, eligibility certificates, and engagement letter prior to French VAT filing.',
      active: true,
      version: 'v2.3',
      stages: [
        { id: 'st-1', order: 1, nameFr: 'Collecte portail client', nameEn: 'Client Portal Collection', assigneeRole: 'case_handler', slaDays: 3, reminderDaysBefore: 2, requireApproval: false, allowException: false },
        { id: 'st-2', order: 2, nameFr: 'Extraction IA & Contrôles déterministes', nameEn: 'AI Extraction & Deterministic Rules', assigneeRole: 'case_handler', slaDays: 1, reminderDaysBefore: 1, requireApproval: false, allowException: false },
        { id: 'st-3', order: 3, nameFr: 'Révision humaine & Traitement écarts', nameEn: 'Human Review & Discrepancy Resolution', assigneeRole: 'reviewer', slaDays: 2, reminderDaysBefore: 1, requireApproval: true, allowException: true },
        { id: 'st-4', order: 4, nameFr: 'Approbation finale & Rapport d’audit', nameEn: 'Final Approval & Audit Report', assigneeRole: 'reviewer', slaDays: 1, reminderDaysBefore: 1, requireApproval: true, allowException: false },
      ],
      requiredEvidence: [
        { docType: 'supplier_invoice', labelFr: 'Facture fournisseur', labelEn: 'Supplier invoice', mandatory: true },
        { docType: 'payment_proof', labelFr: 'Justificatif de paiement', labelEn: 'Proof of payment', mandatory: true },
        { docType: 'eligibility_certificate', labelFr: "Attestation d'éligibilité valide", labelEn: 'Valid eligibility certificate', mandatory: true },
        { docType: 'engagement_letter', labelFr: 'Lettre de mission signée', labelEn: 'Signed engagement letter', mandatory: true },
      ],
      linkedRuleIds: ['RULE-VAT-01', 'RULE-PAY-01', 'RULE-EXP-01', 'RULE-ID-01', 'RULE-MISS-01', 'RULE-ARITH-01', 'RULE-DUP-01'],
    },
    {
      id: 'wf-tax-general',
      nameFr: 'Revue générale des pièces fiscales',
      nameEn: 'General Tax Evidence Review',
      sector: 'Conseil fiscal',
      descriptionFr:
        'Vérification annuelle de liasse fiscale, relevés bancaires, factures d’immobilisations et justificatifs de déductibilité.',
      descriptionEn:
        'Annual tax return package verification, bank statements, capital expenditure invoices, and deductibility evidence.',
      active: true,
      version: 'v1.9',
      stages: [
        { id: 'stg-1', order: 1, nameFr: 'Ouverture & Checklist fiscale', nameEn: 'Opening & Tax Checklist', assigneeRole: 'case_handler', slaDays: 5, reminderDaysBefore: 2, requireApproval: false, allowException: false },
        { id: 'stg-2', order: 2, nameFr: 'Contrôle croisé liasse & pièces', nameEn: 'Cross-Document Tax Reconciliation', assigneeRole: 'case_handler', slaDays: 3, reminderDaysBefore: 1, requireApproval: false, allowException: true },
        { id: 'stg-3', order: 3, nameFr: 'Validation Directeur Fiscal', nameEn: 'Tax Manager Approval', assigneeRole: 'reviewer', slaDays: 2, reminderDaysBefore: 1, requireApproval: true, allowException: true },
      ],
      requiredEvidence: [
        { docType: 'tax_return', labelFr: 'Déclaration fiscale (CA3 / Liasse)', labelEn: 'Tax return', mandatory: true },
        { docType: 'supplier_invoice', labelFr: 'Factures justificatives clés', labelEn: 'Key supporting invoices', mandatory: true },
        { docType: 'bank_statement', labelFr: 'Relevé bancaire de rapprochement', labelEn: 'Reconciliation bank statement', mandatory: true },
      ],
      linkedRuleIds: ['RULE-VAT-01', 'RULE-PAY-01', 'RULE-MISS-01', 'RULE-ARITH-01'],
    },
    {
      id: 'wf-funding-subsidy',
      nameFr: 'Dossier de financement, CIR & subventions',
      nameEn: 'Funding, R&D Tax Credit & Subsidy Applications',
      sector: 'Financement & Subventions',
      descriptionFr:
        'Montage et audit documentaire des dépenses éligibles (Bpifrance, CIR, CII, aides régionales) avec contrôle de validité des attestations.',
      descriptionEn:
        'Assembly and compliance audit of eligible R&D and subsidy expenses with certificate validity verification.',
      active: true,
      version: 'v1.5',
      stages: [
        { id: 'stf-1', order: 1, nameFr: 'Collecte dépenses éligibles', nameEn: 'Eligible Spend Collection', assigneeRole: 'case_handler', slaDays: 7, reminderDaysBefore: 3, requireApproval: false, allowException: false },
        { id: 'stf-2', order: 2, nameFr: 'Vérification éligibilité & attestations', nameEn: 'Eligibility & Certificate Audit', assigneeRole: 'case_handler', slaDays: 3, reminderDaysBefore: 1, requireApproval: false, allowException: true },
        { id: 'stf-3', order: 3, nameFr: 'Validation comité financement', nameEn: 'Funding Committee Sign-Off', assigneeRole: 'reviewer', slaDays: 2, reminderDaysBefore: 1, requireApproval: true, allowException: true },
      ],
      requiredEvidence: [
        { docType: 'subsidy_application', labelFr: 'Formulaire de demande de subvention', labelEn: 'Subsidy application form', mandatory: true },
        { docType: 'supplier_invoice', labelFr: 'Factures sous-traitance R&D', labelEn: 'R&D subcontractor invoices', mandatory: true },
        { docType: 'payment_proof', labelFr: 'Preuves de décaissement', labelEn: 'Disbursement proofs', mandatory: true },
        { docType: 'eligibility_certificate', labelFr: 'Attestation de régularité & agrément', labelEn: 'Compliance & accreditation certificate', mandatory: true },
      ],
      linkedRuleIds: ['RULE-VAT-01', 'RULE-PAY-01', 'RULE-EXP-01', 'RULE-ID-01', 'RULE-MISS-01'],
    },
    {
      id: 'wf-legal-review',
      nameFr: 'Revue documentaire juridique & corporate',
      nameEn: 'Legal & Corporate Document Review',
      sector: "Cabinet d'avocats",
      descriptionFr:
        'Audit des contrats commerciaux, pièces KYC/Kbis, mandats signés et conformité des parties avant signature ou closing.',
      descriptionEn:
        'Audit of commercial contracts, KYC/Kbis extracts, signed mandates, and party consistency prior to closing.',
      active: true,
      version: 'v1.4',
      stages: [
        { id: 'stl-1', order: 1, nameFr: 'Réception pièces contractuelles & KYC', nameEn: 'Contract & KYC Intake', assigneeRole: 'case_handler', slaDays: 4, reminderDaysBefore: 2, requireApproval: false, allowException: false },
        { id: 'stl-2', order: 2, nameFr: 'Vérification identités & validité', nameEn: 'Identity & Validity Check', assigneeRole: 'case_handler', slaDays: 2, reminderDaysBefore: 1, requireApproval: false, allowException: false },
        { id: 'stl-3', order: 3, nameFr: 'Visa Avocat Associé', nameEn: 'Partner Sign-Off', assigneeRole: 'reviewer', slaDays: 2, reminderDaysBefore: 1, requireApproval: true, allowException: true },
      ],
      requiredEvidence: [
        { docType: 'legal_contract', labelFr: 'Projet de contrat ou acte juridique', labelEn: 'Draft contract or legal deed', mandatory: true },
        { docType: 'identity_document', labelFr: 'Extrait Kbis (< 3 mois) & pièce dirigeant', labelEn: 'Kbis extract (< 3 months) & director ID', mandatory: true },
        { docType: 'engagement_letter', labelFr: "Convention d'honoraires signée", labelEn: 'Signed fee agreement', mandatory: true },
      ],
      linkedRuleIds: ['RULE-EXP-01', 'RULE-ID-01', 'RULE-MISS-01', 'RULE-DUP-01'],
    },
    {
      id: 'wf-doc-validity',
      nameFr: 'Contrôle périodique de validité documentaire',
      nameEn: 'Periodic Document Validity Review',
      sector: 'Conformité transversale',
      descriptionFr:
        'Surveillance continue des dates d’expiration (URSSAF, Kbis, assurances RC Pro, attestations fiscales) et relances automatisées.',
      descriptionEn:
        'Ongoing expiry surveillance (URSSAF, Kbis, liability insurance, tax certificates) with automated reminders.',
      active: true,
      version: 'v1.2',
      stages: [
        { id: 'stv-1', order: 1, nameFr: 'Détection pièces expirantes', nameEn: 'Expiring Document Detection', assigneeRole: 'case_handler', slaDays: 3, reminderDaysBefore: 2, requireApproval: false, allowException: false },
        { id: 'stv-2', order: 2, nameFr: 'Validation renouvellement', nameEn: 'Renewal Validation', assigneeRole: 'reviewer', slaDays: 2, reminderDaysBefore: 1, requireApproval: true, allowException: true },
      ],
      requiredEvidence: [
        { docType: 'eligibility_certificate', labelFr: 'Attestation de vigilance à jour', labelEn: 'Up-to-date compliance certificate', mandatory: true },
        { docType: 'identity_document', labelFr: 'Extrait Kbis à jour', labelEn: 'Up-to-date Kbis extract', mandatory: false },
      ],
      linkedRuleIds: ['RULE-EXP-01', 'RULE-ID-01', 'RULE-MISS-01'],
    },
  ];

  // Build mandatory DEMO-VAT-001 case + documents + evidence request
  const { demoCase, demoDocs, demoEvidenceRequest } = buildDemoVatCaseRecords();

  // Build 24 additional realistic synthetic cases across the 3 orgs (Total = 25 cases)
  const extraCaseSpecs: Array<{
    id: string;
    orgId: string;
    clientId: string;
    title: string;
    sector: string;
    wf: string;
    status: CaseStatus;
    priority: CaseRecord['priority'];
    handler: string;
    reviewer: string;
    deadline: string;
    ht: number;
    vatRate: number;
    vatError?: number;
    payDiff?: number;
    expiredCert?: boolean;
    idMismatch?: boolean;
    missingLetter?: boolean;
    signedOff?: boolean;
  }> = [
    // Horizon (9 more -> 10 total)
    { id: 'DOS-H-2026-002', orgId: 'org-horizon', clientId: 'client-horizon-2', title: 'Contrôle TVA mensuelle Novembre — Maison Valois', sector: 'Expertise comptable & TVA', wf: 'wf-vat-fr', status: 'under_review', priority: 'high', handler: 'staff-h-3', reviewer: 'staff-h-2', deadline: '2026-12-16', ht: 4200, vatRate: 20, vatError: 40, payDiff: 0 },
    { id: 'DOS-H-2026-003', orgId: 'org-horizon', clientId: 'client-horizon-3', title: 'Audit pièces justificatives équipements — Clairefontaine', sector: 'Expertise comptable & TVA', wf: 'wf-vat-fr', status: 'awaiting_evidence', priority: 'high', handler: 'staff-h-5', reviewer: 'staff-h-2', deadline: '2026-12-18', ht: 8500, vatRate: 20, payDiff: 250, missingLetter: true },
    { id: 'DOS-H-2026-004', orgId: 'org-horizon', clientId: 'client-horizon-4', title: 'Rapprochement honoraires sous-traitance — Atelier Lumière', sector: 'Conseil fiscal', wf: 'wf-tax-general', status: 'action_required', priority: 'normal', handler: 'staff-h-3', reviewer: 'staff-h-2', deadline: '2026-12-14', ht: 3600, vatRate: 20, vatError: 35, payDiff: 120 },
    { id: 'DOS-H-2026-005', orgId: 'org-horizon', clientId: 'client-horizon-5', title: 'Revue immobilisations industrielles T4 — Hexagone', sector: 'Expertise comptable & TVA', wf: 'wf-vat-fr', status: 'under_review', priority: 'high', handler: 'staff-h-5', reviewer: 'staff-h-2', deadline: '2026-12-20', ht: 14500, vatRate: 20, expiredCert: true },
    { id: 'DOS-H-2026-006', orgId: 'org-horizon', clientId: 'client-horizon-6', title: 'Conformité justificatifs frais professionnels — Clinique Montaigne', sector: 'Conformité transversale', wf: 'wf-doc-validity', status: 'awaiting_evidence', priority: 'normal', handler: 'staff-h-3', reviewer: 'staff-h-2', deadline: '2026-12-22', ht: 1850, vatRate: 20, missingLetter: true, expiredCert: true },
    { id: 'DOS-H-2026-007', orgId: 'org-horizon', clientId: 'client-horizon-7', title: 'Remboursement crédit de TVA export — Vignobles Beauregard', sector: 'Expertise comptable & TVA', wf: 'wf-vat-fr', status: 'approved', priority: 'normal', handler: 'staff-h-5', reviewer: 'staff-h-2', deadline: '2026-12-10', ht: 6400, vatRate: 20, signedOff: true },
    { id: 'DOS-H-2026-008', orgId: 'org-horizon', clientId: 'client-horizon-2', title: 'Clôture revue TVA Octobre 2026 — Maison Valois', sector: 'Expertise comptable & TVA', wf: 'wf-vat-fr', status: 'closed', priority: 'low', handler: 'staff-h-3', reviewer: 'staff-h-2', deadline: '2026-11-25', ht: 5100, vatRate: 20, signedOff: true },
    { id: 'DOS-H-2026-009', orgId: 'org-horizon', clientId: 'client-horizon-5', title: 'Préparation dossier TVA intracommunautaire — Hexagone', sector: 'Expertise comptable & TVA', wf: 'wf-vat-fr', status: 'draft', priority: 'low', handler: 'staff-h-5', reviewer: 'staff-h-2', deadline: '2026-12-28', ht: 2900, vatRate: 20, missingLetter: true },
    { id: 'DOS-H-2026-010', orgId: 'org-horizon', clientId: 'client-horizon-4', title: 'Contrôle attestations sous-traitants — Atelier Lumière', sector: 'Conformité transversale', wf: 'wf-doc-validity', status: 'action_required', priority: 'high', handler: 'staff-h-3', reviewer: 'staff-h-2', deadline: '2026-12-11', ht: 2200, vatRate: 20, expiredCert: true, idMismatch: true },

    // Fiscalia (8)
    { id: 'DOS-F-2026-001', orgId: 'org-fiscalia', clientId: 'client-fiscalia-1', title: 'Dossier CIR 2026 — Dépenses sous-traitance R&D NovaMed', sector: 'Financement & Subventions', wf: 'wf-funding-subsidy', status: 'action_required', priority: 'urgent', handler: 'staff-f-3', reviewer: 'staff-f-2', deadline: '2026-12-15', ht: 28000, vatRate: 20, vatError: 180, payDiff: 450, expiredCert: true },
    { id: 'DOS-F-2026-002', orgId: 'org-fiscalia', clientId: 'client-fiscalia-2', title: 'Subvention France 2030 Robotique — Alpin Robotics', sector: 'Financement & Subventions', wf: 'wf-funding-subsidy', status: 'under_review', priority: 'high', handler: 'staff-f-3', reviewer: 'staff-f-2', deadline: '2026-12-19', ht: 19500, vatRate: 20, payDiff: 320 },
    { id: 'DOS-F-2026-003', orgId: 'org-fiscalia', clientId: 'client-fiscalia-3', title: 'Audit justificatifs CII — Rhône Composites', sector: 'Conseil fiscal', wf: 'wf-tax-general', status: 'awaiting_evidence', priority: 'high', handler: 'staff-f-4', reviewer: 'staff-f-2', deadline: '2026-12-17', ht: 11200, vatRate: 20, missingLetter: true },
    { id: 'DOS-F-2026-004', orgId: 'org-fiscalia', clientId: 'client-fiscalia-4', title: 'Contrôle factures prestations cloud — Kinetix SaaS', sector: 'Conseil fiscal', wf: 'wf-tax-general', status: 'under_review', priority: 'normal', handler: 'staff-f-3', reviewer: 'staff-f-2', deadline: '2026-12-21', ht: 7400, vatRate: 20, vatError: 65 },
    { id: 'DOS-F-2026-005', orgId: 'org-fiscalia', clientId: 'client-fiscalia-5', title: 'Aide ADEME Photovoltaïque — Solaire Occitanie', sector: 'Financement & Subventions', wf: 'wf-funding-subsidy', status: 'action_required', priority: 'high', handler: 'staff-f-4', reviewer: 'staff-f-2', deadline: '2026-12-13', ht: 32000, vatRate: 20, idMismatch: true, expiredCert: true },
    { id: 'DOS-F-2026-006', orgId: 'org-fiscalia', clientId: 'client-fiscalia-6', title: 'Vérification agrément CIR — Laboratoire Synthèse Verte', sector: 'Conformité transversale', wf: 'wf-doc-validity', status: 'approved', priority: 'normal', handler: 'staff-f-4', reviewer: 'staff-f-2', deadline: '2026-12-09', ht: 9600, vatRate: 20, signedOff: true },
    { id: 'DOS-F-2026-007', orgId: 'org-fiscalia', clientId: 'client-fiscalia-1', title: 'Clôture appel à projets Bpifrance — NovaMed', sector: 'Financement & Subventions', wf: 'wf-funding-subsidy', status: 'closed', priority: 'low', handler: 'staff-f-3', reviewer: 'staff-f-2', deadline: '2026-11-30', ht: 15000, vatRate: 20, signedOff: true },
    { id: 'DOS-F-2026-008', orgId: 'org-fiscalia', clientId: 'client-fiscalia-2', title: 'Pré-instruction CII 2027 — Alpin Robotics', sector: 'Financement & Subventions', wf: 'wf-funding-subsidy', status: 'draft', priority: 'low', handler: 'staff-f-3', reviewer: 'staff-f-2', deadline: '2026-12-30', ht: 4800, vatRate: 20, missingLetter: true },

    // Juris (7)
    { id: 'DOS-J-2026-001', orgId: 'org-juris', clientId: 'client-juris-1', title: 'Audit contrat affrètement & KYC — Atlantique Logistique', sector: "Cabinet d'avocats", wf: 'wf-legal-review', status: 'action_required', priority: 'urgent', handler: 'staff-j-3', reviewer: 'staff-j-2', deadline: '2026-12-14', ht: 6200, vatRate: 20, expiredCert: true, idMismatch: true, missingLetter: true },
    { id: 'DOS-J-2026-002', orgId: 'org-juris', clientId: 'client-juris-2', title: 'Revue baux commerciaux & honoraires — Aquitaine Foncière', sector: "Cabinet d'avocats", wf: 'wf-legal-review', status: 'under_review', priority: 'high', handler: 'staff-j-3', reviewer: 'staff-j-2', deadline: '2026-12-18', ht: 9100, vatRate: 20, payDiff: 190 },
    { id: 'DOS-J-2026-003', orgId: 'org-juris', clientId: 'client-juris-3', title: 'Conformité fournisseurs rang 1 — Gironde Aéronautique', sector: 'Conformité transversale', wf: 'wf-doc-validity', status: 'awaiting_evidence', priority: 'high', handler: 'staff-j-3', reviewer: 'staff-j-2', deadline: '2026-12-16', ht: 4400, vatRate: 20, missingLetter: true },
    { id: 'DOS-J-2026-004', orgId: 'org-juris', clientId: 'client-juris-4', title: 'Audit contrats distribution export — Domaine Saint-Émilion', sector: "Cabinet d'avocats", wf: 'wf-legal-review', status: 'approved', priority: 'normal', handler: 'staff-j-3', reviewer: 'staff-j-2', deadline: '2026-12-10', ht: 5300, vatRate: 20, signedOff: true },
    { id: 'DOS-J-2026-005', orgId: 'org-juris', clientId: 'client-juris-5', title: 'Vérification pièces closing M&A — Océan Santé Holding', sector: "Cabinet d'avocats", wf: 'wf-legal-review', status: 'action_required', priority: 'urgent', handler: 'staff-j-3', reviewer: 'staff-j-2', deadline: '2026-12-12', ht: 18000, vatRate: 20, vatError: 150, expiredCert: true },
    { id: 'DOS-J-2026-006', orgId: 'org-juris', clientId: 'client-juris-6', title: 'Renouvellement KYC & Kbis réseau — NA Retail Group', sector: 'Conformité transversale', wf: 'wf-doc-validity', status: 'closed', priority: 'low', handler: 'staff-j-3', reviewer: 'staff-j-2', deadline: '2026-11-28', ht: 3100, vatRate: 20, signedOff: true },
    { id: 'DOS-J-2026-007', orgId: 'org-juris', clientId: 'client-juris-2', title: 'Ouverture audit pacte d’associés — Aquitaine Foncière', sector: "Cabinet d'avocats", wf: 'wf-legal-review', status: 'draft', priority: 'low', handler: 'staff-j-3', reviewer: 'staff-j-2', deadline: '2026-12-29', ht: 2700, vatRate: 20, missingLetter: true },
  ];

  const cases: CaseRecord[] = [demoCase];
  const documents: DocumentRecord[] = [...demoDocs];
  const evidenceRequests: EvidenceRequest[] = [demoEvidenceRequest];

  extraCaseSpecs.forEach((spec, idx) => {
    const client = clients.find((c) => c.id === spec.clientId)!;
    const handler = staff.find((s) => s.id === spec.handler)!;
    const invId = `DOC-${spec.id}-INV`;
    const payId = `DOC-${spec.id}-PAY`;
    const certId = `DOC-${spec.id}-CERT`;

    const expectedVat = Math.round(spec.ht * (spec.vatRate / 100) * 100) / 100;
    const printedVat = Math.round((expectedVat - (spec.vatError || 0)) * 100) / 100;
    const printedTtc = Math.round((spec.ht + printedVat) * 100) / 100;
    const paidAmount = Math.round((printedTtc - (spec.payDiff || 0)) * 100) / 100;

    const invRef = `FAC-2026-${String(idx + 102).padStart(3, '0')}`;
    const payRef = `PAY-2026-${String(idx + 102).padStart(3, '0')}`;
    const certRef = `CERT-2026-${String(idx + 102).padStart(3, '0')}`;

    const checklist: CaseRecord['checklist'] = [
      { id: `${spec.id}-c1`, index: 1, labelFr: 'Facture fournisseur / honoraires', labelEn: 'Supplier / fee invoice', docType: 'supplier_invoice', mandatory: true, status: 'provided', linkedDocumentId: invId },
      { id: `${spec.id}-c2`, index: 2, labelFr: 'Justificatif de paiement', labelEn: 'Proof of payment', docType: 'payment_proof', mandatory: true, status: 'provided', linkedDocumentId: payId },
      { id: `${spec.id}-c3`, index: 3, labelFr: 'Attestation de conformité / Kbis', labelEn: 'Compliance certificate / Kbis', docType: 'eligibility_certificate', mandatory: true, status: 'provided', linkedDocumentId: certId },
      { id: `${spec.id}-c4`, index: 4, labelFr: 'Lettre de mission / mandat signé', labelEn: 'Signed engagement letter', docType: 'engagement_letter', mandatory: true, status: spec.missingLetter ? 'missing' : 'validated' },
    ];

    cases.push({
      id: spec.id,
      orgId: spec.orgId,
      clientId: spec.clientId,
      title: spec.title,
      sector: spec.sector,
      workflowTemplateId: spec.wf,
      status: spec.status,
      priority: spec.priority,
      assignedHandlerId: spec.handler,
      assignedReviewerId: spec.reviewer,
      deadline: spec.deadline,
      referenceDate: DEFAULT_DEMO_DATE,
      archived: false,
      createdAt: '2026-11-18T10:00:00',
      updatedAt: '2026-12-07T15:30:00',
      reviewerSignedOff: Boolean(spec.signedOff),
      description: `Dossier professionnel ${spec.sector} pour ${client.name} (${client.code}). Vérification documentaire et contrôles déterministes actifs.`,
      checklist,
      notes: [
        {
          id: `note-${spec.id}-1`,
          authorId: handler.id,
          authorName: handler.name,
          createdAt: '2026-12-06T14:15:00',
          content: `Pièces principales collectées et analysées pour ${client.name}. Suivi des éventuels écarts en cours.`,
        },
      ],
      approvalHistory: spec.signedOff
        ? [
            {
              id: `app-${spec.id}-1`,
              action: 'approved',
              actorId: spec.reviewer,
              actorName: staff.find((s) => s.id === spec.reviewer)?.name || 'Réviseur',
              actorRole: 'reviewer',
              timestamp: '2026-12-06T16:40:00',
              comment: 'Ensemble des pièces vérifiées et contrôles conformes.',
            },
          ]
        : [],
    });

    // Invoice document
    documents.push({
      id: invId,
      orgId: spec.orgId,
      caseId: spec.id,
      clientId: spec.clientId,
      fileName: `${invRef}_${client.code}.pdf`,
      mimeType: 'application/pdf',
      sizeBytes: 195000 + idx * 4120,
      pages: idx % 3 === 0 ? 2 : 1,
      sha256Hash: `hash-inv-${spec.id}-${idx}`,
      docType: 'supplier_invoice',
      status: 'validated',
      uploadedAt: '2026-12-01T11:20:00',
      uploadedBy: handler.name,
      version: 1,
      versions: [{ version: 1, fileName: `${invRef}_${client.code}.pdf`, uploadedAt: '2026-12-01T11:20:00', uploadedBy: handler.name, hash: `hash-inv-${spec.id}-${idx}`, note: 'Import initial' }],
      pipelineStage: 6,
      isSyntheticKnown: true,
      modelVersion: 'DOSSIA-SimExtract v2.4 (Déterministe)',
      lineItems: [{ description: `Prestation professionnelle — ${spec.sector}`, quantity: 1, unitPrice: spec.ht, totalHt: spec.ht }],
      extractedFields: [
        { key: 'supplier_name', labelFr: 'Fournisseur', labelEn: 'Supplier', originalValue: `Prestataire Démo ${idx + 2}`, currentValue: `Prestataire Démo ${idx + 2}`, confidence: 97, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'supplier_id', labelFr: 'Identifiant fournisseur', labelEn: 'Supplier ID', originalValue: `SUP-DEMO-${idx + 20}`, currentValue: `SUP-DEMO-${idx + 20}`, confidence: 96, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'customer_name', labelFr: 'Client facturé', labelEn: 'Customer', originalValue: client.name, currentValue: client.name, confidence: 98, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'customer_id', labelFr: 'Identifiant client', labelEn: 'Customer ID', originalValue: client.code, currentValue: client.code, confidence: 98, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'invoice_ref', labelFr: 'Référence facture', labelEn: 'Invoice Reference', originalValue: invRef, currentValue: invRef, confidence: 99, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'invoice_date', labelFr: 'Date de facture', labelEn: 'Invoice Date', originalValue: '2026-11-20', currentValue: '2026-11-20', confidence: 97, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'due_date', labelFr: "Date d'échéance", labelEn: 'Payment Due Date', originalValue: '2026-12-20', currentValue: '2026-12-20', confidence: 96, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'currency', labelFr: 'Devise', labelEn: 'Currency', originalValue: 'EUR', currentValue: 'EUR', confidence: 100, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'amount_ht', labelFr: 'Montant HT (€)', labelEn: 'Net Amount HT (€)', originalValue: spec.ht.toFixed(2), currentValue: spec.ht.toFixed(2), confidence: 98, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'vat_rate', labelFr: 'Taux TVA (%)', labelEn: 'VAT Rate (%)', originalValue: String(spec.vatRate), currentValue: String(spec.vatRate), confidence: 98, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'vat_amount', labelFr: 'Montant TVA imprimé (€)', labelEn: 'Printed VAT Amount (€)', originalValue: printedVat.toFixed(2), currentValue: printedVat.toFixed(2), confidence: spec.vatError ? 76 : 97, status: spec.vatError ? 'low_confidence' : 'verified', sourcePage: 1, corrections: [] },
        { key: 'amount_ttc', labelFr: 'Montant TTC imprimé (€)', labelEn: 'Printed TTC Amount (€)', originalValue: printedTtc.toFixed(2), currentValue: printedTtc.toFixed(2), confidence: 96, status: 'verified', sourcePage: 1, corrections: [] },
      ],
    });

    // Payment proof document
    documents.push({
      id: payId,
      orgId: spec.orgId,
      caseId: spec.id,
      clientId: spec.clientId,
      fileName: `${payRef}_Virement.pdf`,
      mimeType: 'application/pdf',
      sizeBytes: 118000 + idx * 2300,
      pages: 1,
      sha256Hash: `hash-pay-${spec.id}-${idx}`,
      docType: 'payment_proof',
      status: 'validated',
      uploadedAt: '2026-12-03T10:15:00',
      uploadedBy: client.contactName,
      version: 1,
      versions: [{ version: 1, fileName: `${payRef}_Virement.pdf`, uploadedAt: '2026-12-03T10:15:00', uploadedBy: client.contactName, hash: `hash-pay-${spec.id}-${idx}`, note: 'Portail client' }],
      pipelineStage: 6,
      isSyntheticKnown: true,
      modelVersion: 'DOSSIA-SimExtract v2.4 (Déterministe)',
      extractedFields: [
        { key: 'payment_ref', labelFr: 'Référence virement', labelEn: 'Payment Reference', originalValue: payRef, currentValue: payRef, confidence: 98, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'payment_date', labelFr: "Date d'exécution", labelEn: 'Payment Date', originalValue: '2026-12-02', currentValue: '2026-12-02', confidence: 98, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'payer_name', labelFr: 'Donneur d’ordre', labelEn: 'Payer', originalValue: client.name, currentValue: client.name, confidence: 98, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'payer_id', labelFr: 'Identifiant payeur', labelEn: 'Payer ID', originalValue: client.code, currentValue: client.code, confidence: 98, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'beneficiary', labelFr: 'Bénéficiaire', labelEn: 'Beneficiary', originalValue: `Prestataire Démo ${idx + 2}`, currentValue: `Prestataire Démo ${idx + 2}`, confidence: 97, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'invoice_ref', labelFr: 'Référence facture liée', labelEn: 'Invoice Reference', originalValue: invRef, currentValue: invRef, confidence: 99, status: 'verified', sourcePage: 1, corrections: [] },
        { key: 'payment_amount', labelFr: 'Montant viré (€)', labelEn: 'Payment Amount (€)', originalValue: paidAmount.toFixed(2), currentValue: paidAmount.toFixed(2), confidence: spec.payDiff ? 81 : 98, status: spec.payDiff ? 'uncertain' : 'verified', sourcePage: 1, corrections: [] },
        { key: 'payment_status', labelFr: 'Statut simulé', labelEn: 'Simulated Status', originalValue: 'Exécuté', currentValue: 'Exécuté', confidence: 99, status: 'verified', sourcePage: 1, corrections: [] },
      ],
    });

    // Add certificate for first 12 extra cases so total documents ≈ 63 (60+)
    if (idx < 12 || spec.expiredCert || spec.idMismatch) {
      documents.push({
        id: certId,
        orgId: spec.orgId,
        caseId: spec.id,
        clientId: spec.clientId,
        fileName: `${certRef}_Attestation.pdf`,
        mimeType: 'application/pdf',
        sizeBytes: 152000 + idx * 1900,
        pages: 1,
        sha256Hash: `hash-cert-${spec.id}-${idx}`,
        docType: 'eligibility_certificate',
        status: 'validated',
        uploadedAt: '2026-12-02T09:40:00',
        uploadedBy: client.contactName,
        version: 1,
        versions: [{ version: 1, fileName: `${certRef}_Attestation.pdf`, uploadedAt: '2026-12-02T09:40:00', uploadedBy: client.contactName, hash: `hash-cert-${spec.id}-${idx}`, note: 'Portail client' }],
        pipelineStage: 6,
        isSyntheticKnown: true,
        modelVersion: 'DOSSIA-SimExtract v2.4 (Déterministe)',
        extractedFields: [
          { key: 'certificate_ref', labelFr: 'Référence attestation', labelEn: 'Certificate Reference', originalValue: certRef, currentValue: certRef, confidence: 99, status: 'verified', sourcePage: 1, corrections: [] },
          { key: 'entity_name', labelFr: 'Entité concernée', labelEn: 'Entity Name', originalValue: client.name, currentValue: client.name, confidence: 98, status: 'verified', sourcePage: 1, corrections: [] },
          { key: 'entity_id', labelFr: 'Identifiant entité', labelEn: 'Entity ID', originalValue: spec.idMismatch ? `${client.code}-ERR` : client.code, currentValue: spec.idMismatch ? `${client.code}-ERR` : client.code, confidence: spec.idMismatch ? 78 : 98, status: spec.idMismatch ? 'low_confidence' : 'verified', sourcePage: 1, corrections: [] },
          { key: 'issue_date', labelFr: "Date d'émission", labelEn: 'Issue Date', originalValue: '2026-10-15', currentValue: '2026-10-15', confidence: 97, status: 'verified', sourcePage: 1, corrections: [] },
          { key: 'expiry_date', labelFr: "Date d'expiration", labelEn: 'Expiry Date', originalValue: spec.expiredCert ? '2026-11-28' : '2027-06-30', currentValue: spec.expiredCert ? '2026-11-28' : '2027-06-30', confidence: 98, status: spec.expiredCert ? 'uncertain' : 'verified', sourcePage: 1, corrections: [] },
          { key: 'issuer', labelFr: 'Organisme émetteur', labelEn: 'Issuer', originalValue: 'Service Conformité Démo', currentValue: 'Service Conformité Démo', confidence: 99, status: 'verified', sourcePage: 1, corrections: [] },
        ],
      });
    }

    // Add evidence requests (~20 total)
    if (idx < 19) {
      const reqTypes: DocumentType[] = ['engagement_letter', 'eligibility_certificate', 'payment_proof', 'bank_statement'];
      const docType = spec.missingLetter
        ? 'engagement_letter'
        : spec.expiredCert
        ? 'eligibility_certificate'
        : reqTypes[idx % reqTypes.length];
      evidenceRequests.push({
        id: `REQ-2026-${String(idx + 2).padStart(3, '0')}`,
        orgId: spec.orgId,
        caseId: spec.id,
        clientId: spec.clientId,
        checklistItemId: spec.missingLetter ? `${spec.id}-c4` : `${spec.id}-c3`,
        title: spec.missingLetter
          ? `Lettre de mission signée — ${client.name}`
          : spec.expiredCert
          ? `Renouvellement attestation expirée — ${client.name}`
          : `Complément justificatif — ${spec.id}`,
        description: `Merci de déposer la pièce demandée dans le cadre du dossier ${spec.id}.`,
        docType,
        dueDate: spec.deadline,
        status: spec.signedOff ? 'accepted' : spec.missingLetter || spec.expiredCert ? 'pending' : idx % 3 === 0 ? 'submitted' : 'pending',
        requestedBy: handler.name,
        createdAt: '2026-12-03T11:00:00',
        reminderCount: spec.signedOff ? 0 : (idx % 3),
        lastReminderAt: spec.signedOff ? undefined : '2026-12-06T09:00:00',
      });
    }
  });

  // Run deterministic validation engine across ALL 25 cases to generate ~35+ genuine findings!
  const findings: Finding[] = [];
  for (const c of cases) {
    const client = clients.find((cl) => cl.id === c.clientId);
    const caseDocs = documents.filter((d) => d.caseId === c.id);
    const outcome = runCaseValidation(c, client, caseDocs, rules, [], DEFAULT_DEMO_DATE);
    findings.push(...outcome.findings);
  }

  // 25 Tasks across the 3 orgs
  const tasks: TaskItem[] = [
    { id: 'TSK-001', orgId: 'org-horizon', caseId: 'DEMO-VAT-001', title: 'Traiter l’écart de TVA de 20 € sur FAC-DEMO-001 (F01)', description: 'Vérifier la facture originale Atelier Démo Alpha et décider entre correction manuelle ou demande d’avoir.', assigneeId: 'staff-h-3', priority: 'urgent', status: 'in_progress', dueDate: '2026-12-10', createdAt: '2026-12-08T08:30:00', comments: [{ id: 'tc-1', author: 'Thomas Vasseur', text: 'Merci de confirmer avec le fournisseur avant clôture CA3.', timestamp: '2026-12-08T08:40:00' }] },
    { id: 'TSK-002', orgId: 'org-horizon', caseId: 'DEMO-VAT-001', title: 'Rapprocher l’écart de règlement de 80 € (PAY-DEMO-001 / F02)', description: 'Le virement SEPA est de 1 100 € face à un TTC imprimé de 1 180 €. Identifier le solde restant.', assigneeId: 'staff-h-3', priority: 'high', status: 'todo', dueDate: '2026-12-11', createdAt: '2026-12-08T08:32:00', comments: [] },
    { id: 'TSK-003', orgId: 'org-horizon', caseId: 'DEMO-VAT-001', title: 'Obtenir attestation renouvelée avec ID DEMO-CLIENT-001 (F03 & F04)', description: 'L’attestation CERT-DEMO-001 est expirée au 30/11/2026 et porte l’identifiant erroné DEMO-CLIENT-002.', assigneeId: 'staff-h-2', priority: 'high', status: 'blocked', dueDate: '2026-12-12', createdAt: '2026-12-08T08:35:00', comments: [] },
    { id: 'TSK-004', orgId: 'org-horizon', caseId: 'DEMO-VAT-001', title: 'Relancer Marc Delacroix pour la lettre de mission signée (F05)', description: 'Élément obligatoire n°4 manquant pour approbation du dossier.', assigneeId: 'staff-h-3', priority: 'urgent', status: 'todo', dueDate: '2026-12-12', createdAt: '2026-12-08T08:36:00', comments: [] },
    { id: 'TSK-005', orgId: 'org-horizon', caseId: 'DOS-H-2026-002', title: 'Réviser écart TVA 40 € — Maison Valois', description: 'Contrôle final avant visa directeur de mission.', assigneeId: 'staff-h-2', priority: 'high', status: 'in_progress', dueDate: '2026-12-14', createdAt: '2026-12-06T09:00:00', comments: [] },
    { id: 'TSK-006', orgId: 'org-horizon', caseId: 'DOS-H-2026-003', title: 'Collecter lettre de mission — Énergies Clairefontaine', description: 'Suivi demande portail client REQ-2026-003.', assigneeId: 'staff-h-5', priority: 'normal', status: 'todo', dueDate: '2026-12-15', createdAt: '2026-12-05T11:00:00', comments: [] },
    { id: 'TSK-007', orgId: 'org-horizon', caseId: 'DOS-H-2026-004', title: 'Vérifier double écart TVA/Paiement — Atelier Lumière', description: 'Écarts détectés sur honoraires sous-traitance.', assigneeId: 'staff-h-3', priority: 'high', status: 'todo', dueDate: '2026-12-07', createdAt: '2026-12-02T10:00:00', comments: [] },
    { id: 'TSK-008', orgId: 'org-horizon', caseId: 'DOS-H-2026-005', title: 'Demander nouvelle attestation — Hexagone Systèmes', description: 'Pièce expirée fin novembre.', assigneeId: 'staff-h-5', priority: 'normal', status: 'in_progress', dueDate: '2026-12-16', createdAt: '2026-12-04T15:00:00', comments: [] },
    { id: 'TSK-009', orgId: 'org-horizon', caseId: 'DOS-H-2026-007', title: 'Archiver rapport TVA approuvé — Vignobles Beauregard', description: 'Exporter le rapport PDF et clôturer le dossier.', assigneeId: 'staff-h-5', priority: 'low', status: 'done', dueDate: '2026-12-08', createdAt: '2026-12-01T14:00:00', comments: [] },
    { id: 'TSK-010', orgId: 'org-horizon', caseId: 'DOS-H-2026-010', title: 'Clarifier identifiant sous-traitant — Atelier Lumière', description: 'Anomalie identité bloquante sur attestation.', assigneeId: 'staff-h-2', priority: 'urgent', status: 'todo', dueDate: '2026-12-10', createdAt: '2026-12-06T16:20:00', comments: [] },
    // Fiscalia (8)
    { id: 'TSK-011', orgId: 'org-fiscalia', caseId: 'DOS-F-2026-001', title: 'Vérifier TVA & règlement R&D — NovaMed Biotech', description: 'Écarts de 180 € TVA et 450 € paiement sur dossier CIR.', assigneeId: 'staff-f-3', priority: 'urgent', status: 'in_progress', dueDate: '2026-12-12', createdAt: '2026-12-06T09:00:00', comments: [] },
    { id: 'TSK-012', orgId: 'org-fiscalia', caseId: 'DOS-F-2026-002', title: 'Rapprocher décaissement France 2030 — Alpin Robotics', description: 'Écart de 320 € constaté sur virement.', assigneeId: 'staff-f-3', priority: 'high', status: 'todo', dueDate: '2026-12-15', createdAt: '2026-12-05T10:30:00', comments: [] },
    { id: 'TSK-013', orgId: 'org-fiscalia', caseId: 'DOS-F-2026-003', title: 'Relancer lettre de mission — Rhône Composites', description: 'Dossier CII bloqué en attente de signature.', assigneeId: 'staff-f-4', priority: 'high', status: 'todo', dueDate: '2026-12-14', createdAt: '2026-12-04T14:00:00', comments: [] },
    { id: 'TSK-014', orgId: 'org-fiscalia', caseId: 'DOS-F-2026-004', title: 'Valider correction TVA — Kinetix Cloud', description: 'Vérification taux TVA 20% prestations SaaS.', assigneeId: 'staff-f-2', priority: 'normal', status: 'in_progress', dueDate: '2026-12-18', createdAt: '2026-12-05T16:00:00', comments: [] },
    { id: 'TSK-015', orgId: 'org-fiscalia', caseId: 'DOS-F-2026-005', title: 'Corriger identifiant attestation ADEME — Solaire Occitanie', description: 'Discordance identifiant + date expirée.', assigneeId: 'staff-f-4', priority: 'urgent', status: 'blocked', dueDate: '2026-12-11', createdAt: '2026-12-06T11:20:00', comments: [] },
    { id: 'TSK-016', orgId: 'org-fiscalia', caseId: 'DOS-F-2026-006', title: 'Clôturer dossier agrément CIR — Synthèse Verte', description: 'Validation comité obtenue.', assigneeId: 'staff-f-2', priority: 'low', status: 'done', dueDate: '2026-12-07', createdAt: '2026-12-01T09:00:00', comments: [] },
    { id: 'TSK-017', orgId: 'org-fiscalia', caseId: 'DOS-F-2026-008', title: 'Configurer checklist CII 2027 — Alpin Robotics', description: 'Préparation campagne annuelle.', assigneeId: 'staff-f-3', priority: 'low', status: 'todo', dueDate: '2026-12-23', createdAt: '2026-12-07T09:00:00', comments: [] },
    { id: 'TSK-018', orgId: 'org-fiscalia', caseId: 'DOS-F-2026-001', title: 'Revue managériale dossier CIR — NovaMed', description: 'Pré-validation avant dépôt administratif.', assigneeId: 'staff-f-2', priority: 'high', status: 'todo', dueDate: '2026-12-14', createdAt: '2026-12-07T14:00:00', comments: [] },
    // Juris (7)
    { id: 'TSK-019', orgId: 'org-juris', caseId: 'DOS-J-2026-001', title: 'Collecter convention d’honoraires & Kbis à jour — Atlantique Logistique', description: 'Trois anomalies ouvertes avant signature contrat.', assigneeId: 'staff-j-3', priority: 'urgent', status: 'in_progress', dueDate: '2026-12-11', createdAt: '2026-12-06T10:00:00', comments: [] },
    { id: 'TSK-020', orgId: 'org-juris', caseId: 'DOS-J-2026-002', title: 'Vérifier solde provisions — Aquitaine Foncière', description: 'Écart de 190 € sur provision honoraires.', assigneeId: 'staff-j-3', priority: 'high', status: 'todo', dueDate: '2026-12-16', createdAt: '2026-12-05T15:00:00', comments: [] },
    { id: 'TSK-021', orgId: 'org-juris', caseId: 'DOS-J-2026-003', title: 'Relancer mandat signé — Gironde Aéronautique', description: 'Pièce obligatoire en attente.', assigneeId: 'staff-j-3', priority: 'normal', status: 'todo', dueDate: '2026-12-15', createdAt: '2026-12-05T12:00:00', comments: [] },
    { id: 'TSK-022', orgId: 'org-juris', caseId: 'DOS-J-2026-004', title: 'Exporter dossier closing validé — Saint-Émilion', description: 'Générer l’archive auditée.', assigneeId: 'staff-j-2', priority: 'low', status: 'done', dueDate: '2026-12-07', createdAt: '2026-12-01T11:00:00', comments: [] },
    { id: 'TSK-023', orgId: 'org-juris', caseId: 'DOS-J-2026-005', title: 'Résoudre anomalies M&A — Océan Santé Holding', description: 'Écart TVA 150 € + attestation expirée.', assigneeId: 'staff-j-2', priority: 'urgent', status: 'in_progress', dueDate: '2026-12-10', createdAt: '2026-12-06T17:00:00', comments: [] },
    { id: 'TSK-024', orgId: 'org-juris', caseId: 'DOS-J-2026-006', title: 'Vérifier archivage RGPD — NA Retail Group', description: 'Contrôle durée de conservation 5 ans.', assigneeId: 'staff-j-1', priority: 'low', status: 'done', dueDate: '2026-12-05', createdAt: '2026-11-29T09:00:00', comments: [] },
    { id: 'TSK-025', orgId: 'org-juris', caseId: 'DOS-J-2026-007', title: 'Préparer checklist pacte d’associés — Aquitaine Foncière', description: 'Initialisation du workflow juridique.', assigneeId: 'staff-j-3', priority: 'normal', status: 'todo', dueDate: '2026-12-22', createdAt: '2026-12-07T10:00:00', comments: [] },
  ];

  const notifications: NotificationItem[] = [
    {
      id: 'NOTIF-001',
      orgId: 'org-horizon',
      title: '5 anomalies détectées sur DEMO-VAT-001',
      message: 'F01 (TVA 20 €), F02 (Paiement 80 €), F03 (Attestation expirée), F04 (ID incohérent) et F05 (Lettre de mission manquante) requièrent une révision humaine.',
      type: 'critical',
      read: false,
      createdAt: '2026-12-08T08:45:00',
      targetRoute: 'case_detail',
      targetId: 'DEMO-VAT-001',
      recipientEmail: 't.vasseur@horizon-demo.fr',
      emailPreviewSubject: '[DOSSIA] Action requise — Dossier DEMO-VAT-001 (5 anomalies)',
      emailPreviewBody:
        'Bonjour Thomas Vasseur,\n\nLa validation déterministe du dossier DEMO-VAT-001 (Société Démo Horizon) a identifié 5 anomalies bloquantes, dont un écart suivi de 20,00 € (TVA) et 80,00 € (rapprochement paiement).\n\nConnectez-vous à DOSSIA pour examiner les pièces sources et statuer.\n\n(Ceci est une prévisualisation d’e-mail simulée côté front-end.)',
    },
    {
      id: 'NOTIF-002',
      orgId: 'org-horizon',
      title: 'Relance pièce manquante envoyée (simulé) — Société Démo Horizon',
      message: 'Rappel envoyé à Marc Delacroix pour la lettre de mission signée (échéance 12/12/2026).',
      type: 'warning',
      read: false,
      createdAt: '2026-12-07T09:00:00',
      targetRoute: 'client_portal',
      targetId: 'DEMO-VAT-001',
      recipientEmail: 'm.delacroix@societe-demo-horizon.fr',
      emailPreviewSubject: '[Cabinet Horizon Démo] Rappel : Lettre de mission signée attendue',
      emailPreviewBody:
        'Bonjour Marc Delacroix,\n\nAfin de finaliser votre revue TVA T4 2026 (dossier DEMO-VAT-001), merci de déposer votre lettre de mission signée avant le 12/12/2026 sur votre portail client DOSSIA.\n\nCordialement,\nCabinet Horizon Démo',
    },
    {
      id: 'NOTIF-003',
      orgId: 'org-horizon',
      title: 'Dossier DOS-H-2026-007 approuvé',
      message: 'Thomas Vasseur a signé l’approbation finale pour Vignobles Beauregard.',
      type: 'success',
      read: true,
      createdAt: '2026-12-06T16:40:00',
      targetRoute: 'case_detail',
      targetId: 'DOS-H-2026-007',
    },
    {
      id: 'NOTIF-004',
      orgId: 'org-fiscalia',
      title: 'Anomalies critiques sur dossier CIR NovaMed',
      message: 'Écart TVA 180 € et attestation expirée détectés sur DOS-F-2026-001.',
      type: 'critical',
      read: false,
      createdAt: '2026-12-07T14:20:00',
      targetRoute: 'case_detail',
      targetId: 'DOS-F-2026-001',
    },
    {
      id: 'NOTIF-005',
      orgId: 'org-juris',
      title: 'Pièces M&A en attente — Océan Santé Holding',
      message: 'Échéance de revue au 12/12/2026 avec 2 anomalies bloquantes.',
      type: 'warning',
      read: false,
      createdAt: '2026-12-07T17:10:00',
      targetRoute: 'case_detail',
      targetId: 'DOS-J-2026-005',
    },
  ];

  const auditTrail: AuditEntry[] = [
    { id: 'AUD-001', timestamp: '2026-12-08T08:45:00', orgId: 'org-horizon', userId: 'staff-h-3', userName: 'Camille Laurent', userRole: 'case_handler', action: 'Validation déterministe exécutée (5 anomalies : F01–F05)', entityType: 'case', entityId: 'DEMO-VAT-001', newValue: '5 anomalies / 4 contrôles négatifs validés', ruleOrModelVersion: 'Moteur DOSSIA v2.1' },
    { id: 'AUD-002', timestamp: '2026-12-07T09:00:00', orgId: 'org-horizon', userId: 'staff-h-3', userName: 'Camille Laurent', userRole: 'case_handler', action: 'Relance simulée émise pour lettre de mission', entityType: 'evidence_request', entityId: 'REQ-DEMO-001', newValue: 'Relance n°1 (m.delacroix@societe-demo-horizon.fr)' },
    { id: 'AUD-003', timestamp: '2026-12-06T16:40:00', orgId: 'org-horizon', userId: 'staff-h-2', userName: 'Thomas Vasseur', userRole: 'reviewer', action: 'Approbation humaine du dossier', entityType: 'case', entityId: 'DOS-H-2026-007', previousValue: 'under_review', newValue: 'approved', reason: 'Ensemble des pièces vérifiées et contrôles conformes.' },
    { id: 'AUD-004', timestamp: '2026-12-03T14:22:00', orgId: 'org-horizon', userId: 'staff-h-4', userName: 'Marc Delacroix', userRole: 'external_client', action: 'Téléversement preuve de paiement via portail client', entityType: 'document', entityId: 'DOC-DEMO-PAY-001', newValue: 'PAY-DEMO-001_Virement_SEPA.pdf', ruleOrModelVersion: 'DOSSIA-SimExtract v2.4' },
    { id: 'AUD-005', timestamp: '2026-12-02T11:05:00', orgId: 'org-horizon', userId: 'staff-h-4', userName: 'Marc Delacroix', userRole: 'external_client', action: 'Téléversement attestation d’éligibilité via portail client', entityType: 'document', entityId: 'DOC-DEMO-CERT-001', newValue: 'CERT-DEMO-001_Attestation_Eligibilite.pdf', ruleOrModelVersion: 'DOSSIA-SimExtract v2.4' },
    { id: 'AUD-006', timestamp: '2026-12-01T10:12:00', orgId: 'org-horizon', userId: 'staff-h-3', userName: 'Camille Laurent', userRole: 'case_handler', action: 'Import facture fournisseur et extraction simulée', entityType: 'document', entityId: 'DOC-DEMO-FAC-001', newValue: 'FAC-DEMO-001_Atelier_Demo_Alpha.pdf', ruleOrModelVersion: 'DOSSIA-SimExtract v2.4' },
    { id: 'AUD-007', timestamp: '2026-12-07T14:20:00', orgId: 'org-fiscalia', userId: 'staff-f-3', userName: 'Lucas Chevalier', userRole: 'case_handler', action: 'Validation déterministe exécutée sur dossier CIR', entityType: 'case', entityId: 'DOS-F-2026-001', newValue: '3 anomalies détectées', ruleOrModelVersion: 'Moteur DOSSIA v2.1' },
    { id: 'AUD-008', timestamp: '2026-12-07T17:10:00', orgId: 'org-juris', userId: 'staff-j-3', userName: 'Chloé Perrot', userRole: 'case_handler', action: 'Contrôle conformité closing M&A', entityType: 'case', entityId: 'DOS-J-2026-005', newValue: '2 anomalies bloquantes', ruleOrModelVersion: 'Moteur DOSSIA v2.1' },
  ];

  const supportRequests: SupportAccessRequest[] = [
    {
      id: 'SUP-ACC-001',
      platformAdminId: 'staff-p-1',
      platformAdminName: 'Olivier Marchand',
      targetOrgId: 'org-fiscalia',
      targetOrgName: 'Fiscalia Démo Conseil',
      justification: 'Diagnostic ticket #4821 — vérification d’un modèle de workflow CIR désactivé.',
      status: 'expired',
      requestedAt: '2026-12-04T10:00:00',
      approvedBy: 'Henri Rochefort',
      expiresAt: '2026-12-04T11:00:00',
      durationMinutes: 60,
    },
  ];

  const dsarRequests: DsarRequest[] = [
    { id: 'DSAR-2026-01', orgId: 'org-horizon', subjectName: 'Marc Delacroix', subjectEmail: 'm.delacroix@societe-demo-horizon.fr', requestType: 'access', status: 'completed', receivedAt: '2026-11-12', dueDate: '2026-12-12' },
    { id: 'DSAR-2026-02', orgId: 'org-horizon', subjectName: 'Pauline Maillard', subjectEmail: 'p.maillard@rivoli-demo.fr', requestType: 'portability', status: 'in_progress', receivedAt: '2026-11-29', dueDate: '2026-12-29' },
    { id: 'DSAR-2026-03', orgId: 'org-fiscalia', subjectName: 'Jérôme Fabre', subjectEmail: 'j.fabre@kinetix-demo.fr', requestType: 'rectification', status: 'received', receivedAt: '2026-12-05', dueDate: '2027-01-04' },
  ];

  const securityIncidents: SecurityIncident[] = [
    { id: 'INC-2026-01', title: 'Simulation fichier suspect mis en quarantaine (test EICAR)', severity: 'medium', status: 'resolved', detectedAt: '2026-11-24T15:10:00', summary: 'Validation du protocole de quarantaine simulée lors d’un exercice trimestriel.', rtoTarget: '< 2 heures' },
    { id: 'INC-2026-02', title: 'Exercice restauration sauvegarde chiffrée UE (Paris)', severity: 'low', status: 'resolved', detectedAt: '2026-12-01T06:00:00', summary: 'Test planifié de reprise d’activité (RPO cible 15 min, RTO vérifié en exercice : 38 min).', rtoTarget: '< 1 heure' },
  ];

  const billingInvoices: BillingInvoice[] = [
    { id: 'INV-DOSSIA-2026-11', orgId: 'org-horizon', period: 'Novembre 2026', issueDate: '2026-12-01', amountHt: 590, vatAmount: 118, amountTtc: 708, status: 'paid', planName: 'Cabinet Pro (Simulé)' },
    { id: 'INV-DOSSIA-2026-10', orgId: 'org-horizon', period: 'Octobre 2026', issueDate: '2026-11-01', amountHt: 590, vatAmount: 118, amountTtc: 708, status: 'paid', planName: 'Cabinet Pro (Simulé)' },
    { id: 'INV-DOSSIA-2026-09', orgId: 'org-horizon', period: 'Septembre 2026', issueDate: '2026-10-01', amountHt: 590, vatAmount: 118, amountTtc: 708, status: 'paid', planName: 'Cabinet Pro (Simulé)' },
    { id: 'INV-DOSSIA-F-2026-11', orgId: 'org-fiscalia', period: 'Novembre 2026', issueDate: '2026-12-01', amountHt: 1290, vatAmount: 258, amountTtc: 1548, status: 'paid', planName: 'Entreprise (Simulé)' },
    { id: 'INV-DOSSIA-J-2026-11', orgId: 'org-juris', period: 'Novembre 2026', issueDate: '2026-12-01', amountHt: 290, vatAmount: 58, amountTtc: 348, status: 'paid', planName: 'Essentiel (Simulé)' },
  ];

  const optionalModules: OptionalModuleConfig[] = [
    { id: 'mod-pay-extract', nameFr: 'Extraction automatisée des justificatifs de paiement', nameEn: 'Automated Payment Evidence Extraction', category: 'extraction', descriptionFr: 'Lecture structurée des avis d’opéré SEPA, relevés bancaires et bordereaux de virement.', descriptionEn: 'Structured parsing of SEPA wire confirmations, bank statements, and payment slips.', enabled: true, endpointUrl: 'sim://dossia-extract/payments-v2', configNotes: 'Rapprochement IBAN/BIC activé (simulation)' },
    { id: 'mod-cert-id', nameFr: 'Extraction attestations & pièces d’identité (KYC)', nameEn: 'Certificate & Identity Document Extraction', category: 'extraction', descriptionFr: 'Extraction des dates d’expiration, SIREN, codes de sécurité URSSAF et extraits Kbis.', descriptionEn: 'Expiry dates, SIREN, URSSAF verification codes, and Kbis extracts.', enabled: true, endpointUrl: 'sim://dossia-extract/certificates-v1', configNotes: 'Contrôle date expiration automatique' },
    { id: 'mod-multi-recon', nameFr: 'Rapprochement multi-documents avancé', nameEn: 'Advanced Multi-Document Reconciliation', category: 'extraction', descriptionFr: 'Croisement N-à-N entre bons de commande, factures d’acompte, avoirs et virements groupés.', descriptionEn: 'N-to-N matching across POs, deposit invoices, credit notes, and batch wires.', enabled: false, endpointUrl: 'sim://dossia-recon/graph-v1', configNotes: 'Tolérance centimes : 0,05 €' },
    { id: 'mod-cond-workflow', nameFr: 'Automatisations conditionnelles (Déclencheurs / Actions)', nameEn: 'Conditional Workflows & Trigger/Action Automation', category: 'automation', descriptionFr: 'Exécution de règles Si/Alors : escalade automatique si écart > 500 € ou pièce expirée.', descriptionEn: 'If/Then rules: automatic escalation when discrepancy > €500 or expired document.', enabled: true, endpointUrl: 'sim://dossia-automation/triggers', configNotes: 'Seuil escalade simulé : 500 €' },
    { id: 'mod-auto-assign', nameFr: 'Affectation & escalade automatiques', nameEn: 'Automatic Assignment & Escalation', category: 'automation', descriptionFr: 'Répartition de charge par collaborateur et escalade SLA vers le réviseur.', descriptionEn: 'Workload-balanced case assignment and SLA escalation to reviewer.', enabled: false, endpointUrl: 'sim://dossia-routing/balancer', configNotes: 'Seuil surcharge : 8 dossiers actifs' },
    { id: 'mod-adv-analytics', nameFr: 'Analytique avancée & benchmark cabinet', nameEn: 'Advanced Analytics & Firm Benchmarking', category: 'analytics', descriptionFr: 'Délais moyens de collecte, taux d’anomalies par secteur et productivité équipe.', descriptionEn: 'Collection cycle times, anomaly rates by sector, and team throughput.', enabled: true, endpointUrl: 'sim://dossia-bi/analytics', configNotes: 'Agrégation mensuelle anonymisée' },
    { id: 'mod-accounting-erp', nameFr: 'Connecteurs comptables & GED (Pennylane, Cegid, Sage, ACD)', nameEn: 'Accounting & DMS Integrations (Pennylane, Cegid, Sage, ACD)', category: 'integration', descriptionFr: 'Synchronisation simulée des écritures validées et export du dossier de travail vers votre GED.', descriptionEn: 'Simulated sync of validated entries and working-paper export to your DMS.', enabled: false, endpointUrl: 'https://sandbox-sim.dossia.local/connectors/accounting', configNotes: 'Aucune connexion externe réelle dans ce prototype' },
    { id: 'mod-webhooks-api', nameFr: 'Passerelle E-mail, Stockage Cloud, API REST & Webhooks', nameEn: 'Email, Cloud Storage, REST API & Webhooks', category: 'integration', descriptionFr: 'Configuration d’adresses de collecte dédiées, connecteurs SharePoint/Nextcloud et webhooks signés HMAC.', descriptionEn: 'Dedicated intake mailboxes, SharePoint/Nextcloud connectors, and HMAC webhooks.', enabled: false, endpointUrl: 'https://sandbox-sim.dossia.local/webhooks/v1', configNotes: 'Événements : case.approved, finding.created' },
  ];

  return {
    organizations,
    staff,
    clients,
    cases,
    documents,
    findings,
    rules,
    workflows,
    evidenceRequests,
    tasks,
    notifications,
    auditTrail,
    supportRequests,
    dsarRequests,
    securityIncidents,
    billingInvoices,
    optionalModules,
  };
}
