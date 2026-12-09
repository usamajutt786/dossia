export type Locale = 'fr' | 'en';

export type UserRole =
  | 'firm_admin'
  | 'reviewer'
  | 'case_handler'
  | 'external_client'
  | 'platform_admin';

export type CaseStatus =
  | 'draft'
  | 'awaiting_evidence'
  | 'under_review'
  | 'action_required'
  | 'approved'
  | 'closed';

export type DocumentStatus =
  | 'processing'
  | 'validated'
  | 'rejected'
  | 'duplicate'
  | 'unsupported'
  | 'superseded'
  | 'quarantined';

export type DocumentType =
  | 'supplier_invoice'
  | 'payment_proof'
  | 'eligibility_certificate'
  | 'engagement_letter'
  | 'tax_return'
  | 'bank_statement'
  | 'legal_contract'
  | 'identity_document'
  | 'subsidy_application'
  | 'other';

export type Severity = 'critical' | 'high' | 'medium' | 'low';

export type FindingStatus =
  | 'open'
  | 'in_review'
  | 'escalated'
  | 'resolved'
  | 'exception_approved';

export type FieldStatus =
  | 'verified'
  | 'uncertain'
  | 'low_confidence'
  | 'missing'
  | 'unreadable'
  | 'manually_corrected';

export type NavRoute =
  | 'dashboard'
  | 'clients'
  | 'cases'
  | 'case_detail'
  | 'documents'
  | 'intelligence'
  | 'compliance'
  | 'exposure'
  | 'workflows'
  | 'validation_queue'
  | 'client_portal'
  | 'tasks'
  | 'reports'
  | 'security_gdpr'
  | 'subscription'
  | 'platform_admin'
  | 'settings'
  | 'ai_accuracy'
  | 'architecture'
  | 'optional_modules'
  | 'demo_center';

export interface Organization {
  id: string;
  name: string;
  sector: string;
  siret: string;
  city: string;
  plan: 'essentiel' | 'cabinet_pro' | 'entreprise';
  monthlyPageQuota: number;
  storageQuotaMb: number;
  portalBrandColor: string;
  portalWelcomeMessage: string;
  retentionDays: number;
  aiConfidenceThreshold: number;
  requireDualSignOff: boolean;
  createdAt: string;
}

export interface StaffMember {
  id: string;
  orgId: string;
  name: string;
  email: string;
  role: UserRole;
  title: string;
  active: boolean;
  mfaEnabled: boolean;
  emailVerified: boolean;
  lastActive: string;
  clientId?: string; // Only for external_client accounts
}

export interface Client {
  id: string;
  orgId: string;
  code: string; // e.g. DEMO-CLIENT-001
  name: string;
  sector: string;
  siret: string;
  vatNumber: string;
  contactName: string;
  contactEmail: string;
  contactPhone: string;
  address: string;
  assignedStaffId: string;
  status: 'active' | 'archived';
  portalInvited: boolean;
  createdAt: string;
}

export interface ChecklistItem {
  id: string;
  index: number;
  labelFr: string;
  labelEn: string;
  docType: DocumentType;
  mandatory: boolean;
  status: 'missing' | 'provided' | 'rejected' | 'validated';
  linkedDocumentId?: string;
}

export interface InternalNote {
  id: string;
  authorId: string;
  authorName: string;
  createdAt: string;
  content: string;
}

export interface ApprovalRecord {
  id: string;
  action: 'approved' | 'rejected' | 'reopened' | 'exception_granted' | 'escalated' | 'closed';
  actorId: string;
  actorName: string;
  actorRole: UserRole;
  timestamp: string;
  comment: string;
}

export interface CaseRecord {
  id: string; // e.g. DEMO-VAT-001
  orgId: string;
  clientId: string;
  title: string;
  sector: string;
  workflowTemplateId: string;
  status: CaseStatus;
  priority: 'urgent' | 'high' | 'normal' | 'low';
  assignedHandlerId: string;
  assignedReviewerId: string;
  deadline: string; // YYYY-MM-DD
  referenceDate: string; // YYYY-MM-DD
  archived: boolean;
  createdAt: string;
  updatedAt: string;
  checklist: ChecklistItem[];
  notes: InternalNote[];
  approvalHistory: ApprovalRecord[];
  reviewerSignedOff: boolean;
  description: string;
}

export interface BoundingRegion {
  page: number;
  topPct: number;
  leftPct: number;
  widthPct: number;
  heightPct: number;
  label: string;
}

export interface FieldCorrectionEntry {
  timestamp: string;
  actorName: string;
  previousValue: string;
  newValue: string;
  reason: string;
}

export interface ExtractedField {
  key: string;
  labelFr: string;
  labelEn: string;
  originalValue: string;
  currentValue: string;
  confidence: number; // 0-100
  status: FieldStatus;
  sourcePage: number;
  region?: BoundingRegion;
  corrections: FieldCorrectionEntry[];
}

export interface InvoiceLineItem {
  description: string;
  quantity: number;
  unitPrice: number;
  totalHt: number;
}

export interface DocumentVersion {
  version: number;
  fileName: string;
  uploadedAt: string;
  uploadedBy: string;
  hash: string;
  note: string;
}

export interface DocumentRecord {
  id: string;
  orgId: string;
  caseId: string;
  clientId: string;
  fileName: string;
  mimeType: string;
  sizeBytes: number;
  pages: number;
  sha256Hash: string;
  docType: DocumentType;
  status: DocumentStatus;
  uploadedAt: string;
  uploadedBy: string;
  version: number;
  versions: DocumentVersion[];
  pipelineStage: number; // 0..6
  isSyntheticKnown: boolean;
  previewDataUrl?: string; // For real browser-uploaded images/PDFs
  extractedFields: ExtractedField[];
  lineItems?: InvoiceLineItem[];
  duplicateOfId?: string;
  quarantineReason?: string;
  modelVersion: string;
}

export interface FindingComment {
  id: string;
  authorName: string;
  timestamp: string;
  text: string;
}

export interface FindingDecision {
  timestamp: string;
  actorName: string;
  actorRole: UserRole;
  action: string;
  justification?: string;
}

export interface Finding {
  id: string; // e.g. F01
  orgId: string;
  caseId: string;
  documentId?: string;
  checklistItemIndex?: number;
  sourceReference: string;
  ruleId: string;
  ruleVersion: string;
  category:
    | 'vat_calculation'
    | 'payment_reconciliation'
    | 'expired_document'
    | 'identity_mismatch'
    | 'missing_evidence'
    | 'required_field'
    | 'financial_arithmetic'
    | 'duplicate_document'
    | 'cross_document';
  titleFr: string;
  titleEn: string;
  observedValue: string;
  expectedValue: string;
  discrepancyText: string;
  severity: Severity;
  status: FindingStatus;
  ownerId: string;
  financialAmount?: number; // EUR tracked discrepancy (never labeled loss/fraud)
  suggestedActionFr: string;
  suggestedActionEn: string;
  exceptionJustification?: string;
  comments: FindingComment[];
  decisionHistory: FindingDecision[];
  createdAt: string;
  blocksApproval: boolean;
}

export interface NegativeControlResult {
  id: string;
  caseId: string;
  documentId?: string;
  labelFr: string;
  labelEn: string;
  detail: string;
  passed: boolean;
}

export interface ComplianceRule {
  id: string;
  code: string;
  nameFr: string;
  nameEn: string;
  category: Finding['category'];
  descriptionFr: string;
  descriptionEn: string;
  severity: Severity;
  version: string;
  active: boolean;
  blocksApproval: boolean;
  allowException: boolean;
  toleranceEur: number;
  updatedAt: string;
}

export interface WorkflowStage {
  id: string;
  order: number;
  nameFr: string;
  nameEn: string;
  assigneeRole: UserRole;
  slaDays: number;
  reminderDaysBefore: number;
  requireApproval: boolean;
  allowException: boolean;
}

export interface WorkflowTemplate {
  id: string;
  nameFr: string;
  nameEn: string;
  sector: string;
  descriptionFr: string;
  descriptionEn: string;
  active: boolean;
  version: string;
  stages: WorkflowStage[];
  requiredEvidence: {
    docType: DocumentType;
    labelFr: string;
    labelEn: string;
    mandatory: boolean;
  }[];
  linkedRuleIds: string[];
}

export interface EvidenceRequest {
  id: string;
  orgId: string;
  caseId: string;
  clientId: string;
  checklistItemId?: string;
  title: string;
  description: string;
  docType: DocumentType;
  dueDate: string;
  status: 'pending' | 'submitted' | 'accepted' | 'rejected';
  requestedBy: string;
  createdAt: string;
  submittedDocumentId?: string;
  reminderCount: number;
  lastReminderAt?: string;
}

export interface TaskItem {
  id: string;
  orgId: string;
  caseId?: string;
  title: string;
  description: string;
  assigneeId: string;
  priority: 'urgent' | 'high' | 'normal' | 'low';
  status: 'todo' | 'in_progress' | 'blocked' | 'done';
  dueDate: string;
  createdAt: string;
  comments: { id: string; author: string; text: string; timestamp: string }[];
}

export interface NotificationItem {
  id: string;
  orgId: string;
  title: string;
  message: string;
  type: 'info' | 'warning' | 'critical' | 'success';
  read: boolean;
  createdAt: string;
  targetRoute?: NavRoute;
  targetId?: string;
  emailPreviewSubject?: string;
  emailPreviewBody?: string;
  recipientEmail?: string;
}

export interface AuditEntry {
  id: string;
  timestamp: string;
  orgId: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  entityType: 'case' | 'document' | 'finding' | 'client' | 'rule' | 'workflow' | 'auth' | 'security' | 'evidence_request' | 'task' | 'support_access';
  entityId: string;
  previousValue?: string;
  newValue?: string;
  reason?: string;
  ruleOrModelVersion?: string;
}

export interface SupportAccessRequest {
  id: string;
  platformAdminId: string;
  platformAdminName: string;
  targetOrgId: string;
  targetOrgName: string;
  justification: string;
  status: 'pending' | 'approved' | 'revoked' | 'expired';
  requestedAt: string;
  approvedBy?: string;
  expiresAt?: string;
  durationMinutes: number;
}

export interface DsarRequest {
  id: string;
  orgId: string;
  subjectName: string;
  subjectEmail: string;
  requestType: 'access' | 'erasure' | 'rectification' | 'portability';
  status: 'received' | 'in_progress' | 'completed';
  receivedAt: string;
  dueDate: string;
}

export interface SecurityIncident {
  id: string;
  title: string;
  severity: Severity;
  status: 'open' | 'contained' | 'resolved';
  detectedAt: string;
  summary: string;
  rtoTarget: string;
}

export interface BillingInvoice {
  id: string;
  orgId: string;
  period: string;
  issueDate: string;
  amountHt: number;
  vatAmount: number;
  amountTtc: number;
  status: 'paid' | 'pending';
  planName: string;
}

export interface OptionalModuleConfig {
  id: string;
  nameFr: string;
  nameEn: string;
  category: 'extraction' | 'automation' | 'integration' | 'analytics';
  descriptionFr: string;
  descriptionEn: string;
  enabled: boolean;
  endpointUrl: string;
  lastTestedAt?: string;
  lastTestStatus?: 'success' | 'warning';
  configNotes: string;
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  tone: 'info' | 'success' | 'warning' | 'error';
}
