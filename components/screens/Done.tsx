'use client';
import { useStore } from '@/lib/store';
import { useCourse } from '@/lib/nav';
import { dueList, streak } from '@/lib/course';
import Ic from '../icons';
import { Owl, Vinyl } from '../ui';
import { useStudy, type DayRef } from './Day';

/** Comemoração do dia concluído. */
export default function Done() {
  const s = useStore();
  const { course, progress: p, phrases, songs, param, go, startReview } = useCourse();
  const ref: DayRef & { min?: number } = param;
  const st = useStudy(ref);
  const n = st.checks.filter(Boolean).length;
  const left = 7 - n;
  const { due, fresh } = dueList(course, p, phrases, songs);
  const cards = due.length + Math.min(fresh.length, 10);
  const days = streak(s.days);
  return (
    <div className="focus done">
      <div className="focus-b">
        <div className="done-art">
          <Vinyl size={280} />
          <Owl pose="feliz" size={196} alt="Coruja comemorando" />
        </div>
        <div>
          <h1>{left ? `Dia ${ref.i + 1} concluído` : 'Semana completa'}</h1>
          <p>{left ? `${left === 1 ? 'Falta 1 dia' : `Faltam ${left} dias`} para fechar ${st.title}.` : `Você fechou os 7 dias de ${st.title}.`}</p>
        </div>
        <div className="done-stats">
          <div>
            <Ic name="fire" size={34} className="gold" />
            <span>
              <b>{days}</b> {days === 1 ? 'dia seguido' : 'dias seguidos'}
            </span>
          </div>
          {ref.min ? (
            <div>
              <Ic name="fones" size={34} />
              <span>
                <b>{ref.min}</b> min de escuta
              </span>
            </div>
          ) : (
            <div>
              <Ic name="calendar" size={34} />
              <span>
                <b>{n}/7</b> {st.kana ? 'da semana' : 'da música'}
              </span>
            </div>
          )}
        </div>
      </div>
      <footer className="focus-f">
        {cards > 0 && (
          <button className="btn gold lg" onClick={() => startReview()}>
            Revisar {cards} {cards === 1 ? 'card' : 'cards'}
          </button>
        )}
        <button className={cards > 0 ? 'btn plain' : 'btn gold lg'} onClick={() => (ref.song ? go('song', ref.song) : go('home'))}>
          {ref.song ? 'Voltar para a música' : 'Voltar para a trilha'}
        </button>
      </footer>
    </div>
  );
}
