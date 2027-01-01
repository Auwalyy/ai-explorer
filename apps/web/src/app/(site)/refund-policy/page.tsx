import type { Metadata } from 'next';
import Link from 'next/link';
import { PageHead, Prose } from '@/components/site/blocks';
import { Notice } from '@/components/ui';
export const metadata: Metadata = { title: 'Refund policy' };
export default function Page() {
  return <><PageHead title="Refund policy"><p>Try the free lessons first. If the course still is not right, here is what to do.</p></PageHead><Prose>
    <Notice tone="warn" title="Draft for review">The 14-day period is a proposal. The business owner and a lawyer must confirm it before launch.</Notice>
    <h2>Within 14 days</h2><p>You can ask for a full refund within 14 days of paying if no more than ten lessons have been finished across the package.</p>
    <h2>At any time</h2><p>We refund in full if you were charged twice, charged the wrong amount, or we could not give you the access you paid for.</p>
    <h2>How to ask</h2><p><Link href="/contact?topic=payment">Send us a message</Link> with your payment reference, which is on your receipt and in your dashboard. We aim to answer within three working days.</p>
    <h2>What happens next</h2><ul><li>The money goes back the way you paid. Banks can take several working days to show it.</li><li>Course and ebook access from that purchase ends. Your child’s work and the free lessons stay.</li></ul>
    <h2>If money left your account but you have no access</h2><p>Wait a few minutes and open <Link href="/parent/purchases">Purchases</Link>. We check unfinished payments automatically. If it still shows as waiting after an hour, send us the reference.</p>
  </Prose></>;
}
