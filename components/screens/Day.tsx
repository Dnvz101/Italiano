'use client';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { useCourse } from '@/lib/nav';
import { roteiro, today } from '@/lib/course';
import { setSection } from '@/lib/dayplan';
import Ic from '../icons';
import Jt from '../Jt';
import { Head, OwlSays, Vinyl } from '../ui';

export type DayRef = { n?: number; song?: string; i: number };

/** Dados comuns de uma semana da trilha ou de uma música própria. */
export function useStudy(ref: DayRef) {
  const s = useStore();
  const { course, progress: p } = useCourse();
  const w = ref.n ? course.weeks.find((x) => x.n === ref.n) : undefined;
  const song = ref.song ? s.songs.find((x) => x.id === ref.song) : undefined;
  const key = ref.song ? 's:' + ref.song : String(ref.n);
  return {
    w,
    title: w?.title || song?.title || '',
    artist: w?.artist || song?.artist || '',
    hunt: w?.hunt || song?.analysis.hunt || [],
    plan: w?.days || roteiro(course),
    kana: w?.kind === 'kana',
    key,
    checks: p.checks[key] || [],
  };
}

/** Atividade do dia: o que fazer, os atalhos certos para fazer e um botão para concluir. */
export default function Day() {
  const s = useStore();
  const { lang, param, go, startReview } = useCourse();
  const ref: DayRef = param;
  const st = useStudy(ref);
  const [min, setMin] = useState(30);
  const { i } = ref;
  const done = !!st.checks[i];
  const [name, text] = st.plan[i];
  const q = encodeURIComponent(`${st.artist} ${st.title}`);
  const passive = !st.kana && i === 3;

  const open = (section: string, mode?: 'shadow' | 'ex') => {
    setSection(section, mode);
    ref.song ? go('song', ref.song) : go('week', ref.n);
  };
  const back = () => (ref.song ? go('song', ref.song) : go('home'));

  const set = (v: boolean) => {
    const next = Array.from({ length: 7 }, (_, k) => (k === i ? v : !!st.checks[k]));
    s.updateProgress(lang, (x) => ({
      ...x,
      checks: { ...x.checks, [st.key]: next },
      imm: v && passive ? { ...x.imm, [today()]: (x.imm[today()] || 0) + min } : x.imm,
    }));
    if (v) {
      s.markDay();
      go('done', { ...ref, min: passive ? min : 0 });
    }
  };

  return (
    <div className="focus">
      <Head
        close
        onBack={back}
        title={
          <div className="seven" role="img" aria-label={`${st.checks.filter(Boolean).length} de 7 dias concluídos`}>
            {st.plan.map((_, k) => (
              <i key={k} className={st.checks[k] ? 'on' : k === i ? 'at' : ''} />
            ))}
          </div>
        }
      />
      <div className="focus-b">
        <div>
          <p className="eyebrow">
            Dia {i + 1} de 7
          </p>
          <h1 className="title">{name}</h1>
        </div>
        <OwlSays>{text}</OwlSays>

        {!st.kana && (
          <section className="card tint player">
            <div className="player-h">
              <Vinyl size={88} />
              <div>
                <h2>{st.title}</h2>
                <p className="mut">{st.artist}</p>
              </div>
            </div>
            <div className="row">
              <a className="btn ghost" href={`https://open.spotify.com/search/${q}`} target="_blank" rel="noopener">
                <Ic name="spotify" size={22} /> Spotify
              </a>
              <a className="btn ghost" href={`https://www.youtube.com/results?search_query=${q}`} target="_blank" rel="noopener">
                <Ic name="yt" size={22} /> YouTube
              </a>
            </div>
          </section>
        )}

        {st.kana && (
          <div className="stack">
            <button className="btn ghost" onClick={() => open('practice')}>
              <Ic name="cards" /> Fazer o treino do dia
            </button>
            <button className="btn ghost" onClick={() => open('letters')}>
              <Ic name="ear" /> Ver e ouvir as letras
            </button>
            <button className="btn ghost" onClick={() => open('lesson')}>
              <Ic name="aula" /> Abrir a aula
            </button>
          </div>
        )}
        {!st.kana && i === 1 && (
          <>
            <button className="btn ghost" onClick={() => open('lyrics', 'ex')}>
              <Ic name="documento" /> Abrir a letra
            </button>
            {st.hunt.length > 0 && (
              <section>
                <h3>Palavras para pegar de ouvido</h3>
                <div className="chips">
                  {st.hunt.map((h) => (
                    <span key={h} className="chip">
                      <Jt text={h} />
                    </span>
                  ))}
                </div>
              </section>
            )}
          </>
        )}
        {!st.kana && i === 2 && (
          <div className="stack">
            <button className="btn ghost" onClick={() => startReview()}>
              <Ic name="cards" /> Estudar os cards
            </button>
            <button className="btn ghost" onClick={() => open('lesson')}>
              <Ic name="aula" /> Abrir a aula
            </button>
          </div>
        )}
        {passive && !done && (
          <section>
            <div className="split">
              <h3>Quanto você ouviu?</h3>
              <span className="mut">entra na sua imersão</span>
            </div>
            <div className="opts" role="radiogroup" aria-label="Minutos ouvidos">
              {[10, 20, 30].map((m) => (
                <button key={m} role="radio" aria-checked={m === min} className={m === min ? 'on' : ''} onClick={() => setMin(m)}>
                  {m} min
                </button>
              ))}
            </div>
          </section>
        )}
        {!st.kana && i === 4 && (
          <button className="btn ghost" onClick={() => open('lyrics', 'shadow')}>
            <Ic name="stage" /> Treinar linha por linha
          </button>
        )}
        {!st.kana && i === 5 && (
          <button className="btn ghost" onClick={() => go('mine')}>
            <Ic name="note" /> Anotar a minha frase
          </button>
        )}
      </div>
      <footer className="focus-f">
        {done ? (
          <div className="row">
            <button className="btn ghost" onClick={() => set(false)}>
              Desmarcar
            </button>
            <button className="btn" onClick={back}>
              Voltar
            </button>
          </div>
        ) : (
          <button className="btn lg" onClick={() => set(true)}>
            Concluir o dia {i + 1}
          </button>
        )}
      </footer>
    </div>
  );
}
