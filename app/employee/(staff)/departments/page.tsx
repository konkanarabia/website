import dbConnect from '@/lib/mongodb';
import Department from '@/lib/models/Department';
import { requirePortalRoles } from '@/lib/portal-auth';
import EmployeeDepartmentsClient, { type DepartmentItem } from '@/components/employee/EmployeeDepartmentsClient';
import { TranslatedText } from '@/components/TranslatedText';

const DEFAULT_DEPARTMENTS: DepartmentItem[] = [
  { code: 'EXEC', name: 'Executive & Administration', location: 'Vashi Corporate HQ', description: 'Statutory governance, finance & corporate coordination.' },
  { code: 'HOLIDAYS', name: 'Holidays & International Tours', location: 'Navi Mumbai & Dubai', description: 'Domestic & global package curation, visas and quoting.' },
  { code: 'PEDNECAR', name: 'PedneCar Goa Mobility', location: 'Mapusa, Goa', description: 'Licensed yellow-plate tourist fleet and airport transfer dispatch.' },
  { code: 'HOSPITALITY', name: 'Hotels, Resorts & Culinary', location: 'Konkan & Goa', description: 'Managed stays, resort operations & coastal dining venues.' },
];

export default async function EmployeeDepartmentsPage() {
  const user = await requirePortalRoles(['employee', 'manager', 'hr', 'admin']);
  await dbConnect();
  const docs = await Department.find().sort({ code: 1 }).lean();
  const list = docs.length > 0 ? JSON.parse(JSON.stringify(docs)) : DEFAULT_DEPARTMENTS;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl sm:text-3xl font-serif font-bold text-slate-900">
          <TranslatedText text="Department Management" />
        </h1>
        <p className="text-sm text-slate-600 mt-1">
          <TranslatedText text="View division structures; Managers, HR, and Admins can create or update departments." />
        </p>
      </div>
      <EmployeeDepartmentsClient
        initialDepartments={list}
        canManage={['manager', 'hr', 'admin'].includes(user.role)}
      />
    </div>
  );
}
