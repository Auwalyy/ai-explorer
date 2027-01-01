'use client';
import { useEffect, useState } from 'react';
import { Square, Volume2 } from 'lucide-react';
import { useT } from '@/lib/i18n';
/** Uses the device's own voice. No text leaves the device through this page. */
export function ReadAloud({ text }: { text: string }) { const t = useT(); return <Speak text={text} listen={t('listen')} stop={t('stop')} />; }
/** For pages where no child is signed in, so the button names are passed in. */
export function Speak({ text, listen, stop }: { text: string; listen: string; stop: string }) {
  const [on, setOn] = useState(false), [can, setCan] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect -- the server cannot know whether this device can speak
  useEffect(() => { setCan('speechSynthesis' in window); return () => window.speechSynthesis?.cancel(); }, []);
  if (!can) return null;
  const go = () => {
    speechSynthesis.cancel();
    if (on) { setOn(false); return; }
    const u = new SpeechSynthesisUtterance(text.replace(/[*`#]/g, ''));
    u.lang = 'en-NG'; u.rate = 0.92; const v = speechSynthesis.getVoices(); u.voice = v.find((x) => x.lang === 'en-NG') ?? v.find((x) => x.lang === 'en-GB') ?? v.find((x) => x.lang.startsWith('en')) ?? null;
    u.onend = u.onerror = () => setOn(false); setOn(true); speechSynthesis.speak(u);
  };
  return <button type="button" onClick={go} className="inline-flex min-h-11 items-center gap-2 rounded-lg bg-tint px-3 font-display font-medium hover:bg-line">{on ? <Square className="size-4" aria-hidden /> : <Volume2 className="size-5" aria-hidden />}{on ? stop : listen}</button>;
}
