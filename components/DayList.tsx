'use client';
import { useCourse } from '@/lib/nav';
import type { Week } from '@/lib/types';
import { dayIcon } from '@/lib/dayplan';
import type { DayRef } from './screens/Day';
import Ic from './icons';

/** Roteiro de 7 dias em lista: tocar no nome abre a atividade; tocar no círculo marca ou desmarca na hora. */
export default function DayList({ days, checks, onToggle, study, week }: { days: [string, string][]; checks: boolean[]; onToggle: (i: number) => void; study: Omit<DayRef, 'i'>; week?: Week }) {
  const { go } = useCourse();
  return (
    <div className="days">
      {days.map((r, i) => (
        <div key={i} className={`day ${checks[i] ? 'done' : ''}`}>
          <button className="day-c" role="checkbox" aria-checked={!!checks[i]} aria-label={`Dia ${i + 1} concluído`} onClick={() => onToggle(i)}>
            <Ic name={checks[i] ? 'check' : dayIcon(i, week)} size={22} />
          </button>
          <button className="day-t" onClick={() => go('day', { ...study, i })}>
            <span className="mut">Dia {i + 1}</span>
            <b>{r[0]}</b>
          </button>
          <Ic name="chevron" size={16} className="chev" />
        </div>
      ))}
    </div>
  );
}
