import type { Metadata } from 'next';
import Link from 'next/link';
import { CONSENT_VERSION } from '@aen/shared';
import { PageHead, Prose } from '@/components/site/blocks';
import { Notice } from '@/components/ui';
export const metadata: Metadata = { title: 'Notice to parents' };
export default function Page() {
  return <><PageHead title="Notice to parents and guardians"><p>Please read this before you give permission for a child.</p></PageHead><Prose>
    <Notice tone="warn" title="Draft for legal review">Version {CONSENT_VERSION}. The permission process must be checked by a qualified Nigerian lawyer before launch.</Notice>
    <h2>You are giving permission for</h2><ul><li><strong>A learning profile.</strong> A nickname, age band, avatar and a PIN for signing in.</li><li><strong>Progress records.</strong> Lessons opened and finished, answers, and quiz results.</li><li><strong>Project storage.</strong> Stories, games, programs and plans your child makes.</li></ul><p>All three are needed for the service to work, so you cannot choose only some of them.</p>
    <h2>How you give it</h2><p>Only a parent or legal guardian aged 18 or over may sign. We confirm your email address, then ask you to type your name, state your relationship to the child and enter your password. We record the date, the version of this notice and what you agreed to, and we email you a confirmation.</p>
    <h2>What your child will and will not meet</h2><ul><li>Prepared lessons, simulations, blocks and Python that run in the browser.</li><li>No live AI chat, no adverts, no messages from strangers and no public profile.</li><li>The Python and block tools cannot reach the internet from your child’s code.</li></ul>
    <h2>Certificates</h2><p>A certificate shows the display name, the level and the date. Anyone who has its number can check that it is real. Use a nickname if you prefer, or do not share the number.</p>
    <h2>Changing your mind</h2><p>Open <Link href="/parent/settings">Settings</Link> and withdraw permission. Your child’s access stops at once, and the learning records are deleted after 30 days unless you give permission again.</p>
    <h2>Helping your child stay safe</h2><ul><li>Choose a nickname instead of a full name.</li><li>Remind them not to put private details in stories or code.</li><li>Keep your own password to yourself. Your child only needs their explorer name and PIN.</li></ul>
  </Prose></>;
}
