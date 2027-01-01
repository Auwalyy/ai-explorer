'use client';
import { useState } from 'react';
import { Plus } from 'lucide-react';
import { formatDateTime, STAFF_ROLES, type StaffRole } from '@aen/shared';
import { Act, FormDialog, Head, Table } from '@/components/admin/shell';
import { say } from '@/components/admin/schema-form';
import { useStaff } from '@/components/guard';
import { Button, Failed, Field, inputClass, Loading, Pill } from '@/components/ui';
import { api, useApi } from '@/lib/api';
interface U { _id: string; name: string; email: string; role: StaffRole; status: string; lastLoginAt?: string }
const ABOUT: Record<StaffRole, string> = { super_admin: 'Everything, including staff and settings', curriculum_admin: 'Lessons, quizzes, media and ebooks', support_admin: 'Parents, students and support', finance_admin: 'Payments, refunds, products and coupons' };
export default function Page() {
  const me = useStaff(), { data, error, mutate } = useApi<{ items: U[] }>('/admin/staff'), [n, setN] = useState<{ name: string; email: string; role: StaffRole } | null>(null);
  if (error && !data) return <Failed error={error} retry={() => void mutate()} />;
  if (!data) return <Loading />;
  const patch = (id: string, body: object) => api(`/admin/staff/${id}`, { method: 'PATCH', body }).then(() => mutate());
  return <><Head title="Staff" action={<Button small onClick={() => setN({ name: '', email: '', role: 'support_admin' })}><Plus className="size-4" aria-hidden />Add staff</Button>}>Changing a role or status signs that person out.</Head><Table caption="Staff" rows={data.items} id={(u) => u._id} cols={[{ head: 'Name', cell: (u) => <>{u.name}<br /><span className="text-base text-muted">{u.email}</span></> }, { head: 'Role', cell: (u) => <span title={ABOUT[u.role]}>{say(u.role)}</span> }, { head: 'Last sign-in', cell: (u) => u.lastLoginAt ? formatDateTime(u.lastLoginAt) : 'Never' }, { head: 'Status', cell: (u) => <Pill colour={u.status === 'active' ? 'palm' : 'zobo'}>{u.status}</Pill> }, { head: 'Change', cell: (u) => u._id === me.id ? 'This is you' : <span className="flex flex-wrap gap-2">{STAFF_ROLES.filter((r) => r !== u.role).map((r) => <Act key={r} confirm={`Change ${u.name} to ${say(r)}?`} run={() => patch(u._id, { role: r })}>{say(r)}</Act>)}<Act look={u.status === 'active' ? 'danger' : 'quiet'} confirm={`${u.status === 'active' ? 'Suspend' : 'Reopen'} ${u.name}’s account?`} run={() => patch(u._id, { status: u.status === 'active' ? 'suspended' : 'active' })}>{u.status === 'active' ? 'Suspend' : 'Reopen'}</Act></span> }]} />
    <FormDialog open={!!n} title="Add staff" submit="Send invitation" onClose={() => setN(null)} save={async () => { await api('/admin/staff', { body: n }); await mutate(); }}>{n && <><Field label="Name"><input className={inputClass} value={n.name} onChange={(e) => setN({ ...n, name: e.target.value })} /></Field><Field label="Work email" hint="They get a link to choose a password. It works for 48 hours."><input type="email" className={inputClass} value={n.email} onChange={(e) => setN({ ...n, email: e.target.value })} /></Field><Field label="Role" hint={ABOUT[n.role]}><select className={inputClass} value={n.role} onChange={(e) => setN({ ...n, role: e.target.value as StaffRole })}>{STAFF_ROLES.map((r) => <option key={r} value={r}>{say(r)}</option>)}</select></Field></>}</FormDialog></>;
}
