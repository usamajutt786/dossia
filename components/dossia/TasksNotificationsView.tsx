'use client';

import React, { useMemo, useState } from 'react';
import {
  BellRing,
  Calendar,
  Kanban,
  ListChecks,
  Mail,
  Plus,
  X,
} from 'lucide-react';
import { useDossiaStore } from '@/lib/dossia/store';
import { formatDateFR, tr } from '@/lib/dossia/i18n';
import { TaskItem } from '@/lib/dossia/types';

export function TasksNotificationsView() {
  const {
    locale,
    activeOrgId,
    activeUserId,
    demoClockDate,
    tasks,
    cases,
    staff,
    notifications,
    evidenceRequests,
    createTask,
    updateTaskStatus,
    addTaskComment,
    processRemindersNow,
    setDemoClockDate,
    navigate,
  } = useDossiaStore();

  const [view, setView] = useState<'list' | 'kanban' | 'calendar' | 'reminders'>('list');
  const [scope, setScope] = useState<'team' | 'mine'>('team');
  const [createOpen, setCreateOpen] = useState(false);
  const [commentMap, setCommentMap] = useState<Record<string, string>>({});

  const orgStaff = staff.filter(
    (s) => s.orgId === activeOrgId && s.role !== 'external_client' && s.role !== 'platform_admin'
  );
  const orgCases = cases.filter((c) => c.orgId === activeOrgId && !c.archived);

  const [newTask, setNewTask] = useState({
    title: '',
    description: '',
    caseId: orgCases[0]?.id || '',
    assigneeId: orgStaff[0]?.id || activeUserId,
    priority: 'high' as TaskItem['priority'],
    dueDate: '2026-12-16',
  });

  const filteredTasks = useMemo(() => {
    return tasks
      .filter((t) => t.orgId === activeOrgId)
      .filter((t) => (scope === 'mine' ? t.assigneeId === activeUserId : true));
  }, [tasks, activeOrgId, scope, activeUserId]);

  const orgNotifs = notifications.filter((n) => n.orgId === activeOrgId);
  const pendingReqs = evidenceRequests.filter(
    (r) => r.orgId === activeOrgId && r.status === 'pending'
  );

  const statusLabels: Record<TaskItem['status'], { fr: string; en: string }> = {
    todo: { fr: 'À faire', en: 'To Do' },
    in_progress: { fr: 'En cours', en: 'In Progress' },
    blocked: { fr: 'Bloqué', en: 'Blocked' },
    done: { fr: 'Terminé', en: 'Done' },
  };

  // December 2026 Calendar Grid (starts Tuesday Dec 1, 2026)
  const decDays = Array.from({ length: 31 }, (_, i) => {
    const day = String(i + 1).padStart(2, '0');
    return `2026-12-${day}`;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[#172033]">
            {tr(locale, 'Tâches, Échéances & Relances automatisées', 'Tasks, Deadlines & Reminders')}
          </h1>
          <p className="text-sm text-[#64748B]">
            {tr(
              locale,
              'Pilotage collaboratif, calendrier des échéances et moteur de relances simulé piloté par l’horloge de démonstration.',
              'Team task tracking, deadline calendar, and simulated reminder automation driven by the demo clock.'
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => processRemindersNow()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#0D9488] hover:bg-[#0F766E] rounded-lg whitespace-nowrap"
          >
            <BellRing className="w-3.5 h-3.5" />
            {tr(locale, 'Exécuter les relances maintenant', 'Process Reminders Now')}
          </button>
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg whitespace-nowrap"
          >
            <Plus className="w-3.5 h-3.5" />
            {tr(locale, 'Nouvelle tâche', 'New Task')}
          </button>
        </div>
      </div>

      {/* Controls Bar */}
      <div className="bg-white border border-[#E2E8F0] rounded-xl p-3.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-[#F6F8FB] rounded-lg">
          {(
            [
              ['list', tr(locale, 'Liste', 'List'), ListChecks],
              ['kanban', 'Kanban', Kanban],
              ['calendar', tr(locale, 'Calendrier', 'Calendar'), Calendar],
              ['reminders', tr(locale, 'Relances & E-mails', 'Reminders & Emails'), Mail],
            ] as const
          ).map(([id, label, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setView(id)}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                view === id ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2.5 text-xs">
          <div className="flex items-center gap-1 p-1 bg-[#F6F8FB] rounded-lg">
            <button
              type="button"
              onClick={() => setScope('team')}
              className={`px-2.5 py-1 font-semibold rounded ${
                scope === 'team' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              {tr(locale, 'Équipe', 'Team')}
            </button>
            <button
              type="button"
              onClick={() => setScope('mine')}
              className={`px-2.5 py-1 font-semibold rounded ${
                scope === 'mine' ? 'bg-white text-[#172033] shadow-sm' : 'text-[#64748B]'
              }`}
            >
              {tr(locale, 'Mes tâches', 'My Tasks')}
            </button>
          </div>

          <div className="flex items-center gap-1.5">
            <span className="text-[#64748B]">{tr(locale, 'Horloge démo :', 'Demo Clock:')}</span>
            <input
              type="date"
              value={demoClockDate}
              onChange={(e) => setDemoClockDate(e.target.value)}
              className="px-2 py-1 font-mono border border-[#E2E8F0] rounded-md bg-white"
            />
          </div>
        </div>
      </div>

      {/* LIST VIEW */}
      {view === 'list' && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl divide-y divide-[#E2E8F0]">
          {filteredTasks.map((t) => {
            const owner = staff.find((s) => s.id === t.assigneeId);
            const overdue = t.dueDate < demoClockDate && t.status !== 'done';
            return (
              <div key={t.id} className="p-4 space-y-2.5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2 text-xs">
                      <span className="font-mono text-[#64748B]">{t.id}</span>
                      {t.caseId && (
                        <>
                          <span className="text-[#CBD5E1]">·</span>
                          <button
                            type="button"
                            onClick={() => navigate('case_detail', t.caseId)}
                            className="font-mono font-semibold text-[#2563EB] hover:underline"
                          >
                            {t.caseId}
                          </button>
                        </>
                      )}
                      <span className="text-[#CBD5E1]">·</span>
                      <span
                        className={`font-semibold ${
                          t.priority === 'urgent'
                            ? 'text-[#DC2626]'
                            : t.priority === 'high'
                            ? 'text-[#D97706]'
                            : 'text-[#64748B]'
                        }`}
                      >
                        {t.priority}
                      </span>
                    </div>
                    <p className="text-sm font-bold text-[#172033]">{t.title}</p>
                    <p className="text-xs text-[#64748B]">{t.description}</p>
                  </div>

                  <div className="flex items-center gap-2.5 shrink-0 text-xs">
                    <span className="text-[#64748B]">{owner?.name}</span>
                    <span
                      className={`font-mono font-semibold ${
                        overdue ? 'text-[#DC2626]' : 'text-[#172033]'
                      }`}
                    >
                      {formatDateFR(t.dueDate)}
                      {overdue ? ` (${tr(locale, 'En retard', 'Overdue')})` : ''}
                    </span>
                    <select
                      value={t.status}
                      onChange={(e) => updateTaskStatus(t.id, e.target.value as TaskItem['status'])}
                      className="px-2.5 py-1.5 border border-[#E2E8F0] rounded-lg bg-[#F6F8FB] font-semibold"
                    >
                      {(Object.keys(statusLabels) as TaskItem['status'][]).map((st) => (
                        <option key={st} value={st}>
                          {statusLabels[st][locale]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Task quick comment */}
                <div className="flex items-center gap-2 pl-2">
                  <input
                    value={commentMap[t.id] || ''}
                    onChange={(e) => setCommentMap({ ...commentMap, [t.id]: e.target.value })}
                    placeholder={tr(locale, 'Commenter cette tâche...', 'Add comment...')}
                    className="flex-1 max-w-md px-2.5 py-1 text-xs border border-[#E2E8F0] rounded"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!commentMap[t.id]?.trim()) return;
                      addTaskComment(t.id, commentMap[t.id].trim());
                      setCommentMap({ ...commentMap, [t.id]: '' });
                    }}
                    className="px-2.5 py-1 text-xs font-semibold text-[#14263D] border border-[#E2E8F0] rounded hover:bg-[#F6F8FB]"
                  >
                    +
                  </button>
                </div>
                {t.comments.length > 0 && (
                  <div className="pl-2 space-y-1 text-[11px] text-[#64748B]">
                    {t.comments.map((cm) => (
                      <p key={cm.id}>
                        <strong className="text-[#172033]">{cm.author} :</strong> {cm.text}
                      </p>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* KANBAN VIEW */}
      {view === 'kanban' && (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
          {(['todo', 'in_progress', 'blocked', 'done'] as TaskItem['status'][]).map((st) => {
            const items = filteredTasks.filter((t) => t.status === st);
            return (
              <div
                key={st}
                className="bg-[#EEF2F7] border border-[#E2E8F0] rounded-xl p-3 space-y-2.5 min-h-[360px]"
              >
                <div className="flex items-center justify-between px-1">
                  <span className="text-xs font-bold text-[#14263D]">{statusLabels[st][locale]}</span>
                  <span className="font-mono text-xs text-[#64748B]">{items.length}</span>
                </div>
                {items.map((t) => (
                  <div key={t.id} className="bg-white border border-[#E2E8F0] rounded-lg p-3 space-y-2 text-xs">
                    <p className="font-semibold text-[#172033]">{t.title}</p>
                    <div className="flex items-center justify-between text-[11px] text-[#64748B] font-mono">
                      <span>{t.caseId || t.id}</span>
                      <span>{formatDateFR(t.dueDate)}</span>
                    </div>
                    <select
                      value={t.status}
                      onChange={(e) => updateTaskStatus(t.id, e.target.value as TaskItem['status'])}
                      className="w-full text-[11px] border border-[#E2E8F0] rounded px-2 py-1 bg-[#F8FAFC]"
                    >
                      {(Object.keys(statusLabels) as TaskItem['status'][]).map((opt) => (
                        <option key={opt} value={opt}>
                          → {statusLabels[opt][locale]}
                        </option>
                      ))}
                    </select>
                  </div>
                ))}
              </div>
            );
          })}
        </div>
      )}

      {/* CALENDAR VIEW (December 2026) */}
      {view === 'calendar' && (
        <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold text-[#172033]">
              {tr(locale, 'Calendrier des échéances — Décembre 2026', 'Deadlines Calendar — December 2026')}
            </h2>
            <span className="text-xs font-mono text-[#0D9488]">
              {tr(locale, 'Date du jour (démo) : ', 'Demo Today: ')}
              {formatDateFR(demoClockDate)}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-2 text-xs">
            {['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'].map((d) => (
              <div key={d} className="text-center font-semibold text-[#64748B] py-1">
                {d}
              </div>
            ))}
            <div /> {/* Dec 1, 2026 is a Tuesday */}
            {decDays.map((iso) => {
              const dayTasks = filteredTasks.filter((t) => t.dueDate === iso);
              const dayCases = orgCases.filter((c) => c.deadline === iso);
              const isToday = iso === demoClockDate;
              return (
                <div
                  key={iso}
                  className={`min-h-[82px] p-2 rounded-lg border text-[11px] ${
                    isToday
                      ? 'border-[#2563EB] bg-[#2563EB]/5'
                      : 'border-[#E2E8F0] bg-[#F8FAFC]'
                  }`}
                >
                  <p className={`font-mono font-bold ${isToday ? 'text-[#2563EB]' : 'text-[#64748B]'}`}>
                    {iso.slice(8)}
                  </p>
                  <div className="mt-1 space-y-1">
                    {dayCases.slice(0, 2).map((c) => (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => navigate('case_detail', c.id)}
                        className="block w-full text-left truncate font-mono text-[10px] font-semibold text-[#2563EB] hover:underline"
                      >
                        {c.id}
                      </button>
                    ))}
                    {dayTasks.slice(0, 2).map((t) => (
                      <p key={t.id} className="truncate text-[10px] text-[#172033]">
                        • {t.title}
                      </p>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* REMINDERS & SIMULATED EMAIL PREVIEWS */}
      {view === 'reminders' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#172033]">
              {tr(locale, 'Relances actives en attente de résolution', 'Active Reminders Pending Resolution')} ({pendingReqs.length})
            </h2>
            <p className="text-xs text-[#64748B]">
              {tr(
                locale,
                'Les relances s’arrêtent automatiquement dès qu’une pièce demandée est soumise via le portail client.',
                'Reminders automatically stop as soon as requested evidence is submitted via the client portal.'
              )}
            </p>
            <div className="divide-y divide-[#E2E8F0] text-xs">
              {pendingReqs.map((r) => (
                <div key={r.id} className="py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="font-semibold text-[#172033] truncate">{r.title}</p>
                    <p className="text-[11px] text-[#64748B]">
                      {r.caseId} · {tr(locale, 'Échéance ', 'Due ')}
                      {formatDateFR(r.dueDate)}
                    </p>
                  </div>
                  <span className="font-mono font-semibold text-[#D97706] shrink-0">
                    {r.reminderCount} {tr(locale, 'envoi(s)', 'sent')}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#E2E8F0] rounded-xl p-5 space-y-3">
            <h2 className="text-sm font-bold text-[#172033]">
              {tr(locale, 'Journal des e-mails simulés', 'Simulated Email Dispatch Log')}
            </h2>
            <div className="space-y-3 max-h-[420px] overflow-y-auto text-xs">
              {orgNotifs
                .filter((n) => n.emailPreviewSubject)
                .map((n) => (
                  <div key={n.id} className="p-3 bg-[#F6F8FB] border border-[#E2E8F0] rounded-lg space-y-1">
                    <div className="flex justify-between gap-2">
                      <span className="font-bold text-[#172033]">{n.emailPreviewSubject}</span>
                      <span className="font-mono text-[10px] text-[#64748B] shrink-0">
                        {formatDateFR(n.createdAt)}
                      </span>
                    </div>
                    <p className="font-mono text-[11px] text-[#2563EB]">{n.recipientEmail}</p>
                    <p className="text-[#64748B] whitespace-pre-line">{n.emailPreviewBody}</p>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}

      {/* Create Task Modal */}
      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#14263D]/45 p-4">
          <div className="bg-white border border-[#E2E8F0] rounded-xl max-w-md w-full p-6 shadow-xl space-y-4 text-xs">
            <div className="flex items-center justify-between border-b border-[#E2E8F0] pb-3">
              <h3 className="text-base font-bold text-[#172033]">
                {tr(locale, 'Créer une tâche', 'Create Task')}
              </h3>
              <button onClick={() => setCreateOpen(false)} className="text-[#64748B]">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">{tr(locale, 'Titre *', 'Title *')}</label>
                <input
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
                />
              </div>
              <div>
                <label className="block font-semibold mb-1">{tr(locale, 'Dossier lié', 'Linked Case')}</label>
                <select
                  value={newTask.caseId}
                  onChange={(e) => setNewTask({ ...newTask, caseId: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg bg-white"
                >
                  {orgCases.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.id} — {c.title.slice(0, 32)}
                    </option>
                  ))}
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">{tr(locale, 'Assigné à', 'Assignee')}</label>
                  <select
                    value={newTask.assigneeId}
                    onChange={(e) => setNewTask({ ...newTask, assigneeId: e.target.value })}
                    className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg bg-white"
                  >
                    {orgStaff.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold mb-1">{tr(locale, 'Échéance', 'Due Date')}</label>
                  <input
                    type="date"
                    value={newTask.dueDate}
                    onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                    className="w-full px-3 py-2 font-mono border border-[#E2E8F0] rounded-lg"
                  />
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">{tr(locale, 'Description', 'Description')}</label>
                <textarea
                  rows={2}
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  className="w-full px-3 py-2 border border-[#E2E8F0] rounded-lg"
                />
              </div>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setCreateOpen(false)}
                className="px-4 py-2 border border-[#E2E8F0] rounded-lg"
              >
                {tr(locale, 'Annuler', 'Cancel')}
              </button>
              <button
                type="button"
                onClick={() => {
                  if (!newTask.title.trim()) return;
                  createTask({ ...newTask, status: 'todo' });
                  setCreateOpen(false);
                }}
                className="px-4 py-2 font-semibold text-white bg-[#2563EB] rounded-lg"
              >
                {tr(locale, 'Créer', 'Create')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
