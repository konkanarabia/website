'use client';

import { useState } from 'react';
import { Loader2, Plus, ShieldCheck, Trash2, Users } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { createOrUpdateUserAdmin, deleteUserAdmin } from '@/app/actions/admin-hub';
import type { UserRole, AccountStatus } from '@/lib/models/User';
import { TranslatedText } from '@/components/TranslatedText';
import { useTranslate } from '@/hooks/use-translated-string';

interface UserRecord {
  _id: string;
  name: string;
  email: string;
  phone?: string;
  city?: string;
  role: UserRole;
  status: AccountStatus;
  department?: string;
  designation?: string;
  employeeCode?: string;
}

export default function AdminUsersClient({ initialUsers }: { initialUsers: UserRecord[] }) {
  const { toast } = useToast();
  const tr = useTranslate();
  const [users, setUsers] = useState<UserRecord[]>(initialUsers);
  const [filterRole, setFilterRole] = useState<string>('All');
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    phone: '',
    city: '',
    role: 'employee' as UserRole,
    status: 'active' as AccountStatus,
    department: '',
    designation: '',
    employeeCode: '',
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await createOrUpdateUserAdmin({ id: editingId, ...formData });
      if (!res.success) throw new Error(res.error || 'Could not save user');

      toast({
        title: editingId ? tr('Account Updated') : tr('Account Created'),
        description: `${formData.email} (${tr(formData.role)})`,
      });

      if (editingId) {
        setUsers((prev) =>
          prev.map((u) => (u._id === editingId ? { ...u, ...formData } : u)),
        );
      } else {
        setUsers((prev) => [
          {
            _id: res.id || `temp-${Date.now()}`,
            ...formData,
          },
          ...prev,
        ]);
      }

      setEditingId(undefined);
      setFormData({
        name: '',
        email: '',
        password: '',
        phone: '',
        city: '',
        role: 'employee',
        status: 'active',
        department: '',
        designation: '',
        employeeCode: '',
      });
    } catch (err: any) {
      toast({ title: tr('Error'), description: err?.message, variant: 'destructive' });
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (u: UserRecord) => {
    setEditingId(u._id);
    setFormData({
      name: u.name,
      email: u.email,
      password: '',
      phone: u.phone || '',
      city: u.city || '',
      role: u.role,
      status: u.status,
      department: u.department || '',
      designation: u.designation || '',
      employeeCode: u.employeeCode || '',
    });
  };

  const handleDelete = async (id: string) => {
    const res = await deleteUserAdmin(id);
    if (res.success) {
      setUsers((prev) => prev.filter((u) => u._id !== id));
      toast({ title: tr('Account deleted') });
    }
  };

  const filtered =
    filterRole === 'All' ? users : users.filter((u) => u.role === filterRole);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gray-200 pb-4">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            <TranslatedText text="Users, Employees & Role Management" />
          </h1>
          <p className="text-sm text-gray-500">
            <TranslatedText text="Provision Staff / Manager / HR / Customer / Partner accounts and assign RBAC privileges." />
          </p>
        </div>
        <select
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}
          className="h-10 rounded-xl border border-gray-300 px-3 text-sm font-medium bg-white"
        >
          <option value="All">{tr('All Roles')} ({users.length})</option>
          <option value="customer">{tr('Customers')}</option>
          <option value="employee">{tr('Employees')}</option>
          <option value="manager">{tr('Managers')}</option>
          <option value="hr">{tr('HR')}</option>
          <option value="partner">{tr('Partners')}</option>
          <option value="admin">{tr('Administrators')}</option>
        </select>
      </div>

      <div className="bg-blue-50/70 border border-blue-200 rounded-2xl p-4 flex items-start gap-3 text-xs text-blue-950">
        <ShieldCheck className="h-5 w-5 text-blue-700 shrink-0 mt-0.5" />
        <p>
          <strong><TranslatedText text="RBAC Enforcement Summary:" /></strong> <code>customer</code> (<TranslatedText text="Portal bookings/docs/invoices" />), <code>employee</code> (<TranslatedText text="Attendance/Leaves/Own Tasks/Payslips" />), <code>manager</code> (<TranslatedText text="+Leave Approval, Team Tasks & Performance Grading" />), <code>hr</code> (<TranslatedText text="+Payroll Issuance, Departments, Staff Docs & Announcements" />), <code>partner</code> (<TranslatedText text="Vendor Services & Assigned Enquiries" />), <code>admin</code> (<TranslatedText text="Centralized Control" />).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleSave} className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-6 space-y-3">
          <h2 className="text-lg font-bold text-gray-900 flex items-center gap-2">
            <Plus className="h-4 w-4 text-blue-600" />
            <TranslatedText text={editingId ? 'Edit Portal Account' : 'Create User / Staff Account'} />
          </h2>
          <Input value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} placeholder={tr('Full Name *')} required />
          <Input
            type="email"
            value={formData.email}
            onChange={(e) => setFormData({ ...formData, email: e.target.value })}
            placeholder={tr('Email Address *')}
            disabled={Boolean(editingId)}
            required
          />
          <Input
            type="password"
            value={formData.password}
            onChange={(e) => setFormData({ ...formData, password: e.target.value })}
            placeholder={editingId ? tr('New Password (leave blank to keep)') : tr('Password (min 8 chars) *')}
            required={!editingId}
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={formData.role}
              onChange={(e) => setFormData({ ...formData, role: e.target.value as UserRole })}
              className="h-10 rounded-md border border-gray-300 px-3 text-sm bg-white font-semibold"
            >
              <option value="customer">{tr('Role: Customer')}</option>
              <option value="employee">{tr('Role: Employee')}</option>
              <option value="manager">{tr('Role: Manager')}</option>
              <option value="hr">{tr('Role: HR')}</option>
              <option value="partner">{tr('Role: Partner')}</option>
              <option value="admin">{tr('Role: Admin')}</option>
            </select>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as AccountStatus })}
              className="h-10 rounded-md border border-gray-300 px-3 text-sm bg-white font-semibold"
            >
              <option value="active">{tr('Status: Active')}</option>
              <option value="pending">{tr('Status: Pending')}</option>
              <option value="suspended">{tr('Status: Suspended')}</option>
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input value={formData.department} onChange={(e) => setFormData({ ...formData, department: e.target.value })} placeholder={tr('Department (e.g. Tours)')} />
            <Input value={formData.designation} onChange={(e) => setFormData({ ...formData, designation: e.target.value })} placeholder={tr('Designation')} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <Input value={formData.employeeCode} onChange={(e) => setFormData({ ...formData, employeeCode: e.target.value })} placeholder={tr('Staff Code (optional)')} />
            <Input value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} placeholder={tr('Phone (optional)')} />
          </div>
          <div className="flex gap-2 pt-1">
            <Button type="submit" disabled={saving} className="flex-1">
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <TranslatedText text={editingId ? 'Update Account' : 'Create Account'} />}
            </Button>
            {editingId && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setEditingId(undefined);
                  setFormData({
                    name: '',
                    email: '',
                    password: '',
                    phone: '',
                    city: '',
                    role: 'employee',
                    status: 'active',
                    department: '',
                    designation: '',
                    employeeCode: '',
                  });
                }}
              >
                <TranslatedText text="Cancel" />
              </Button>
            )}
          </div>
        </form>

        <div className="lg:col-span-7 space-y-3">
          {filtered.length === 0 ? (
            <div className="bg-white rounded-2xl border border-gray-200 p-8 text-center text-gray-500 text-sm">
              <Users className="h-8 w-8 mx-auto mb-2 text-gray-300" />
              <TranslatedText text="No portal user accounts matching this filter." />
            </div>
          ) : (
            filtered.map((u) => (
              <div key={u._id} className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 text-xs">
                    <span className="rounded-full bg-blue-50 text-blue-700 px-2.5 py-0.5 font-bold uppercase">
                      <TranslatedText text={u.role} />
                    </span>
                    <span className={`rounded-full px-2.5 py-0.5 font-bold uppercase ${u.status === 'active' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'}`}>
                      <TranslatedText text={u.status} />
                    </span>
                    {u.employeeCode && <span className="font-mono text-gray-400">{u.employeeCode}</span>}
                  </div>
                  <p className="font-bold text-gray-900 mt-1">{u.name}</p>
                  <p className="text-xs text-gray-500">{u.email} {u.department ? `• ${u.department}` : ''}</p>
                </div>
                <div className="flex gap-2">
                  <Button size="sm" variant="outline" onClick={() => handleEdit(u)}>
                    <TranslatedText text="Edit" />
                  </Button>
                  <Button size="sm" variant="destructive" onClick={() => handleDelete(u._id)}>
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
