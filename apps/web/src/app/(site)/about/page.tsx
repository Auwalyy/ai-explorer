import type { Metadata } from 'next';
import { brand } from '@aen/shared';
import { Tila } from '@/components/art';
import { FinalCall, PageHead, Prose } from '@/components/site/blocks';
export const metadata: Metadata = { title: 'About' };
export default function Page() {
  return <><PageHead title="A lamp, not a shortcut." art={<Tila className="mx-auto w-44" />}><p>{brand.name} helps children see how AI works, so that they can use it with judgement.</p></PageHead>
    <Prose><p className="text-xl">A fitila is a lamp, in Hausa and in Yoruba. You carry it so that you can see for yourself. That is what we want for children growing up with AI.</p>
      <h2>What we believe</h2><ul><li>Children should make things with technology, not only use it.</li><li>A child who can say “I am not sure that is true” is better protected than one who has been told to stay away.</li><li>Good lessons should work on an ordinary phone and an ordinary connection.</li><li>Examples should feel like home. A lesson about data can start at a tomato stall.</li></ul>
      <h2>What we will not do</h2><ul><li>Put children in an open chat with an AI.</li><li>Use streaks, countdowns or guilt to keep them on the screen.</li><li>Sell information about families, or show adverts to children.</li><li>Pretend that a demonstration is a real AI system.</li></ul></Prose><FinalCall /></>;
}
