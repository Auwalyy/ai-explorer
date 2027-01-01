import type { Metadata } from 'next';
import Link from 'next/link';
import { brand } from '@aen/shared';
import { PageHead, Prose } from '@/components/site/blocks';
import { Notice } from '@/components/ui';
export const metadata: Metadata = { title: 'Privacy policy' };
export default function Page() {
  return <><PageHead title="Privacy policy"><p>What we collect, why, and what you can do about it.</p></PageHead><Prose>
    <Notice tone="warn" title="Draft for legal review">This text describes how the product works. A qualified Nigerian data protection lawyer must review it, and the operator’s registered name and address must be added, before launch.</Notice>
    <h2>Who this covers</h2><p>{brand.name} is used by parents, legal guardians, schools, and children aged 9 to 14 on profiles their parents create. Accounts belong to adults. We designed the service around the Nigeria Data Protection Act 2023.</p>
    <h2>What we collect</h2><h3>About parents</h3><ul><li>Name, email address, and a phone number if you choose to give one.</li><li>A scrambled form of your password. We cannot read it.</li><li>Purchases: package, amount, date and reference. Card details go to the payment company and never reach us.</li><li>Messages you send us, and security records such as sign-ins and changes of permission.</li></ul>
    <h3>About children</h3><ul><li>A display name, which should be a nickname, an age band and a drawn avatar.</li><li>Lesson progress, answers, quiz results, projects, achievements and certificates.</li></ul><p>We do not ask for a child’s full name, email address, phone number, school, location, photo or voice.</p>
    <h2>Why we use it</h2><ul><li>To run the lessons, save work and show you progress. For children’s information we rely on your permission.</li><li>To take payment, give receipts and refunds, and keep accounts.</li><li>To keep accounts secure and answer messages.</li></ul><p>We send offers by email only if you opt in. We do not use children’s information for advertising or to build profiles, and we do not sell it.</p>
    <h2>AI and your child’s work</h2><p>AI activities are prepared simulations. What a child types is not sent to an AI company and is not used to train AI.</p>
    <h2>Who helps us run the service</h2><p>We share only what each company needs: hosting, database and file storage, email delivery, and payment processing. Some may process information outside Nigeria, with safeguards the law requires. The list of companies will be published here before launch.</p>
    <h2>How long we keep it</h2><ul><li>Learning records: while the profile exists. If you withdraw permission, they are deleted after 30 days.</li><li>Account: until you delete it. Deletion takes effect 14 days after you ask, so that you can change your mind.</li><li>Payment records: for as long as accounting law requires, without the deleted account’s name or email address.</li><li>Records of permission given and withdrawn: kept as proof.</li></ul>
    <h2>Your choices</h2><p>In <Link href="/parent/settings">Settings</Link> you can correct details, download everything as a file, withdraw permission or ask for deletion. You can also <Link href="/contact?topic=privacy">write to us</Link>, and you may complain to the Nigeria Data Protection Commission.</p>
    <h2>Cookies</h2><p>We use one cookie, which keeps you signed in. We do not use advertising or analytics cookies.</p>
  </Prose></>;
}
