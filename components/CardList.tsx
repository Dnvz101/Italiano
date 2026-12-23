'use client';
import type { Card } from '@/lib/types';
import Spk from './Spk';
import Jt from './Jt';
import Ic from './icons';
import { useApp } from '@/lib/nav';

export default function CardList({ title, cards }: { title: string; cards: Card[] }) {
  const { speak } = useApp();
  return (
    <div className="card">
      <h3>{title}</h3>
      {cards.map((c, i) => (
        <div key={i} className="vc">
          <Spk text={c[0]} />
          <div>
            <div className="it">
              <Jt text={c[0]} ro />
            </div>
            <div className="mut">{c[1]}</div>
            {c[2] && (
              <button className="vc-ex" onClick={() => speak(c[2])} aria-label={`Ouvir: ${c[2]}`}>
                <Ic name="speaker" size={16} />
                <span>
                  <Jt text={c[2]} ro />
                  <span className="mut">{c[3]}</span>
                </span>
              </button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
