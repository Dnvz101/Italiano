'use client';
import { useApp } from '@/lib/nav';
import Ic from './icons';

export default function Spk({ text, slow = false, big = false }: { text: string; slow?: boolean; big?: boolean }) {
  const { speak } = useApp();
  return (
    <button
      className={`spk ${slow ? 'slow' : ''} ${big ? 'big' : ''}`}
      aria-label={slow ? 'Ouvir devagar' : 'Ouvir'}
      onClick={(e) => {
        e.stopPropagation();
        speak(text, slow ? 0.6 : undefined);
      }}
    >
      {slow ? 'Devagar' : <Ic name="speaker" size={big ? 24 : 20} />}
    </button>
  );
}
