import type { Metadata } from 'next';
import Link from 'next/link';
import { brand } from '@aen/shared';
import { PageHead, Prose } from '@/components/site/blocks';
import { Notice } from '@/components/ui';
export const metadata: Metadata = { title: 'Terms' };
export default function Page() {
  return <><PageHead title="Terms of use"><p>The agreement between you and {brand.name}.</p></PageHead><Prose>
    <Notice tone="warn" title="Draft for legal review">A qualified Nigerian lawyer must review these terms before launch.</Notice>
    <h2>Accounts</h2><p>You must be 18 or over and the parent or legal guardian of any child you add. Keep your password safe, and tell us if you think someone else has used your account.</p>
    <h2>What you buy</h2><p>A package gives full course access to the number of learners it states. You pay once, and access does not expire while we operate the service and the account follows these terms. Packages are for your own family. Schools and centres need a school licence.</p>
    <h2>Prices and payment</h2><p>Prices are in naira and are shown before you pay. Payment is handled by a licensed payment company. Your place is confirmed when that company confirms the payment to us.</p>
    <h2>Refunds</h2><p>See the <Link href="/refund-policy">refund policy</Link>.</p>
    <h2>Your child’s work</h2><p>Projects belong to the person who made them. We store them so that they can be opened again, and we do not publish them.</p>
    <h2>Fair use</h2><ul><li>Do not copy or resell lessons, ebooks or artwork.</li><li>Do not try to break, overload or get around the security of the service.</li><li>Do not enter other people’s private information.</li></ul>
    <h2>What we cannot promise</h2><p>We work to keep the service accurate and available, but it can have faults or pauses. Certificates record completion of our course. They are not an academic or professional qualification. Nothing here removes rights you have under Nigerian consumer law.</p>
    <h2>Ending an account</h2><p>You can delete your account at any time. We may suspend one that breaks these terms, and we will tell you why unless the law prevents it.</p>
    <h2>Independence</h2><p>{brand.name} is an independent product. It is not connected with any other children’s AI course.</p><h2>Law</h2><p>The laws of the Federal Republic of Nigeria apply.</p>
  </Prose></>;
}
