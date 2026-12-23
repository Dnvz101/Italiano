'use client';
import { useRef, useState } from 'react';
import { useStore } from '@/lib/store';
import { useCourse } from '@/lib/nav';
import Spk from './Spk';
import Jt from './Jt';
import AiProgress from './AiProgress';
import Ic from './icons';
import { Owl } from './ui';
import { furiHtml } from '@/lib/kana';
import { requestLesson } from '@/lib/lesson';
import TutorChat from './TutorChat';

type Intro = { title: string; html: string };

/**
 * Aula da música, um passo por vez: tema, trechos comentados (A.M.E.), sons e curiosidades.
 * A aula completa é uma chamada de IA, salva para a família.
 */
export default function FullLessonCard({
  songKey,
  title,
  artist,
  intro,
  onlyIntro = false,
  onCards,
}: {
  songKey: string;
  title: string;
  artist: string;
  intro?: Intro; // tema da semana (texto do curso)
  onlyIntro?: boolean; // semanas de kana: só o texto
  onCards?: () => void;
}) {
  const s = useStore();
  const { lang } = useCourse();
  const row = s.lyrics[`${lang}:${songKey}`];
  const course = /^w\d+$/.test(songKey); // semana do curso (pode ser compartilhada)
  const shared = course ? s.shared[`${lang}:${songKey}`]?.lesson : null;
  const lesson = row?.lesson || shared;
  const [pub, setPub] = useState<'idle' | 'busy' | 'ok'>('idle');
  const publish = async (l = row?.lesson) => {
    if (!l || !course || !s.isAdmin) return;
    setPub('busy');
    setPub((await s.publishShared(lang, songKey, { lesson: l, lines: row?.lines })) ? 'ok' : 'idle');
    // publica a letra + tradução + aula de uma vez
  };
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [tutor, setTutor] = useState<{ line: string; translation: string; tip: string } | null>(null);

  const posKey = `ascolto-lesson:${lang}:${songKey}`;
  const [at, setAt] = useState(() => {
    try {
      return +(localStorage.getItem(posKey) || 0) || 0;
    } catch {
      return 0;
    }
  });
  const top = useRef<HTMLDivElement>(null);
  const goto = (i: number) => {
    setAt(i);
    try {
      localStorage.setItem(posKey, String(i));
    } catch {}
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: 'start' }));
  };

  const introCard = intro && (
    <section className="lesson">
      <h2 className="l-line">
        <Jt text={intro.title} />
      </h2>
      <div dangerouslySetInnerHTML={{ __html: furiHtml(intro.html) }} />
    </section>
  );

  const generate = async () => {
    if (!row || busy) return;
    if (lesson && !confirm('Gerar a aula de novo? A atual será substituída.')) return;
    setBusy(true);
    setErr('');
    try {
      const l = await requestLesson(lang, title, artist, row.lines.map((x) => x.t));
      await s.setLyricLesson(row.id, l);
      goto(0);
    } catch (e: any) {
      setErr(e.message);
    }
    setBusy(false);
  };

  if (onlyIntro) return <>{introCard}</>;

  if (!row && !lesson)
    return (
      <>
        {introCard}
        <div className="card tint cta">
          <Owl pose="idle" size={92} />
          <div>
            <h3>Quer a aula completa?</h3>
            <p>Busque ou cole a letra na aba Letra. Ela libera os trechos comentados, os sons e as curiosidades desta música.</p>
          </div>
        </div>
      </>
    );

  const steps = ['Lendo a letra…', 'Escolhendo os melhores trechos…', 'Comentando os versos…', 'Separando os sons difíceis…', 'Buscando curiosidades…'];
  if (!lesson)
    return (
      <>
        {introCard}
        <div className="card tint cta">
          <Owl pose="apontando" size={92} />
          <div>
            <h3>Aula completa</h3>
            <p>Versos comentados, os sons difíceis da música e curiosidades. Fica salva para a família toda.</p>
          </div>
          <button className="btn" onClick={generate} disabled={busy}>
            <Ic name="sparkle" size={20} /> {busy ? 'Preparando a aula…' : 'Gerar aula completa'}
          </button>
          {busy && <AiProgress expectedMs={25000} steps={steps} />}
          {err && (
            <p className="err" role="alert">
              {err}
            </p>
          )}
        </div>
      </>
    );

  // passos: tema → trechos → sons → curiosidades
  const pages: { kind: 'intro' | 'exc' | 'sounds' | 'trivia'; i?: number }[] = [
    ...(intro ? [{ kind: 'intro' as const }] : []),
    ...lesson.excerpts.map((_, i) => ({ kind: 'exc' as const, i })),
    ...(lesson.sounds.length ? [{ kind: 'sounds' as const }] : []),
    ...(lesson.trivia.length ? [{ kind: 'trivia' as const }] : []),
  ];
  const cur = Math.min(at, pages.length - 1);
  const pg = pages[cur];
  const e = pg.kind === 'exc' ? lesson.excerpts[pg.i!] : null;
  const name = pg.kind === 'intro' ? 'Tema da semana' : pg.kind === 'exc' ? `Trecho ${pg.i! + 1} de ${lesson.excerpts.length}` : pg.kind === 'sounds' ? 'Sons desta música' : 'Curiosidades';

  return (
    <div className="lesson-w" ref={top}>
      <div className="l-bar">
        <div className="steps" role="img" aria-label={`Passo ${cur + 1} de ${pages.length}`}>
          {pages.map((_, i) => (
            <i key={i} className={i <= cur ? 'on' : ''} />
          ))}
        </div>
        <span>{name}</span>
      </div>

      {pg.kind === 'intro' && introCard}

      {e && (
        <article className="exc" key={cur}>
          <header className="exc-h">
            <div>
              <h2 className="l-line">
                <Jt text={e.line} ro />
              </h2>
              <p className="mut">{e.translation}</p>
            </div>
            <Spk text={e.line} big />
            <Spk text={e.line} slow />
          </header>
          <section className="ame">
            <b aria-hidden="true">A</b>
            <div>
              <h3>Associe</h3>
              <p>{e.association}</p>
            </div>
          </section>
          <section className="ame m">
            <b aria-hidden="true">M</b>
            <div>
              <h3>Memorize</h3>
              <p>{e.memorize}</p>
              <button className="btn tutor-btn" onClick={() => setTutor({ line: e.line, translation: e.translation, tip: e.memorize })}>
                <Owl size={42} /> Me explica
              </button>
            </div>
          </section>
          <section className="ame">
            <b aria-hidden="true">E</b>
            <div>
              <h3>Expanda</h3>
              {e.expand.map(([it, pt], j) => (
                <div key={j} className="exp">
                  <Spk text={it} />
                  <span>
                    <b>
                      <Jt text={it} ro />
                    </b>
                    <span className="mut">{pt}</span>
                  </span>
                </div>
              ))}
            </div>
          </section>
        </article>
      )}

      {pg.kind === 'sounds' && (
        <section>
          {lesson.sounds.map((x, i) => (
            <div key={i} className="snd">
              <span className="snd-k">{x.sound}</span>
              <div>
                <p>{x.how}</p>
                <div className="chips">
                  {x.examples.map((w) => (
                    <SoundChip key={w} w={w} />
                  ))}
                </div>
              </div>
            </div>
          ))}
        </section>
      )}

      {pg.kind === 'trivia' && (
        <section className="trivia">
          <Owl pose="falando" size={104} />
          <ul>
            {lesson.trivia.map((t, i) => (
              <li key={i}>{t}</li>
            ))}
          </ul>
          <p className="mut">Geradas por IA: confira antes de contar por aí.</p>
        </section>
      )}

      <div className="l-nav">
        {cur > 0 && (
          <button className="btn ghost" onClick={() => goto(cur - 1)} aria-label="Voltar um passo">
            <Ic name="back" size={20} />
          </button>
        )}
        {cur < pages.length - 1 ? (
          <button className="btn" onClick={() => goto(cur + 1)}>
            {pages[cur + 1].kind === 'exc' ? 'Próximo trecho' : pages[cur + 1].kind === 'sounds' ? 'Ver os sons' : 'Ver as curiosidades'}
          </button>
        ) : (
          <button className="btn gold" onClick={() => (onCards ? onCards() : goto(0))}>
            {onCards ? 'Ver os cards' : 'Voltar ao começo'}
          </button>
        )}
      </div>

      <div className="redo">
        {row && (!shared || s.isAdmin) && (
          <button className="btn ghost sm" onClick={generate} disabled={busy}>
            <Ic name="repeat" size={16} /> {busy ? 'Refazendo…' : 'Refazer aula'}
          </button>
        )}
        {s.isAdmin && course && row?.lesson && (
          <button className="btn ghost sm" onClick={() => publish()} disabled={pub === 'busy'}>
            <Ic name={pub === 'ok' ? 'check' : 'upload'} size={16} />{' '}
            {pub === 'ok' ? 'Publicado para todos' : pub === 'busy' ? 'Publicando…' : shared ? 'Publicar de novo para todos' : 'Publicar para todos'}
          </button>
        )}
        {busy && <AiProgress expectedMs={25000} steps={steps} />}
        {err && (
          <span className="err" role="alert">
            {err}
          </span>
        )}
      </div>
      {tutor && <TutorChat lang={lang} ctx={tutor} onClose={() => setTutor(null)} />}
    </div>
  );
}

/** Palavra de exemplo de um som: tocar fala devagar. */
function SoundChip({ w }: { w: string }) {
  const { speak } = useCourse();
  return (
    <button className="chip tap" onClick={() => speak(w, 0.6)} aria-label={`Ouvir ${w} devagar`}>
      <Ic name="speaker" size={16} /> <Jt text={w} />
    </button>
  );
}
