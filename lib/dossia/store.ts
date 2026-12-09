'use client';

import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import {
  AuditEntry,
  BillingInvoice,
  CaseRecord,
  CaseStatus,
  ChecklistItem,
  Client,
  ComplianceRule,
  DocumentRecord,
  DocumentStatus,
  DocumentType,
  DsarRequest,
  EvidenceRequest,
  ExtractedField,
  Finding,
  FindingStatus,
  Locale,
  NavRoute,
  NotificationItem,
  OptionalModuleConfig,
  Organization,
  SecurityIncident,
  StaffMember,
  SupportAccessRequest,
  TaskItem,
  ToastMessage,
  UserRole,
  WorkflowTemplate,
} from './types';
import {
  buildDemoVatCaseRecords,
  createInitialSeedData,
  DEFAULT_DEMO_DATE,
} from './seedData';
import { runCaseValidation } from './validationEngine';

interface DossiaState {
  // Auth & Navigation
  isAuthenticated: boolean;
  locale: Locale;
  activeOrgId: string;
  activeUserId: string;
  activeRole: UserRole;
  activeRoute: NavRoute;
  selectedCaseId: string | null;
  selectedDocumentId: string | null;
  sidebarCollapsed: boolean;
  demoClockDate: string; // YYYY-MM-DD (default 2026-12-08)
  toasts: ToastMessage[];

  // Shared Domain Data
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

  // UI & Auth Actions
  setLocale: (locale: Locale) => void;
  setSidebarCollapsed: (v: boolean) => void;
  navigate: (route: NavRoute, id?: string) => void;
  loginAsUser: (userId: string) => void;
  registerSimulatedAccount: (payload: {
    name: string;
    email: string;
    orgName: string;
    sector: string;
    city: string;
  }) => void;
  logout: () => void;
  switchOrganization: (orgId: string) => void;
  switchRole: (role: UserRole) => void;
  setDemoClockDate: (date: string) => void;
  addToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  // Audit helper
  logAudit: (entry: Omit<AuditEntry, 'id' | 'timestamp' | 'orgId' | 'userId' | 'userName' | 'userRole'> & { orgId?: string }) => void;

  // Clients
  createClient: (data: Omit<Client, 'id' | 'orgId' | 'createdAt'>) => Client;
  updateClient: (id: string, patch: Partial<Client>) => void;
  toggleArchiveClient: (id: string) => void;

  // Cases
  createCase: (payload: {
    clientId: string;
    title: string;
    workflowTemplateId: string;
    assignedHandlerId: string;
    assignedReviewerId: string;
    deadline: string;
    priority: CaseRecord['priority'];
    description: string;
    checklist: ChecklistItem[];
  }) => CaseRecord;
  updateCaseStatus: (caseId: string, newStatus: CaseStatus, comment?: string) => boolean;
  toggleCaseArchive: (caseId: string) => void;
  addCaseNote: (caseId: string, content: string) => void;
  signOffCaseReviewer: (caseId: string, comment: string) => void;
  reassignCase: (caseId: string, handlerId: string, reviewerId: string) => void;
  revalidateCase: (caseId: string) => void;
  revalidateAllOrgCases: () => void;

  // Documents & AI Extraction
  uploadDocument: (payload: {
    caseId: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    pages?: number;
    sha256Hash: string;
    docType: DocumentType;
    previewDataUrl?: string;
    extractedFields?: ExtractedField[];
    isSyntheticKnown?: boolean;
    simulateQuarantine?: boolean;
    replaceDocumentId?: string;
    checklistItemId?: string;
  }) => DocumentRecord;
  updateDocumentStatus: (docId: string, status: DocumentStatus, reason?: string) => void;
  updateDocumentType: (docId: string, docType: DocumentType) => void;
  correctExtractedField: (
    docId: string,
    fieldKey: string,
    newValue: string,
    reason: string
  ) => void;
  addManualExtractedField: (
    docId: string,
    field: Omit<ExtractedField, 'corrections'>
  ) => void;
  rerunDocumentPipeline: (docId: string) => void;

  // Findings & Compliance Rules
  updateFindingStatus: (
    findingId: string,
    status: FindingStatus,
    justification?: string
  ) => void;
  assignFinding: (findingId: string, ownerId: string) => void;
  addFindingComment: (findingId: string, text: string) => void;
  saveRule: (rule: ComplianceRule) => void;
  duplicateRule: (ruleId: string) => void;
  toggleRuleActive: (ruleId: string) => void;

  // Workflows
  saveWorkflow: (wf: WorkflowTemplate) => void;
  duplicateWorkflow: (wfId: string) => void;
  toggleWorkflowActive: (wfId: string) => void;

  // Evidence Requests & Client Portal
  createEvidenceRequest: (payload: {
    caseId: string;
    clientId: string;
    checklistItemId?: string;
    title: string;
    description: string;
    docType: DocumentType;
    dueDate: string;
  }) => EvidenceRequest;
  submitClientEvidence: (payload: {
    requestId?: string;
    caseId: string;
    checklistItemId?: string;
    fileName: string;
    mimeType: string;
    sizeBytes: number;
    sha256Hash: string;
    docType: DocumentType;
    previewDataUrl?: string;
    customFields?: ExtractedField[];
  }) => DocumentRecord;

  // Tasks & Reminders & Notifications
  createTask: (task: Omit<TaskItem, 'id' | 'orgId' | 'createdAt' | 'comments'>) => void;
  updateTaskStatus: (taskId: string, status: TaskItem['status']) => void;
  addTaskComment: (taskId: string, text: string) => void;
  processRemindersNow: () => number;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;

  // Staff, Org Settings, Security, Platform Admin, Optional Modules
  inviteStaffMember: (payload: { name: string; email: string; role: UserRole; title: string }) => void;
  updateStaffMember: (id: string, patch: Partial<StaffMember>) => void;
  updateOrganizationSettings: (orgId: string, patch: Partial<Organization>) => void;
  changeSubscriptionPlan: (orgId: string, plan: Organization['plan']) => void;
  requestSupportAccess: (targetOrgId: string, justification: string, durationMinutes: number) => void;
  approveSupportAccess: (requestId: string) => void;
  revokeSupportAccess: (requestId: string) => void;
  createDsarRequest: (payload: Omit<DsarRequest, 'id' | 'orgId' | 'receivedAt' | 'dueDate' | 'status'>) => void;
  updateDsarStatus: (id: string, status: DsarRequest['status']) => void;
  toggleOptionalModule: (id: string, patch?: Partial<OptionalModuleConfig>) => void;
  testOptionalModule: (id: string) => void;

  // Demo Scenario Helpers
  loadDemoVatScenario: () => void;
  resetAllDemoData: () => void;
}

const initialSeed = createInitialSeedData();

function uid(prefix: string): string {
  return `${prefix}-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;
}

export const useDossiaStore = create<DossiaState>()(
  persist(
    (set, get) => ({
      isAuthenticated: true, // Starts directly inside Cabinet Horizon Démo with full Auth Portal accessible via Déconnexion / Demo Center
      locale: 'fr',
      activeOrgId: 'org-horizon',
      activeUserId: 'staff-h-2', // Thomas Vasseur (Supervising Manager / Reviewer)
      activeRole: 'reviewer',
      activeRoute: 'dashboard',
      selectedCaseId: 'DEMO-VAT-001',
      selectedDocumentId: 'DOC-DEMO-FAC-001',
      sidebarCollapsed: false,
      demoClockDate: DEFAULT_DEMO_DATE,
      toasts: [],

      ...initialSeed,

      setLocale: (locale) => set({ locale }),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),

      navigate: (route, id) =>
        set((s) => ({
          activeRoute: route,
          selectedCaseId: route === 'case_detail' && id ? id : s.selectedCaseId,
          selectedDocumentId: route === 'intelligence' && id ? id : s.selectedDocumentId,
        })),

      addToast: (toast) => {
        const id = uid('TST');
        set((s) => ({ toasts: [...s.toasts.slice(-3), { ...toast, id }] }));
        if (typeof window !== 'undefined') {
          window.setTimeout(() => {
            get().dismissToast(id);
          }, 4200);
        }
      },

      dismissToast: (id) =>
        set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),

      logAudit: (entry) => {
        const s = get();
        const user = s.staff.find((u) => u.id === s.activeUserId);
        const nowTime = new Date().toTimeString().slice(0, 8);
        const newAudit: AuditEntry = {
          id: uid('AUD'),
          timestamp: `${s.demoClockDate}T${nowTime}`,
          orgId: entry.orgId || s.activeOrgId,
          userId: s.activeUserId,
          userName: user?.name || 'Utilisateur démo',
          userRole: s.activeRole,
          action: entry.action,
          entityType: entry.entityType,
          entityId: entry.entityId,
          previousValue: entry.previousValue,
          newValue: entry.newValue,
          reason: entry.reason,
          ruleOrModelVersion: entry.ruleOrModelVersion,
        };
        set((st) => ({ auditTrail: [newAudit, ...st.auditTrail] }));
      },

      loginAsUser: (userId) => {
        const s = get();
        const user = s.staff.find((u) => u.id === userId);
        if (!user) return;
        const nextRoute: NavRoute =
          user.role === 'external_client'
            ? 'client_portal'
            : user.role === 'platform_admin'
            ? 'platform_admin'
            : 'dashboard';
        set({
          isAuthenticated: true,
          activeUserId: user.id,
          activeRole: user.role,
          activeOrgId: user.orgId,
          activeRoute: nextRoute,
        });
        get().logAudit({
          action: `Connexion simulée (${user.role})`,
          entityType: 'auth',
          entityId: user.id,
        });
        get().addToast({
          title: s.locale === 'fr' ? `Connecté en tant que ${user.name}` : `Signed in as ${user.name}`,
          tone: 'success',
        });
      },

      registerSimulatedAccount: ({ name, email, orgName, sector, city }) => {
        const orgId = uid('org').toLowerCase();
        const staffId = uid('staff').toLowerCase();
        const newOrg: Organization = {
          id: orgId,
          name: orgName,
          sector,
          siret: '910 442 819 00012',
          city: city || 'Paris',
          plan: 'cabinet_pro',
          monthlyPageQuota: 5000,
          storageQuotaMb: 25000,
          portalBrandColor: '#2563EB',
          portalWelcomeMessage: `Bienvenue sur le portail client simulé de ${orgName}.`,
          retentionDays: 3650,
          aiConfidenceThreshold: 85,
          requireDualSignOff: true,
          createdAt: get().demoClockDate,
        };
        const newUser: StaffMember = {
          id: staffId,
          orgId,
          name,
          email,
          role: 'firm_admin',
          title: 'Administrateur du cabinet',
          active: true,
          mfaEnabled: true,
          emailVerified: true,
          lastActive: `${get().demoClockDate}T09:00:00`,
        };
        set((s) => ({
          organizations: [...s.organizations, newOrg],
          staff: [...s.staff, newUser],
          isAuthenticated: true,
          activeOrgId: orgId,
          activeUserId: staffId,
          activeRole: 'firm_admin',
          activeRoute: 'dashboard',
        }));
        get().logAudit({
          orgId,
          action: `Création d’organisation simulée : ${orgName}`,
          entityType: 'auth',
          entityId: orgId,
        });
        get().addToast({
          title: get().locale === 'fr' ? 'Organisation créée (simulation)' : 'Organization created (simulated)',
          description: orgName,
          tone: 'success',
        });
      },

      logout: () => {
        get().logAudit({
          action: 'Déconnexion simulée',
          entityType: 'auth',
          entityId: get().activeUserId,
        });
        set({ isAuthenticated: false });
      },

      switchOrganization: (orgId) => {
        const s = get();
        const matchingStaff =
          s.staff.find((u) => u.orgId === orgId && u.role === s.activeRole && u.active) ||
          s.staff.find((u) => u.orgId === orgId && u.role !== 'external_client' && u.active) ||
          s.staff[0];
        const orgCases = s.cases.filter((c) => c.orgId === orgId);
        const orgDocs = s.documents.filter((d) => d.orgId === orgId);
        set({
          activeOrgId: orgId,
          activeUserId: matchingStaff?.id || s.activeUserId,
          activeRole: matchingStaff?.role || s.activeRole,
          selectedCaseId: orgCases[0]?.id || null,
          selectedDocumentId: orgDocs[0]?.id || null,
          activeRoute:
            matchingStaff?.role === 'external_client'
              ? 'client_portal'
              : matchingStaff?.role === 'platform_admin'
              ? 'platform_admin'
              : s.activeRoute === 'case_detail'
              ? 'cases'
              : s.activeRoute,
        });
        const org = s.organizations.find((o) => o.id === orgId);
        get().addToast({
          title: s.locale === 'fr' ? `Organisation active : ${org?.name}` : `Active organization: ${org?.name}`,
          tone: 'info',
        });
      },

      switchRole: (role) => {
        const s = get();
        let targetUser = s.staff.find(
          (u) => u.orgId === s.activeOrgId && u.role === role && u.active
        );
        if (!targetUser && role === 'platform_admin') {
          targetUser = s.staff.find((u) => u.role === 'platform_admin');
        }
        if (!targetUser) {
          targetUser = s.staff.find((u) => u.role === role && u.active);
        }
        const nextRoute: NavRoute =
          role === 'external_client'
            ? 'client_portal'
            : role === 'platform_admin'
            ? 'platform_admin'
            : s.activeRoute === 'client_portal' || s.activeRoute === 'platform_admin'
            ? 'dashboard'
            : s.activeRoute;

        set({
          activeRole: role,
          activeUserId: targetUser?.id || s.activeUserId,
          activeRoute: nextRoute,
        });
        get().logAudit({
          action: `Bascule de rôle démo vers ${role}`,
          entityType: 'auth',
          entityId: targetUser?.id || s.activeUserId,
        });
        get().addToast({
          title:
            s.locale === 'fr'
              ? `Rôle actif : ${targetUser?.name || role}`
              : `Active role: ${targetUser?.name || role}`,
          tone: 'info',
        });
      },

      setDemoClockDate: (date) => {
        set({ demoClockDate: date });
        get().revalidateAllOrgCases();
        get().addToast({
          title:
            get().locale === 'fr'
              ? `Horloge de démonstration réglée au ${date.split('-').reverse().join('/')}`
              : `Demo clock set to ${date.split('-').reverse().join('/')}`,
          description:
            get().locale === 'fr'
              ? 'Règles d’expiration et échéances recalculées.'
              : 'Expiry rules and deadlines recalculated.',
          tone: 'info',
        });
      },

      createClient: (data) => {
        const s = get();
        const newClient: Client = {
          ...data,
          id: uid('client').toLowerCase(),
          orgId: s.activeOrgId,
          createdAt: s.demoClockDate,
        };
        set((st) => ({ clients: [newClient, ...st.clients] }));
        get().logAudit({
          action: `Création client ${newClient.name} (${newClient.code})`,
          entityType: 'client',
          entityId: newClient.id,
          newValue: newClient.name,
        });
        get().addToast({
          title: s.locale === 'fr' ? 'Client créé' : 'Client created',
          description: newClient.name,
          tone: 'success',
        });
        return newClient;
      },

      updateClient: (id, patch) => {
        set((st) => ({
          clients: st.clients.map((c) => (c.id === id ? { ...c, ...patch } : c)),
        }));
        get().logAudit({
          action: 'Mise à jour fiche client',
          entityType: 'client',
          entityId: id,
          newValue: patch.name || 'Champs modifiés',
        });
        get().addToast({
          title: get().locale === 'fr' ? 'Fiche client mise à jour' : 'Client updated',
          tone: 'success',
        });
      },

      toggleArchiveClient: (id) => {
        const client = get().clients.find((c) => c.id === id);
        if (!client) return;
        const nextStatus = client.status === 'active' ? 'archived' : 'active';
        set((st) => ({
          clients: st.clients.map((c) => (c.id === id ? { ...c, status: nextStatus } : c)),
        }));
        get().logAudit({
          action: nextStatus === 'archived' ? 'Archivage client' : 'Réactivation client',
          entityType: 'client',
          entityId: id,
          previousValue: client.status,
          newValue: nextStatus,
        });
      },

      createCase: (payload) => {
        const s = get();
        const wf = s.workflows.find((w) => w.id === payload.workflowTemplateId);
        const caseId = `DOS-${s.activeOrgId.slice(4, 5).toUpperCase()}-2026-${String(
          s.cases.length + 11
        ).padStart(3, '0')}`;
        const newCase: CaseRecord = {
          id: caseId,
          orgId: s.activeOrgId,
          clientId: payload.clientId,
          title: payload.title,
          sector: wf?.sector || 'Expertise comptable',
          workflowTemplateId: payload.workflowTemplateId,
          status: 'awaiting_evidence',
          priority: payload.priority,
          assignedHandlerId: payload.assignedHandlerId,
          assignedReviewerId: payload.assignedReviewerId,
          deadline: payload.deadline,
          referenceDate: s.demoClockDate,
          archived: false,
          createdAt: `${s.demoClockDate}T09:30:00`,
          updatedAt: `${s.demoClockDate}T09:30:00`,
          checklist: payload.checklist,
          notes: [],
          approvalHistory: [],
          reviewerSignedOff: false,
          description: payload.description,
        };
        set((st) => ({ cases: [newCase, ...st.cases], selectedCaseId: caseId }));
        get().revalidateCase(caseId);
        get().logAudit({
          action: `Création dossier ${caseId}`,
          entityType: 'case',
          entityId: caseId,
          newValue: payload.title,
        });
        get().addToast({
          title: s.locale === 'fr' ? `Dossier ${caseId} créé` : `Case ${caseId} created`,
          tone: 'success',
        });
        return newCase;
      },

      updateCaseStatus: (caseId, newStatus, comment) => {
        const s = get();
        const c = s.cases.find((x) => x.id === caseId);
        if (!c) return false;
        const user = s.staff.find((u) => u.id === s.activeUserId);

        // Enforce human approval gate when moving to 'approved'
        if (newStatus === 'approved') {
          if (s.activeRole !== 'reviewer' && s.activeRole !== 'firm_admin') {
            get().addToast({
              title:
                s.locale === 'fr'
                  ? 'Approbation refusée (droits insuffisants)'
                  : 'Approval denied (insufficient role)',
              description:
                s.locale === 'fr'
                  ? 'Seul un réviseur ou un administrateur du cabinet peut approuver un dossier.'
                  : 'Only a reviewer or firm administrator can approve a case.',
              tone: 'error',
            });
            return false;
          }
          const caseFindings = s.findings.filter((f) => f.caseId === caseId);
          const missingMandatory = c.checklist.filter(
            (item) => item.mandatory && item.status !== 'provided' && item.status !== 'validated'
          );
          const unresolvedBlocking = caseFindings.filter(
            (f) => f.blocksApproval && f.status !== 'resolved' && f.status !== 'exception_approved'
          );
          if (missingMandatory.length > 0 || unresolvedBlocking.length > 0 || !c.reviewerSignedOff) {
            get().addToast({
              title:
                s.locale === 'fr'
                  ? 'Approbation bloquée par les règles de conformité'
                  : 'Approval blocked by compliance gate',
              description:
                s.locale === 'fr'
                  ? 'Vérifiez les pièces obligatoires, anomalies bloquantes et la signature réviseur.'
                  : 'Resolve mandatory evidence, blocking findings, and reviewer sign-off first.',
              tone: 'error',
            });
            return false;
          }
        }

        const approvalEntry =
          newStatus === 'approved' || newStatus === 'closed' || (c.status === 'closed' && newStatus === 'under_review')
            ? [
                {
                  id: uid('APP'),
                  action:
                    newStatus === 'approved'
                      ? ('approved' as const)
                      : newStatus === 'closed'
                      ? ('closed' as const)
                      : ('reopened' as const),
                  actorId: s.activeUserId,
                  actorName: user?.name || 'Réviseur',
                  actorRole: s.activeRole,
                  timestamp: `${s.demoClockDate}T11:00:00`,
                  comment: comment || `Transition vers ${newStatus}`,
                },
              ]
            : [];

        set((st) => ({
          cases: st.cases.map((item) =>
            item.id === caseId
              ? {
                  ...item,
                  status: newStatus,
                  updatedAt: `${st.demoClockDate}T11:00:00`,
                  approvalHistory: [...approvalEntry, ...item.approvalHistory],
                }
              : item
          ),
        }));

        get().logAudit({
          action: `Changement statut dossier (${c.status} → ${newStatus})`,
          entityType: 'case',
          entityId: caseId,
          previousValue: c.status,
          newValue: newStatus,
          reason: comment,
        });
        get().addToast({
          title:
            s.locale === 'fr'
              ? `Statut du dossier ${caseId} mis à jour`
              : `Case ${caseId} status updated`,
          tone: 'success',
        });
        return true;
      },

      toggleCaseArchive: (caseId) => {
        const c = get().cases.find((x) => x.id === caseId);
        if (!c) return;
        set((st) => ({
          cases: st.cases.map((x) => (x.id === caseId ? { ...x, archived: !x.archived } : x)),
        }));
        get().logAudit({
          action: c.archived ? 'Désarchivage dossier' : 'Archivage dossier',
          entityType: 'case',
          entityId: caseId,
        });
      },

      addCaseNote: (caseId, content) => {
        const s = get();
        const user = s.staff.find((u) => u.id === s.activeUserId);
        const note = {
          id: uid('NOTE'),
          authorId: s.activeUserId,
          authorName: user?.name || 'Collaborateur',
          createdAt: `${s.demoClockDate}T10:15:00`,
          content,
        };
        set((st) => ({
          cases: st.cases.map((c) =>
            c.id === caseId ? { ...c, notes: [note, ...c.notes] } : c
          ),
        }));
        get().logAudit({
          action: 'Ajout note interne dossier',
          entityType: 'case',
          entityId: caseId,
        });
      },

      signOffCaseReviewer: (caseId, comment) => {
        const s = get();
        if (s.activeRole !== 'reviewer' && s.activeRole !== 'firm_admin') {
          get().addToast({
            title:
              s.locale === 'fr'
                ? 'Seul un réviseur habilité peut apposer son visa'
                : 'Only an authorized reviewer can sign off',
            tone: 'error',
          });
          return;
        }
        const user = s.staff.find((u) => u.id === s.activeUserId);
        set((st) => ({
          cases: st.cases.map((c) =>
            c.id === caseId
              ? {
                  ...c,
                  reviewerSignedOff: true,
                  approvalHistory: [
                    {
                      id: uid('SIGN'),
                      action: 'approved',
                      actorId: s.activeUserId,
                      actorName: user?.name || 'Réviseur',
                      actorRole: s.activeRole,
                      timestamp: `${s.demoClockDate}T11:20:00`,
                      comment: comment || 'Visa de révision humaine confirmé (simulé).',
                    },
                    ...c.approvalHistory,
                  ],
                }
              : c
          ),
        }));
        get().logAudit({
          action: 'Visa de révision humaine enregistré',
          entityType: 'case',
          entityId: caseId,
          reason: comment,
        });
        get().addToast({
          title: s.locale === 'fr' ? 'Visa réviseur enregistré' : 'Reviewer sign-off recorded',
          tone: 'success',
        });
      },

      reassignCase: (caseId, handlerId, reviewerId) => {
        set((st) => ({
          cases: st.cases.map((c) =>
            c.id === caseId
              ? { ...c, assignedHandlerId: handlerId, assignedReviewerId: reviewerId }
              : c
          ),
        }));
        get().logAudit({
          action: 'Réaffectation équipe dossier',
          entityType: 'case',
          entityId: caseId,
        });
        get().addToast({
          title: get().locale === 'fr' ? 'Équipe du dossier mise à jour' : 'Case team updated',
          tone: 'success',
        });
      },

      revalidateCase: (caseId) => {
        const s = get();
        const caseRecord = s.cases.find((c) => c.id === caseId);
        if (!caseRecord) return;
        const client = s.clients.find((cl) => cl.id === caseRecord.clientId);
        const caseDocs = s.documents.filter((d) => d.caseId === caseId);
        const existingCaseFindings = s.findings.filter((f) => f.caseId === caseId);

        const outcome = runCaseValidation(
          caseRecord,
          client,
          caseDocs,
          s.rules,
          existingCaseFindings,
          s.demoClockDate
        );

        // Preserve findings from other cases, replace findings for this case
        const otherFindings = s.findings.filter((f) => f.caseId !== caseId);
        set({ findings: [...outcome.findings, ...otherFindings] });
      },

      revalidateAllOrgCases: () => {
        const s = get();
        const orgCases = s.cases.filter((c) => c.orgId === s.activeOrgId);
        let updatedFindings = s.findings.filter((f) => f.orgId !== s.activeOrgId);
        for (const c of orgCases) {
          const client = s.clients.find((cl) => cl.id === c.clientId);
          const caseDocs = s.documents.filter((d) => d.caseId === c.id);
          const prev = s.findings.filter((f) => f.caseId === c.id);
          const outcome = runCaseValidation(c, client, caseDocs, s.rules, prev, s.demoClockDate);
          updatedFindings = [...outcome.findings, ...updatedFindings];
        }
        set({ findings: updatedFindings });
      },

      uploadDocument: (payload) => {
        const s = get();
        const c = s.cases.find((x) => x.id === payload.caseId);
        const user = s.staff.find((u) => u.id === s.activeUserId);

        // Check unsupported format
        const allowedMimes = ['application/pdf', 'image/jpeg', 'image/png'];
        const isUnsupported = !allowedMimes.includes(payload.mimeType);

        // Check duplicate hash within same case (among active documents)
        const existingSameHash = s.documents.find(
          (d) =>
            d.caseId === payload.caseId &&
            d.sha256Hash === payload.sha256Hash &&
            d.status !== 'superseded' &&
            d.status !== 'rejected' &&
            d.id !== payload.replaceDocumentId
        );

        let docStatus: DocumentStatus = 'validated';
        if (payload.simulateQuarantine) docStatus = 'quarantined';
        else if (isUnsupported) docStatus = 'unsupported';
        else if (existingSameHash) docStatus = 'duplicate';

        const docId = uid('DOC');

        // Default fields for unknown upload -> empty manual entry fields (never hallucinate AI values!)
        const defaultManualFields: ExtractedField[] =
          payload.extractedFields ||
          (payload.docType === 'supplier_invoice'
            ? [
                { key: 'supplier_name', labelFr: 'Fournisseur (saisie manuelle)', labelEn: 'Supplier (manual entry)', originalValue: '', currentValue: '', confidence: 0, status: 'missing', sourcePage: 1, corrections: [] },
                { key: 'invoice_ref', labelFr: 'Référence facture', labelEn: 'Invoice Reference', originalValue: '', currentValue: '', confidence: 0, status: 'missing', sourcePage: 1, corrections: [] },
                { key: 'invoice_date', labelFr: 'Date de facture', labelEn: 'Invoice Date', originalValue: '', currentValue: '', confidence: 0, status: 'missing', sourcePage: 1, corrections: [] },
                { key: 'due_date', labelFr: "Date d'échéance", labelEn: 'Due Date', originalValue: '', currentValue: '', confidence: 0, status: 'missing', sourcePage: 1, corrections: [] },
                { key: 'amount_ht', labelFr: 'Montant HT (€)', labelEn: 'Amount HT (€)', originalValue: '', currentValue: '', confidence: 0, status: 'missing', sourcePage: 1, corrections: [] },
                { key: 'vat_rate', labelFr: 'Taux TVA (%)', labelEn: 'VAT Rate (%)', originalValue: '20', currentValue: '20', confidence: 0, status: 'uncertain', sourcePage: 1, corrections: [] },
                { key: 'vat_amount', labelFr: 'Montant TVA (€)', labelEn: 'VAT Amount (€)', originalValue: '', currentValue: '', confidence: 0, status: 'missing', sourcePage: 1, corrections: [] },
                { key: 'amount_ttc', labelFr: 'Montant TTC (€)', labelEn: 'Amount TTC (€)', originalValue: '', currentValue: '', confidence: 0, status: 'missing', sourcePage: 1, corrections: [] },
              ]
            : [
                { key: 'document_title', labelFr: 'Intitulé de pièce (saisie manuelle)', labelEn: 'Document title (manual)', originalValue: payload.fileName, currentValue: payload.fileName, confidence: 0, status: 'uncertain', sourcePage: 1, corrections: [] },
                { key: 'issue_date', labelFr: 'Date du document', labelEn: 'Document Date', originalValue: s.demoClockDate, currentValue: s.demoClockDate, confidence: 0, status: 'uncertain', sourcePage: 1, corrections: [] },
              ]);

        const newDoc: DocumentRecord = {
          id: docId,
          orgId: c?.orgId || s.activeOrgId,
          caseId: payload.caseId,
          clientId: c?.clientId || '',
          fileName: payload.fileName,
          mimeType: payload.mimeType,
          sizeBytes: payload.sizeBytes,
          pages: payload.pages || 1,
          sha256Hash: payload.sha256Hash,
          docType: payload.docType,
          status: docStatus,
          uploadedAt: `${s.demoClockDate}T10:30:00`,
          uploadedBy: user?.name || 'Utilisateur',
          version: 1,
          versions: [
            {
              version: 1,
              fileName: payload.fileName,
              uploadedAt: `${s.demoClockDate}T10:30:00`,
              uploadedBy: user?.name || 'Utilisateur',
              hash: payload.sha256Hash,
              note:
                docStatus === 'duplicate'
                  ? `Doublon identique à ${existingSameHash?.id}`
                  : payload.replaceDocumentId
                  ? `Remplacement de ${payload.replaceDocumentId}`
                  : 'Téléversement local',
            },
          ],
          pipelineStage: docStatus === 'validated' ? 6 : 1,
          isSyntheticKnown: Boolean(payload.isSyntheticKnown),
          previewDataUrl: payload.previewDataUrl,
          extractedFields: defaultManualFields,
          duplicateOfId: existingSameHash?.id,
          quarantineReason: payload.simulateQuarantine
            ? 'Signature suspecte simulée (contrôle antivirus front-end)'
            : undefined,
          modelVersion: payload.isSyntheticKnown
            ? 'DOSSIA-SimExtract v2.4 (Déterministe)'
            : 'Saisie manuelle (upload inconnu)',
        };

        set((st) => {
          // If replacing an existing document, mark old one as superseded (preserving original!)
          let updatedDocs = st.documents.map((d) =>
            payload.replaceDocumentId && d.id === payload.replaceDocumentId
              ? { ...d, status: 'superseded' as DocumentStatus }
              : d
          );
          updatedDocs = [newDoc, ...updatedDocs];

          // Update checklist ONLY if validated (never inflate counts on duplicate/quarantined/unsupported!)
          const updatedCases =
            docStatus === 'validated'
              ? st.cases.map((cs) => {
                  if (cs.id !== payload.caseId) return cs;
                  const nextChecklist = cs.checklist.map((item) => {
                    if (
                      (payload.checklistItemId && item.id === payload.checklistItemId) ||
                      (!payload.checklistItemId &&
                        item.docType === payload.docType &&
                        (item.status === 'missing' ||
                          item.status === 'rejected' ||
                          item.linkedDocumentId === payload.replaceDocumentId))
                    ) {
                      return { ...item, status: 'provided' as const, linkedDocumentId: docId };
                    }
                    return item;
                  });
                  return { ...cs, checklist: nextChecklist, updatedAt: `${st.demoClockDate}T10:30:00` };
                })
              : st.cases;

          return { documents: updatedDocs, cases: updatedCases };
        });

        get().revalidateCase(payload.caseId);

        get().logAudit({
          orgId: c?.orgId || s.activeOrgId,
          action:
            docStatus === 'duplicate'
              ? `Doublon bloqué (SHA-256) : ${payload.fileName}`
              : docStatus === 'quarantined'
              ? `Quarantaine simulée : ${payload.fileName}`
              : `Téléversement document : ${payload.fileName}`,
          entityType: 'document',
          entityId: docId,
          newValue: `Statut: ${docStatus}`,
          ruleOrModelVersion: newDoc.modelVersion,
        });

        if (docStatus === 'duplicate') {
          get().addToast({
            title: s.locale === 'fr' ? 'Doublon détecté — Aucun impact financier' : 'Duplicate detected — No financial inflation',
            description:
              s.locale === 'fr'
                ? `Empreinte identique à ${existingSameHash?.fileName}. Exclu des totaux et anomalies.`
                : `Hash matches ${existingSameHash?.fileName}. Excluded from totals and findings.`,
            tone: 'warning',
          });
        } else if (docStatus === 'quarantined') {
          get().addToast({
            title: s.locale === 'fr' ? 'Document placé en quarantaine (simulé)' : 'Document quarantined (simulated)',
            tone: 'error',
          });
        } else if (docStatus === 'unsupported') {
          get().addToast({
            title: s.locale === 'fr' ? 'Format non supporté' : 'Unsupported file format',
            description: 'PDF, JPEG, PNG uniquement.',
            tone: 'error',
          });
        } else {
          get().addToast({
            title: s.locale === 'fr' ? 'Document importé et revalidé' : 'Document uploaded and revalidated',
            description: payload.fileName,
            tone: 'success',
          });
        }

        return newDoc;
      },

      updateDocumentStatus: (docId, status, reason) => {
        const s = get();
        const doc = s.documents.find((d) => d.id === docId);
        if (!doc) return;
        set((st) => ({
          documents: st.documents.map((d) => (d.id === docId ? { ...d, status } : d)),
          cases: st.cases.map((c) => {
            if (c.id !== doc.caseId) return c;
            return {
              ...c,
              checklist: c.checklist.map((item) =>
                item.linkedDocumentId === docId
                  ? {
                      ...item,
                      status:
                        status === 'rejected'
                          ? 'rejected'
                          : status === 'validated'
                          ? 'validated'
                          : item.status,
                    }
                  : item
              ),
            };
          }),
        }));
        get().revalidateCase(doc.caseId);
        get().logAudit({
          action: `Changement statut document (${doc.status} → ${status})`,
          entityType: 'document',
          entityId: docId,
          previousValue: doc.status,
          newValue: status,
          reason,
        });
      },

      updateDocumentType: (docId, docType) => {
        const doc = get().documents.find((d) => d.id === docId);
        if (!doc) return;
        set((st) => ({
          documents: st.documents.map((d) => (d.id === docId ? { ...d, docType } : d)),
        }));
        get().revalidateCase(doc.caseId);
        get().logAudit({
          action: `Reclassification document vers ${docType}`,
          entityType: 'document',
          entityId: docId,
          previousValue: doc.docType,
          newValue: docType,
        });
      },

      correctExtractedField: (docId, fieldKey, newValue, reason) => {
        const s = get();
        const doc = s.documents.find((d) => d.id === docId);
        if (!doc) return;
        const field = doc.extractedFields.find((f) => f.key === fieldKey);
        if (!field) return;
        const user = s.staff.find((u) => u.id === s.activeUserId);

        const entry = {
          timestamp: `${s.demoClockDate}T11:05:00`,
          actorName: user?.name || 'Réviseur',
          previousValue: field.currentValue,
          newValue,
          reason,
        };

        set((st) => ({
          documents: st.documents.map((d) => {
            if (d.id !== docId) return d;
            return {
              ...d,
              extractedFields: d.extractedFields.map((f) =>
                f.key === fieldKey
                  ? {
                      ...f,
                      currentValue: newValue, // originalValue is strictly preserved!
                      status: 'manually_corrected',
                      confidence: 100,
                      corrections: [entry, ...f.corrections],
                    }
                  : f
              ),
            };
          }),
        }));

        get().revalidateCase(doc.caseId);

        get().logAudit({
          orgId: doc.orgId,
          action: `Correction manuelle champ « ${field.labelFr} » (original préservé)`,
          entityType: 'document',
          entityId: docId,
          previousValue: field.currentValue || '(vide)',
          newValue,
          reason,
          ruleOrModelVersion: doc.modelVersion,
        });

        get().addToast({
          title: s.locale === 'fr' ? 'Champ corrigé et dossier revalidé' : 'Field corrected & case revalidated',
          description: `${field.labelFr} : ${newValue}`,
          tone: 'success',
        });
      },

      addManualExtractedField: (docId, field) => {
        const doc = get().documents.find((d) => d.id === docId);
        if (!doc) return;
        set((st) => ({
          documents: st.documents.map((d) =>
            d.id === docId
              ? { ...d, extractedFields: [...d.extractedFields, { ...field, corrections: [] }] }
              : d
          ),
        }));
        get().revalidateCase(doc.caseId);
      },

      rerunDocumentPipeline: (docId) => {
        const doc = get().documents.find((d) => d.id === docId);
        if (!doc) return;
        set((st) => ({
          documents: st.documents.map((d) => (d.id === docId ? { ...d, pipelineStage: 6 } : d)),
        }));
        get().revalidateCase(doc.caseId);
        get().logAudit({
          action: 'Réexécution pipeline IA simulé + revalidation déterministe',
          entityType: 'document',
          entityId: docId,
          ruleOrModelVersion: doc.modelVersion,
        });
        get().addToast({
          title:
            get().locale === 'fr'
              ? 'Pipeline IA simulé terminé (7/7 étapes)'
              : 'Simulated AI pipeline completed (7/7 stages)',
          tone: 'success',
        });
      },

      updateFindingStatus: (findingId, status, justification) => {
        const s = get();
        const finding = s.findings.find((f) => f.id === findingId);
        if (!finding) return;
        const user = s.staff.find((u) => u.id === s.activeUserId);

        if (status === 'exception_approved') {
          if (s.activeRole !== 'reviewer' && s.activeRole !== 'firm_admin') {
            get().addToast({
              title:
                s.locale === 'fr'
                  ? 'Exception réservée aux réviseurs habilités'
                  : 'Exceptions restricted to authorized reviewers',
              tone: 'error',
            });
            return;
          }
          if (!justification || justification.trim().length < 8) {
            get().addToast({
              title:
                s.locale === 'fr'
                  ? 'Justification écrite obligatoire'
                  : 'Written justification required',
              tone: 'warning',
            });
            return;
          }
        }

        const decision = {
          timestamp: `${s.demoClockDate}T11:15:00`,
          actorName: user?.name || 'Réviseur',
          actorRole: s.activeRole,
          action: status,
          justification,
        };

        set((st) => ({
          findings: st.findings.map((f) =>
            f.id === findingId
              ? {
                  ...f,
                  status,
                  exceptionJustification:
                    status === 'exception_approved' ? justification : f.exceptionJustification,
                  decisionHistory: [decision, ...f.decisionHistory],
                }
              : f
          ),
        }));

        get().logAudit({
          orgId: finding.orgId,
          action: `Décision anomalie ${findingId} → ${status}`,
          entityType: 'finding',
          entityId: findingId,
          previousValue: finding.status,
          newValue: status,
          reason: justification,
          ruleOrModelVersion: `${finding.ruleId} ${finding.ruleVersion}`,
        });

        get().addToast({
          title:
            s.locale === 'fr'
              ? `Anomalie ${findingId} mise à jour`
              : `Finding ${findingId} updated`,
          tone: 'success',
        });
      },

      assignFinding: (findingId, ownerId) => {
        set((st) => ({
          findings: st.findings.map((f) => (f.id === findingId ? { ...f, ownerId } : f)),
        }));
        get().logAudit({
          action: `Affectation anomalie ${findingId}`,
          entityType: 'finding',
          entityId: findingId,
          newValue: ownerId,
        });
      },

      addFindingComment: (findingId, text) => {
        const s = get();
        const user = s.staff.find((u) => u.id === s.activeUserId);
        set((st) => ({
          findings: st.findings.map((f) =>
            f.id === findingId
              ? {
                  ...f,
                  comments: [
                    {
                      id: uid('CMT'),
                      authorName: user?.name || 'Utilisateur',
                      timestamp: `${s.demoClockDate}T11:30:00`,
                      text,
                    },
                    ...f.comments,
                  ],
                }
              : f
          ),
        }));
      },

      saveRule: (rule) => {
        set((st) => {
          const exists = st.rules.some((r) => r.id === rule.id);
          return {
            rules: exists
              ? st.rules.map((r) => (r.id === rule.id ? rule : r))
              : [rule, ...st.rules],
          };
        });
        get().revalidateAllOrgCases();
        get().logAudit({
          action: `Enregistrement règle ${rule.code} (${rule.version})`,
          entityType: 'rule',
          entityId: rule.id,
          ruleOrModelVersion: rule.version,
        });
        get().addToast({
          title:
            get().locale === 'fr'
              ? `Règle ${rule.code} enregistrée et appliquée`
              : `Rule ${rule.code} saved and applied`,
          tone: 'success',
        });
      },

      duplicateRule: (ruleId) => {
        const orig = get().rules.find((r) => r.id === ruleId);
        if (!orig) return;
        const copy: ComplianceRule = {
          ...orig,
          id: uid('RULE'),
          code: `${orig.code}-COPY`,
          nameFr: `${orig.nameFr} (Copie)`,
          nameEn: `${orig.nameEn} (Copy)`,
          version: 'v1.0',
          updatedAt: get().demoClockDate,
        };
        set((st) => ({ rules: [copy, ...st.rules] }));
        get().addToast({
          title: get().locale === 'fr' ? 'Règle dupliquée' : 'Rule duplicated',
          tone: 'info',
        });
      },

      toggleRuleActive: (ruleId) => {
        set((st) => ({
          rules: st.rules.map((r) => (r.id === ruleId ? { ...r, active: !r.active } : r)),
        }));
        get().revalidateAllOrgCases();
        get().logAudit({
          action: 'Activation/Désactivation règle de conformité',
          entityType: 'rule',
          entityId: ruleId,
        });
      },

      saveWorkflow: (wf) => {
        set((st) => {
          const exists = st.workflows.some((w) => w.id === wf.id);
          return {
            workflows: exists
              ? st.workflows.map((w) => (w.id === wf.id ? wf : w))
              : [wf, ...st.workflows],
          };
        });
        get().logAudit({
          action: `Workflow enregistré : ${wf.nameFr}`,
          entityType: 'workflow',
          entityId: wf.id,
          ruleOrModelVersion: wf.version,
        });
        get().addToast({
          title: get().locale === 'fr' ? 'Modèle de workflow sauvegardé' : 'Workflow template saved',
          tone: 'success',
        });
      },

      duplicateWorkflow: (wfId) => {
        const orig = get().workflows.find((w) => w.id === wfId);
        if (!orig) return;
        const copy: WorkflowTemplate = {
          ...orig,
          id: uid('wf').toLowerCase(),
          nameFr: `${orig.nameFr} (Copie)`,
          nameEn: `${orig.nameEn} (Copy)`,
          version: 'v1.0',
        };
        set((st) => ({ workflows: [copy, ...st.workflows] }));
        get().addToast({
          title: get().locale === 'fr' ? 'Workflow dupliqué' : 'Workflow duplicated',
          tone: 'info',
        });
      },

      toggleWorkflowActive: (wfId) => {
        set((st) => ({
          workflows: st.workflows.map((w) => (w.id === wfId ? { ...w, active: !w.active } : w)),
        }));
      },

      createEvidenceRequest: (payload) => {
        const s = get();
        const user = s.staff.find((u) => u.id === s.activeUserId);
        const client = s.clients.find((c) => c.id === payload.clientId);
        const req: EvidenceRequest = {
          id: uid('REQ'),
          orgId: s.activeOrgId,
          caseId: payload.caseId,
          clientId: payload.clientId,
          checklistItemId: payload.checklistItemId,
          title: payload.title,
          description: payload.description,
          docType: payload.docType,
          dueDate: payload.dueDate,
          status: 'pending',
          requestedBy: user?.name || 'Collaborateur',
          createdAt: `${s.demoClockDate}T10:00:00`,
          reminderCount: 0,
        };
        const notif: NotificationItem = {
          id: uid('NOTIF'),
          orgId: s.activeOrgId,
          title: `Demande de pièce envoyée : ${payload.title}`,
          message: `Demande transmise sur le portail client de ${client?.name || 'client'} (échéance ${payload.dueDate}).`,
          type: 'info',
          read: false,
          createdAt: `${s.demoClockDate}T10:00:00`,
          targetRoute: 'client_portal',
          targetId: payload.caseId,
          recipientEmail: client?.contactEmail,
          emailPreviewSubject: `[DOSSIA] Nouvelle pièce demandée — ${payload.caseId}`,
          emailPreviewBody: `Bonjour ${client?.contactName || ''},\n\nLe cabinet sollicite la pièce suivante : ${payload.title}.\n${payload.description}\nÉchéance : ${payload.dueDate}.\n\n(E-mail simulé)`,
        };
        set((st) => ({
          evidenceRequests: [req, ...st.evidenceRequests],
          notifications: [notif, ...st.notifications],
        }));
        get().logAudit({
          action: `Demande de pièce créée : ${payload.title}`,
          entityType: 'evidence_request',
          entityId: req.id,
          newValue: payload.caseId,
        });
        get().addToast({
          title: s.locale === 'fr' ? 'Demande de pièce envoyée au portail client' : 'Evidence request sent to client portal',
          tone: 'success',
        });
        return req;
      },

      submitClientEvidence: (payload) => {
        const s = get();
        const c = s.cases.find((x) => x.id === payload.caseId);
        const req = payload.requestId
          ? s.evidenceRequests.find((r) => r.id === payload.requestId)
          : undefined;

        // Find if replacing a rejected or expired document of the same type
        const existingToReplace =
          payload.docType === 'eligibility_certificate'
            ? s.documents.find(
                (d) =>
                  d.caseId === payload.caseId &&
                  d.docType === 'eligibility_certificate' &&
                  d.status !== 'superseded'
              )
            : undefined;

        const uploaded = get().uploadDocument({
          caseId: payload.caseId,
          fileName: payload.fileName,
          mimeType: payload.mimeType,
          sizeBytes: payload.sizeBytes,
          sha256Hash: payload.sha256Hash,
          docType: payload.docType,
          previewDataUrl: payload.previewDataUrl,
          extractedFields: payload.customFields,
          isSyntheticKnown: Boolean(payload.customFields),
          replaceDocumentId: existingToReplace?.id,
          checklistItemId: payload.checklistItemId || req?.checklistItemId,
        });

        // Update evidence request status & stop reminders + notify firm
        set((st) => ({
          evidenceRequests: st.evidenceRequests.map((r) =>
            (payload.requestId && r.id === payload.requestId) ||
            (!payload.requestId &&
              r.caseId === payload.caseId &&
              r.docType === payload.docType &&
              r.status === 'pending')
              ? { ...r, status: 'submitted', submittedDocumentId: uploaded.id }
              : r
          ),
          cases: st.cases.map((cs) =>
            cs.id === payload.caseId && cs.status === 'awaiting_evidence'
              ? { ...cs, status: 'under_review' }
              : cs
          ),
          notifications: [
            {
              id: uid('NOTIF'),
              orgId: c?.orgId || st.activeOrgId,
              title: `Pièce déposée par le client sur ${payload.caseId}`,
              message: `${payload.fileName} a été soumise via le portail client. Checklist et contrôles mis à jour automatiquement (relances stoppées).`,
              type: 'success',
              read: false,
              createdAt: `${st.demoClockDate}T11:45:00`,
              targetRoute: 'case_detail',
              targetId: payload.caseId,
            },
            ...st.notifications,
          ],
        }));

        get().revalidateCase(payload.caseId);
        return uploaded;
      },

      createTask: (task) => {
        const s = get();
        const newTask: TaskItem = {
          ...task,
          id: uid('TSK'),
          orgId: s.activeOrgId,
          createdAt: `${s.demoClockDate}T09:00:00`,
          comments: [],
        };
        set((st) => ({ tasks: [newTask, ...st.tasks] }));
        get().logAudit({
          action: `Création tâche : ${task.title}`,
          entityType: 'task',
          entityId: newTask.id,
        });
        get().addToast({
          title: s.locale === 'fr' ? 'Tâche créée' : 'Task created',
          tone: 'success',
        });
      },

      updateTaskStatus: (taskId, status) => {
        set((st) => ({
          tasks: st.tasks.map((t) => (t.id === taskId ? { ...t, status } : t)),
        }));
        get().logAudit({
          action: `Statut tâche → ${status}`,
          entityType: 'task',
          entityId: taskId,
        });
      },

      addTaskComment: (taskId, text) => {
        const s = get();
        const user = s.staff.find((u) => u.id === s.activeUserId);
        set((st) => ({
          tasks: st.tasks.map((t) =>
            t.id === taskId
              ? {
                  ...t,
                  comments: [
                    ...t.comments,
                    {
                      id: uid('TC'),
                      author: user?.name || 'Collaborateur',
                      text,
                      timestamp: `${s.demoClockDate}T12:00:00`,
                    },
                  ],
                }
              : t
          ),
        }));
      },

      processRemindersNow: () => {
        const s = get();
        const pendingReqs = s.evidenceRequests.filter(
          (r) => r.orgId === s.activeOrgId && r.status === 'pending'
        );
        const expiredFindings = s.findings.filter(
          (f) =>
            f.orgId === s.activeOrgId &&
            f.category === 'expired_document' &&
            f.status !== 'resolved' &&
            f.status !== 'exception_approved'
        );

        const newNotifs: NotificationItem[] = [];
        pendingReqs.forEach((req) => {
          const client = s.clients.find((c) => c.id === req.clientId);
          newNotifs.push({
            id: uid('REM'),
            orgId: s.activeOrgId,
            title: `Relance automatique simulée — ${req.caseId}`,
            message: `Rappel n°${req.reminderCount + 1} envoyé à ${client?.contactName || 'Client'} pour « ${req.title} ».`,
            type: 'warning',
            read: false,
            createdAt: `${s.demoClockDate}T14:00:00`,
            targetRoute: 'case_detail',
            targetId: req.caseId,
            recipientEmail: client?.contactEmail,
            emailPreviewSubject: `[Rappel DOSSIA] Pièce attendue — ${req.caseId}`,
            emailPreviewBody: `Bonjour ${client?.contactName || ''},\n\nCeci est une relance automatique simulée (n°${req.reminderCount + 1}) concernant la pièce « ${req.title} » (échéance : ${req.dueDate}).\nLes relances s’arrêtent automatiquement dès le dépôt de la pièce sur votre portail.`,
          });
        });

        expiredFindings.slice(0, 3).forEach((f) => {
          newNotifs.push({
            id: uid('REMEXP'),
            orgId: s.activeOrgId,
            title: `Alerte pièce expirée — ${f.caseId}`,
            message: `${f.titleFr} (${f.observedValue}). Renouvellement requis.`,
            type: 'critical',
            read: false,
            createdAt: `${s.demoClockDate}T14:00:00`,
            targetRoute: 'case_detail',
            targetId: f.caseId,
          });
        });

        set((st) => ({
          evidenceRequests: st.evidenceRequests.map((r) =>
            r.orgId === st.activeOrgId && r.status === 'pending'
              ? { ...r, reminderCount: r.reminderCount + 1, lastReminderAt: `${st.demoClockDate}T14:00:00` }
              : r
          ),
          notifications: [...newNotifs, ...st.notifications],
        }));

        get().logAudit({
          action: `Traitement manuel des relances exécuté (${newNotifs.length} notifications générées)`,
          entityType: 'evidence_request',
          entityId: s.activeOrgId,
        });

        get().addToast({
          title:
            s.locale === 'fr'
              ? `${newNotifs.length} relance(s) simulée(s) traitée(s)`
              : `${newNotifs.length} simulated reminder(s) processed`,
          description:
            s.locale === 'fr'
              ? 'Les demandes déjà soumises ont été automatiquement ignorées.'
              : 'Resolved and submitted items were automatically skipped.',
          tone: 'info',
        });

        return newNotifs.length;
      },

      markNotificationRead: (id) =>
        set((st) => ({
          notifications: st.notifications.map((n) => (n.id === id ? { ...n, read: true } : n)),
        })),

      markAllNotificationsRead: () =>
        set((st) => ({
          notifications: st.notifications.map((n) =>
            n.orgId === st.activeOrgId ? { ...n, read: true } : n
          ),
        })),

      inviteStaffMember: ({ name, email, role, title }) => {
        const s = get();
        const member: StaffMember = {
          id: uid('staff').toLowerCase(),
          orgId: s.activeOrgId,
          name,
          email,
          role,
          title,
          active: true,
          mfaEnabled: false,
          emailVerified: false,
          lastActive: `${s.demoClockDate}T09:00:00`,
        };
        set((st) => ({ staff: [...st.staff, member] }));
        get().logAudit({
          action: `Invitation collaborateur simulée : ${name} (${role})`,
          entityType: 'auth',
          entityId: member.id,
          newValue: email,
        });
        get().addToast({
          title: s.locale === 'fr' ? 'Invitation envoyée (simulée)' : 'Invitation sent (simulated)',
          description: email,
          tone: 'success',
        });
      },

      updateStaffMember: (id, patch) => {
        set((st) => ({
          staff: st.staff.map((m) => (m.id === id ? { ...m, ...patch } : m)),
        }));
        get().logAudit({
          action: 'Mise à jour compte collaborateur / rôle',
          entityType: 'auth',
          entityId: id,
          newValue: JSON.stringify(patch),
        });
      },

      updateOrganizationSettings: (orgId, patch) => {
        set((st) => ({
          organizations: st.organizations.map((o) => (o.id === orgId ? { ...o, ...patch } : o)),
        }));
        get().logAudit({
          orgId,
          action: 'Paramètres organisation mis à jour',
          entityType: 'security',
          entityId: orgId,
        });
        get().addToast({
          title: get().locale === 'fr' ? 'Paramètres enregistrés' : 'Settings saved',
          tone: 'success',
        });
      },

      changeSubscriptionPlan: (orgId, plan) => {
        const quotas =
          plan === 'essentiel'
            ? { monthlyPageQuota: 2000, storageQuotaMb: 10000, ht: 290, label: 'Essentiel (Simulé)' }
            : plan === 'cabinet_pro'
            ? { monthlyPageQuota: 5000, storageQuotaMb: 25000, ht: 590, label: 'Cabinet Pro (Simulé)' }
            : { monthlyPageQuota: 15000, storageQuotaMb: 100000, ht: 1290, label: 'Entreprise (Simulé)' };

        const inv: BillingInvoice = {
          id: uid('INV-SIM'),
          orgId,
          period: 'Ajustement Décembre 2026',
          issueDate: get().demoClockDate,
          amountHt: quotas.ht,
          vatAmount: Math.round(quotas.ht * 0.2),
          amountTtc: Math.round(quotas.ht * 1.2),
          status: 'paid',
          planName: quotas.label,
        };

        set((st) => ({
          organizations: st.organizations.map((o) =>
            o.id === orgId
              ? { ...o, plan, monthlyPageQuota: quotas.monthlyPageQuota, storageQuotaMb: quotas.storageQuotaMb }
              : o
          ),
          billingInvoices: [inv, ...st.billingInvoices],
        }));

        get().logAudit({
          orgId,
          action: `Changement forfait simulé → ${plan}`,
          entityType: 'security',
          entityId: orgId,
        });
        get().addToast({
          title: get().locale === 'fr' ? `Forfait basculé vers ${quotas.label}` : `Plan switched to ${quotas.label}`,
          description:
            get().locale === 'fr'
              ? 'Simulation front-end uniquement — aucune facturation réelle.'
              : 'Front-end simulation only — no real billing.',
          tone: 'success',
        });
      },

      requestSupportAccess: (targetOrgId, justification, durationMinutes) => {
        const s = get();
        const org = s.organizations.find((o) => o.id === targetOrgId);
        const user = s.staff.find((u) => u.id === s.activeUserId);
        const req: SupportAccessRequest = {
          id: uid('SUP-ACC'),
          platformAdminId: s.activeUserId,
          platformAdminName: user?.name || 'Admin Plateforme',
          targetOrgId,
          targetOrgName: org?.name || targetOrgId,
          justification,
          status: 'pending',
          requestedAt: `${s.demoClockDate}T10:45:00`,
          durationMinutes,
        };
        set((st) => ({ supportRequests: [req, ...st.supportRequests] }));
        get().logAudit({
          orgId: targetOrgId,
          action: `Demande d’accès support temporaire (${durationMinutes} min)`,
          entityType: 'support_access',
          entityId: req.id,
          reason: justification,
        });
        get().addToast({
          title:
            s.locale === 'fr'
              ? 'Demande d’accès support soumise pour approbation cabinet'
              : 'Support access request submitted for firm approval',
          tone: 'info',
        });
      },

      approveSupportAccess: (requestId) => {
        const s = get();
        const user = s.staff.find((u) => u.id === s.activeUserId);
        const expiresAt = `${s.demoClockDate}T12:00:00`;
        set((st) => ({
          supportRequests: st.supportRequests.map((r) =>
            r.id === requestId
              ? { ...r, status: 'approved', approvedBy: user?.name || 'Administrateur Cabinet', expiresAt }
              : r
          ),
        }));
        get().logAudit({
          action: 'Approbation accès support temporaire',
          entityType: 'support_access',
          entityId: requestId,
          newValue: `Expire à ${expiresAt}`,
        });
        get().addToast({
          title: s.locale === 'fr' ? 'Accès support temporaire accordé et journalisé' : 'Temporary support access granted & logged',
          tone: 'success',
        });
      },

      revokeSupportAccess: (requestId) => {
        set((st) => ({
          supportRequests: st.supportRequests.map((r) =>
            r.id === requestId ? { ...r, status: 'revoked' } : r
          ),
        }));
        get().logAudit({
          action: 'Révocation immédiate accès support',
          entityType: 'support_access',
          entityId: requestId,
        });
        get().addToast({
          title: get().locale === 'fr' ? 'Accès support révoqué' : 'Support access revoked',
          tone: 'warning',
        });
      },

      createDsarRequest: (payload) => {
        const s = get();
        const req: DsarRequest = {
          id: uid('DSAR'),
          orgId: s.activeOrgId,
          ...payload,
          status: 'received',
          receivedAt: s.demoClockDate,
          dueDate: '2027-01-07',
        };
        set((st) => ({ dsarRequests: [req, ...st.dsarRequests] }));
        get().logAudit({
          action: `Nouvelle demande RGPD (${payload.requestType})`,
          entityType: 'security',
          entityId: req.id,
          newValue: payload.subjectEmail,
        });
        get().addToast({
          title: s.locale === 'fr' ? 'Demande exercice de droits enregistrée' : 'DSAR request recorded',
          tone: 'success',
        });
      },

      updateDsarStatus: (id, status) => {
        set((st) => ({
          dsarRequests: st.dsarRequests.map((r) => (r.id === id ? { ...r, status } : r)),
        }));
        get().logAudit({
          action: `Statut demande RGPD → ${status}`,
          entityType: 'security',
          entityId: id,
        });
      },

      toggleOptionalModule: (id, patch) => {
        set((st) => ({
          optionalModules: st.optionalModules.map((m) =>
            m.id === id ? { ...m, enabled: patch?.enabled ?? !m.enabled, ...patch } : m
          ),
        }));
      },

      testOptionalModule: (id) => {
        const s = get();
        set((st) => ({
          optionalModules: st.optionalModules.map((m) =>
            m.id === id
              ? {
                  ...m,
                  lastTestedAt: `${st.demoClockDate}T14:30:00`,
                  lastTestStatus: 'success',
                }
              : m
          ),
        }));
        get().addToast({
          title:
            s.locale === 'fr'
              ? 'Test de connexion simulé réussi (200 OK — Mock)'
              : 'Simulated connection test succeeded (200 OK — Mock)',
          tone: 'success',
        });
      },

      loadDemoVatScenario: () => {
        const { demoCase, demoDocs, demoEvidenceRequest } = buildDemoVatCaseRecords();
        set((st) => ({
          activeOrgId: 'org-horizon',
          activeUserId: st.activeRole === 'external_client' ? 'staff-h-4' : 'staff-h-2',
          activeRole: st.activeRole === 'external_client' ? 'external_client' : 'reviewer',
          demoClockDate: DEFAULT_DEMO_DATE,
          cases: [demoCase, ...st.cases.filter((c) => c.id !== 'DEMO-VAT-001')],
          documents: [...demoDocs, ...st.documents.filter((d) => d.caseId !== 'DEMO-VAT-001')],
          evidenceRequests: [
            demoEvidenceRequest,
            ...st.evidenceRequests.filter((r) => r.caseId !== 'DEMO-VAT-001'),
          ],
          selectedCaseId: 'DEMO-VAT-001',
          selectedDocumentId: 'DOC-DEMO-FAC-001',
          activeRoute: st.activeRole === 'external_client' ? 'client_portal' : 'case_detail',
        }));
        get().revalidateCase('DEMO-VAT-001');
        get().logAudit({
          orgId: 'org-horizon',
          action: 'Chargement / réinitialisation du dossier de démonstration DEMO-VAT-001',
          entityType: 'case',
          entityId: 'DEMO-VAT-001',
          newValue: 'Date de référence 08/12/2026 — 5 anomalies F01–F05',
        });
        get().addToast({
          title:
            get().locale === 'fr'
              ? 'Dossier de démonstration DEMO-VAT-001 chargé'
              : 'Demo case DEMO-VAT-001 loaded',
          description:
            get().locale === 'fr'
              ? '5 anomalies exactes (F01–F05) et 4 contrôles négatifs actifs au 08/12/2026.'
              : '5 exact findings (F01–F05) and 4 negative controls active as of 08/12/2026.',
          tone: 'success',
        });
      },

      resetAllDemoData: () => {
        const fresh = createInitialSeedData();
        set({
          ...fresh,
          activeOrgId: 'org-horizon',
          activeUserId: 'staff-h-2',
          activeRole: 'reviewer',
          activeRoute: 'dashboard',
          selectedCaseId: 'DEMO-VAT-001',
          selectedDocumentId: 'DOC-DEMO-FAC-001',
          demoClockDate: DEFAULT_DEMO_DATE,
        });
        get().addToast({
          title:
            get().locale === 'fr'
              ? 'Toutes les données de démonstration ont été réinitialisées'
              : 'All demo data has been reset',
          tone: 'info',
        });
      },
    }),
    {
      name: 'dossia_saas_state_v1',
      partialize: (state) => ({
        isAuthenticated: state.isAuthenticated,
        locale: state.locale,
        activeOrgId: state.activeOrgId,
        activeUserId: state.activeUserId,
        activeRole: state.activeRole,
        selectedCaseId: state.selectedCaseId,
        selectedDocumentId: state.selectedDocumentId,
        demoClockDate: state.demoClockDate,
        organizations: state.organizations,
        staff: state.staff,
        clients: state.clients,
        cases: state.cases,
        documents: state.documents,
        findings: state.findings,
        rules: state.rules,
        workflows: state.workflows,
        evidenceRequests: state.evidenceRequests,
        tasks: state.tasks,
        notifications: state.notifications,
        auditTrail: state.auditTrail,
        supportRequests: state.supportRequests,
        dsarRequests: state.dsarRequests,
        securityIncidents: state.securityIncidents,
        billingInvoices: state.billingInvoices,
        optionalModules: state.optionalModules,
      }),
    }
  )
);
