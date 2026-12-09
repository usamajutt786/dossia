'use client';

import React, { useSyncExternalStore } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { useDossiaStore } from '@/lib/dossia/store';
import { AuthPortal } from '@/components/dossia/AuthPortal';
import { AppShell } from '@/components/dossia/AppShell';
import { DashboardView } from '@/components/dossia/DashboardView';
import { ClientsView } from '@/components/dossia/ClientsView';
import { CasesView } from '@/components/dossia/CasesView';
import { CaseDetailView } from '@/components/dossia/CaseDetailView';
import { DocumentsView } from '@/components/dossia/DocumentsView';
import { DocumentIntelligenceView } from '@/components/dossia/DocumentIntelligenceView';
import { ComplianceView } from '@/components/dossia/ComplianceView';
import { FinancialExposureView } from '@/components/dossia/FinancialExposureView';
import { WorkflowBuilderView } from '@/components/dossia/WorkflowBuilderView';
import { ValidationQueueView } from '@/components/dossia/ValidationQueueView';
import { ClientPortalView } from '@/components/dossia/ClientPortalView';
import { TasksNotificationsView } from '@/components/dossia/TasksNotificationsView';
import { ReportsAuditView } from '@/components/dossia/ReportsAuditView';
import { SecurityGdprView } from '@/components/dossia/SecurityGdprView';
import { SubscriptionPlatformView } from '@/components/dossia/SubscriptionPlatformView';
import { SettingsView } from '@/components/dossia/SettingsView';
import { AiAccuracyView } from '@/components/dossia/AiAccuracyView';
import { ArchitectureCostView } from '@/components/dossia/ArchitectureCostView';
import { OptionalModulesView } from '@/components/dossia/OptionalModulesView';
import { DemoCenterView } from '@/components/dossia/DemoCenterView';

const emptySubscribe = () => () => {};

export default function DossiaApplication() {
  const { isAuthenticated, activeRoute, activeRole } = useDossiaStore();
  const hydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#F6F8FB] flex items-center justify-center">
        <div className="flex items-center gap-3 text-sm font-semibold text-[#14263D]">
          <div className="w-8 h-8 rounded-lg bg-[#2563EB] text-white flex items-center justify-center font-bold">
            D
          </div>
          <span>Chargement de DOSSIA…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <AuthPortal />;
  }

  const renderActiveView = () => {
    // Enforce strict external client isolation on all routes except client_portal & demo_center
    if (
      activeRole === 'external_client' &&
      activeRoute !== 'client_portal' &&
      activeRoute !== 'demo_center'
    ) {
      return <ClientPortalView />;
    }

    switch (activeRoute) {
      case 'dashboard':
        return <DashboardView />;
      case 'clients':
        return <ClientsView />;
      case 'cases':
        return <CasesView />;
      case 'case_detail':
        return <CaseDetailView />;
      case 'documents':
        return <DocumentsView />;
      case 'intelligence':
        return <DocumentIntelligenceView />;
      case 'compliance':
        return <ComplianceView />;
      case 'exposure':
        return <FinancialExposureView />;
      case 'workflows':
        return <WorkflowBuilderView />;
      case 'validation_queue':
        return <ValidationQueueView />;
      case 'client_portal':
        return <ClientPortalView />;
      case 'tasks':
        return <TasksNotificationsView />;
      case 'reports':
        return <ReportsAuditView />;
      case 'security_gdpr':
        return <SecurityGdprView />;
      case 'subscription':
        return <SubscriptionPlatformView mode="subscription" />;
      case 'platform_admin':
        return <SubscriptionPlatformView mode="platform_admin" />;
      case 'settings':
        return <SettingsView />;
      case 'ai_accuracy':
        return <AiAccuracyView />;
      case 'architecture':
        return <ArchitectureCostView />;
      case 'optional_modules':
        return <OptionalModulesView />;
      case 'demo_center':
        return <DemoCenterView />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <AppShell>
      <AnimatePresence mode="wait">
        <motion.div
          key={activeRoute}
          initial={{ opacity: 0, y: 4 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.14, ease: [0.16, 1, 0.3, 1] }}
        >
          {renderActiveView()}
        </motion.div>
      </AnimatePresence>
    </AppShell>
  );
}
