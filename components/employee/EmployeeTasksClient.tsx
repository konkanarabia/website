'use client';

import { useState } from 'react';
import { CheckSquare, Loader2, Plus } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

export interface TaskItem {
  _id: string;
  title: string;
  description?: string;
  assignedToUserId: string;
  assignedToName: string;
  assignedByName: string;
  priority: string;
  status: string;
  dueDate?: string;
}

export default function EmployeeTasksClient({
  initialTasks,
  staffOptions,
  canAssignTeam,
}: {
  initialTasks: TaskItem[];
  staffOptions: { id: string; name: string }[];
  canAssignTeam: boolean;
}) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [tasks, setTasks] = useState<TaskItem[]>(initialTasks);
  const [saving, setSaving] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedToUserId: '',
    priority: 'medium',
    dueDate: '',
  });

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await fetch('/api/employee/tasks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error || 'Task creation failed');
      }
      setTasks((prev) => [json.task, ...prev]);
      setFormData({ title: '', description: '', assignedToUserId: '', priority: 'medium', dueDate: '' });
      toast({ title: tr('Task Saved') });
    } catch (err: any) {
      toast({ title: tr('Error'), description: err?.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleStatusChange = async (id: string, status: string) => {
    const res = await fetch(`/api/employee/tasks/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
    const json = await res.json();
    if (res.ok && json.success) {
      setTasks((prev) => prev.map((t) => (t._id === id ? json.task : t)));
      toast({ title: `${tr('Task moved to')} ${tr(status.replace('_', ' '))}` });
    }
  };

  return (
    <div className="space-y-8">
      <form onSubmit={handleCreate} className="bg-white rounded-3xl border border-slate-200/80 shadow-soft p-6 space-y-4">
        <h2 className="text-lg font-serif font-bold text-slate-900 flex items-center gap-2">
          <Plus className="h-4 w-4 text-[#0066a1]" />
          <TranslatedText text={canAssignTeam ? 'Assign or Create Task (Manager / Self)' : 'Create Personal Work Task'} />
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <Input
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder={tr('Task summary *')}
            required
            className="md:col-span-2"
          />
          <select
            value={formData.priority}
            onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
            className="h-10 rounded-md border border-slate-200 px-3 text-sm bg-white"
          >
            <option value="low">{tr('Priority: Low')}</option>
            <option value="medium">{tr('Priority: Medium')}</option>
            <option value="high">{tr('Priority: High')}</option>
          </select>
          <Input
            type="date"
            value={formData.dueDate}
            onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
          />
        </div>
        <div className="flex flex-wrap gap-3">
          {canAssignTeam && staffOptions.length > 0 && (
            <select
              value={formData.assignedToUserId}
              onChange={(e) => setFormData({ ...formData, assignedToUserId: e.target.value })}
              className="h-10 rounded-md border border-slate-200 px-3 text-sm bg-white"
            >
              <option value="">{tr('Assign to Myself')}</option>
              {staffOptions.map((s) => (
                <option key={s.id} value={s.id}>
                  {tr('Assign to:')} {s.name}
                </option>
              ))}
            </select>
          )}
          <Input
            value={formData.description}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder={tr('Details / instructions (optional)')}
            className="flex-1 min-w-[200px]"
          />
          <Button type="submit" disabled={saving} className="bg-[#004e7c] text-white font-bold rounded-xl">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <TranslatedText text="Add Task" />}
          </Button>
        </div>
      </form>

      {tasks.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/80 p-10 text-center space-y-2 text-slate-500">
          <CheckSquare className="h-10 w-10 text-slate-300 mx-auto" />
          <p className="font-semibold text-slate-700"><TranslatedText text="No tasks assigned or created yet." /></p>
        </div>
      ) : (
        <div className="space-y-3">
          {tasks.map((t) => (
            <div key={t._id} className="bg-white rounded-2xl border border-slate-200/80 shadow-soft p-5 flex flex-wrap items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-amber-50 text-amber-800 px-2.5 py-0.5 font-bold uppercase">
                    <TranslatedText text={t.priority} />
                  </span>
                  <span className="text-slate-500">
                    <TranslatedText text="Assigned to:" /> <strong>{t.assignedToName}</strong> {t.dueDate ? `• ${tr('Due')} ${t.dueDate}` : ''}
                  </span>
                </div>
                <h3 className="font-bold text-slate-900">{t.title}</h3>
                {t.description && <p className="text-xs text-slate-600">{t.description}</p>}
              </div>
              <select
                aria-label={`${tr('Status for')} ${t.title}`}
                value={t.status}
                onChange={(e) => handleStatusChange(t._id, e.target.value)}
                className="h-9 rounded-xl border border-slate-200 px-3 text-xs font-bold bg-white"
              >
                <option value="todo">{tr('To Do')}</option>
                <option value="in_progress">{tr('In Progress')}</option>
                <option value="review">{tr('In Review')}</option>
                <option value="done">{tr('Completed')}</option>
              </select>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
