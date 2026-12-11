import { NextResponse } from 'next/server';
import { randomBytes } from 'node:crypto';
import dbConnect from '@/lib/mongodb';
import PayrollRecord from '@/lib/models/PayrollRecord';
import User from '@/lib/models/User';
import PortalNotification from '@/lib/models/PortalNotification';
import { requirePortalRoles } from '@/lib/portal-auth';
import { payrollCreateSchema } from '@/lib/employee-validations';
import { recordAuditLog } from '@/lib/audit';

export async function POST(request: Request) {
  try {
    const actor = await requirePortalRoles(['hr', 'admin']);
    const body = await request.json();
    const parsed = payrollCreateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { success: false, error: parsed.error.issues[0]?.message || 'Invalid payroll record' },
        { status: 400 },
      );
    }

    await dbConnect();
    const emp: any = await User.findById(parsed.data.userId).lean();
    if (!emp || !['employee', 'manager', 'hr', 'admin'].includes(emp.role)) {
      return NextResponse.json({ success: false, error: 'Valid employee account not found' }, { status: 404 });
    }

    const netPayINR = Math.max(
      0,
      parsed.data.basicINR + parsed.data.allowancesINR - parsed.data.deductionsINR,
    );
    const payslipRef = `KA-PAY-${parsed.data.monthLabel.replace('-', '')}-${randomBytes(2).toString('hex').toUpperCase()}`;

    const record = await PayrollRecord.create({
      payslipRef,
      userId: String(emp._id),
      employeeName: String(emp.name),
      employeeCode: emp.employeeCode,
      department: emp.department,
      monthLabel: parsed.data.monthLabel,
      basicINR: parsed.data.basicINR,
      allowancesINR: parsed.data.allowancesINR,
      deductionsINR: parsed.data.deductionsINR,
      netPayINR,
      status: parsed.data.status,
      paidDate: parsed.data.paidDate || undefined,
    });

    await PortalNotification.create({
      userId: String(emp._id),
      title: `Payslip Issued (${parsed.data.monthLabel})`,
      message: `Your payslip ${payslipRef} has been published by HR.`,
      href: '/employee/payroll',
    });

    await recordAuditLog({
      actorRole: actor.role,
      actorId: actor.id,
      action: 'CREATE_PAYROLL_RECORD',
      resourceType: 'PayrollRecord',
      resourceId: payslipRef,
      summary: `Issued payslip ${payslipRef} for ${emp.name}`,
    });

    return NextResponse.json({ success: true, record }, { status: 201 });
  } catch (err: any) {
    if (err?.name === 'PortalUnauthorizedError') {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    }
    if (err?.name === 'PortalForbiddenError') {
      return NextResponse.json({ success: false, error: 'Restricted to HR & Admin roles.' }, { status: 403 });
    }
    return NextResponse.json({ success: false, error: 'Payroll creation failed' }, { status: 500 });
  }
}
