'use client';
import Link from 'next/link';
import { useState } from 'react';
import { formatDateTime, formatNaira } from '@aen/shared';
import { Act, Head, List, useCan } from '@/components/admin/shell';
import { Notice, Pill } from '@/components/ui';
import { api, refresh } from '@/lib/api';
interface P { _id: string; reference: string; product: { name: string }; amountKobo: number; status: string; provider: string; createdAt: string; parent: { name: string; email: string } | null }
const S: Record<string, [string, string]> = { paid: ['Paid', 'palm'], pending: ['Waiting', 'marigold'], failed: ['Not completed', 'zobo'], review: ['Needs checking', 'marigold'], refunding: ['Refund started', 'adire'], refunded: ['Refunded', 'adire'] };
export default function Page() { const can = useCan(), [m, setM] = useState(''); return <><Head title="Payments" action={can('payments:refund') ? <Act run={async () => { const r = await api<Record<string, number>>('/admin/payments-reconcile', { method: 'POST' }); setM(`Checked with the payment company. ${Object.entries(r).map(([k, v]) => `${k}: ${v}`).join(', ')}.`); await refresh('/admin/payments'); }}>Check waiting payments</Act> : undefined} />{m && <Notice className="mb-4">{m}</Notice>}<List<P> path="/admin/payments" caption="Payments" search="Reference or email" filters={{ name: 'status', options: Object.entries(S).map(([k, v]) => [k, v[0]]) }} id={(p) => p._id} cols={() => [{ head: 'Reference', cell: (p) => <Link className="font-mono underline" href={`/admin/payments/${p.reference}`}>{p.reference}</Link> }, { head: 'Parent', cell: (p) => p.parent?.email ?? 'Deleted account' }, { head: 'Package', cell: (p) => p.product.name }, { head: 'Amount', right: true, cell: (p) => formatNaira(p.amountKobo) }, { head: 'Status', cell: (p) => <Pill colour={S[p.status]?.[1] ?? 'adire'}>{S[p.status]?.[0] ?? p.status}</Pill> }, { head: 'Started', cell: (p) => formatDateTime(p.createdAt) }]} /></>; }
