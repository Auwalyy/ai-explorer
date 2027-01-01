/** Plain helpers, kept out of the browser-only component files so server pages can call them. */
export const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');
export const TONES = { marigold: { bar: 'bg-lamp', soft: 'bg-lamp-soft', text: 'text-lamp-ink', solid: 'bg-lamp text-ink' }, zobo: { bar: 'bg-zobo', soft: 'bg-zobo-soft', text: 'text-zobo', solid: 'bg-zobo text-white' }, palm: { bar: 'bg-palm', soft: 'bg-palm-soft', text: 'text-palm', solid: 'bg-palm text-white' }, adire: { bar: 'bg-adire', soft: 'bg-adire-soft', text: 'text-adire', solid: 'bg-adire text-white' } } as const;
export type Tone = keyof typeof TONES;
export const tone = (c: string | undefined) => TONES[(c ?? 'adire') as Tone] ?? TONES.adire;
