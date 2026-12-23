'use client';
import Paywall, { useAccess } from '../Paywall';
import Jt from '../Jt';
import { useStore } from '@/lib/store';
import { useCourse } from '@/lib/nav';
import { currentWeek, roteiro } from '@/lib/course';
import CardList from '../CardList';
import { moduleOfWeek, modules } from '@/lib/modules';
import Lyrics from './Lyrics';
import FullLessonCard from '../FullLessonCard';
import SectionTabs, { useSection } from '../SectionTabs';
import Ic from '../icons';
import StudyHeader from '../StudyHeader';
import DayList from '../DayList';
import { Head } from '../ui';
import Alphabet from '../Alphabet';
import { KanaDeckPanel } from '../KanaPractice';
import { deckIds, type Deck } from '@/lib/jdecks';

export default function WeekView() {
  const s = useStore();
  const { lang, course, progress: p, param, go } = useCourse();
  const w = course.weeks.find((x) => x.n === param) || course.weeks[0];
  const st = p.started.includes(w.n);
  const ch = p.checks[w.n] || [];
  const mods = modules(course);
  const mod = moduleOfWeek(course, w.n);
  const modIdx = mods.findIndex((m) => m.key === mod?.key);
  const idx = course.weeks.findIndex((x) => x.n === w.n);
  const prev = course.weeks[idx - 1];
  const next = course.weeks[idx + 1];
  const kana = w.kind === 'kana';
  const [tab, setTab] = useSection(kana ? ['plan', 'letters', 'lesson', 'practice'] : ['plan', 'lyrics', 'lesson', 'cards'], 'plan');
  const acc = useAccess();
  const locked = acc.weekLocked(w.n, course.weeks);
  // japonês: as músicas começam depois do hiragana e do katakana
  const kanaLeft = course.weeks.filter((x) => x.kind === 'kana' && x.n < w.n && (p.checks[x.n] || []).filter(Boolean).length < 7);

  const cur = currentWeek(p);
  const startWeek = () => {
    // evita pular semanas sem querer
    if (
      w.n > cur + 1 &&
      !confirm(`Você está na semana ${cur}. Quer mesmo começar a semana ${w.n}? Ela passa a ser a sua semana atual.`)
    )
      return;
    if (
      !kana &&
      kanaLeft.length &&
      !confirm(`O ideal é terminar ${kanaLeft.map((x) => x.title.split(' · ')[1] || x.title).join(' e ')} antes das músicas: é ${kanaLeft.length > 1 ? 'com eles' : 'com ele'} que você vai ler as letras. Começar mesmo assim?`)
    )
      return;
    s.updateProgress(lang, (x) => (x.started.includes(w.n) ? x : { ...x, started: [...x.started, w.n] }));
    s.markDay();
  };
  // começou sem querer: tira a semana da lista (a atual volta a ser a anterior)
  const undoStart = () => {
    const rest = p.started.filter((n) => n !== w.n);
    if (!rest.length) return;
    const back = Math.max(...rest);
    if (!confirm(`Desfazer o início da semana ${w.n}? Sua semana atual volta a ser a ${back}.`)) return;
    s.updateProgress(lang, (x) => {
      const checks = { ...x.checks };
      delete checks[w.n];
      return { ...x, started: x.started.filter((n) => n !== w.n), checks };
    });
    go('week', back);
  };
  const toggleDay = (i: number) => {
    const next = [...(p.checks[w.n] || Array(7).fill(false))];
    next[i] = !next[i];
    s.updateProgress(lang, (x) => ({
      ...x,
      checks: { ...x.checks, [w.n]: next },
    }));
    if (next[i]) s.markDay();
  };

  return (
    <>
      <Head
        onBack={() => go('home')}
        title={
          <>
            Semana {w.n}
            {mods.length > 1 && <span className="mut"> Módulo {modIdx + 1}</span>}
          </>
        }
      />
      <StudyHeader title={w.title} artist={w.artist} year={w.year} lv={w.lv} lang={lang} links={!kana} />

      {locked ? (
        <div className="locked-wrap">
          <div className="locked-preview" aria-hidden="true">
            <CardList title="Expressões da semana" cards={w.cards.slice(0, 4)} />
          </div>
          {acc.tester ? (
            <Paywall
              onClose={() => go('home')}
              title={`A semana ${w.n} ainda não faz parte da conta de teste`}
              text={`Na conta de teste ficam abertas as ${s.limits.tester_weeks} primeiras semanas de música de cada idioma.`}
            />
          ) : (
            <Paywall
              onClose={() => go('home')}
              title={`A semana ${w.n} faz parte do plano apoiador`}
              text={`No plano grátis ficam liberadas as ${s.limits.free_weeks} primeiras semanas de cada idioma.`}
            />
          )}
        </div>
      ) : (
      <>
      <SectionTabs
        value={tab}
        onChange={setTab}
        sections={[
          {
            id: 'plan',
            icon: 'calendar',
            label: 'Roteiro',
            badge: st ? `${ch.filter(Boolean).length}/7` : null,
          },
          ...(kana
            ? [
                { id: 'letters', icon: 'documento' as const, label: 'Letras' },
                { id: 'lesson', icon: 'aula' as const, label: 'Aula' },
                { id: 'practice', icon: 'cards' as const, label: 'Praticar', badge: deckIds(w.deck as Deck).length },
              ]
            : [
                { id: 'lyrics', icon: 'documento' as const, label: 'Letra' },
                { id: 'lesson', icon: 'aula' as const, label: 'Aula' },
                { id: 'cards', icon: 'cards' as const, label: 'Cards', badge: w.cards.length },
              ]),
        ]}
      />

      <div className="stab-body" role="tabpanel" key={tab}>
        {tab === 'plan' && (
          <>
            <div className="card">
              <p>{w.about}</p>
              <p className="mut">
                <b>{kana ? 'Por que antes das músicas:' : 'Por que esta música:'}</b> {w.why}
              </p>
            </div>
            {st ? (
              <section className="block">
                <h2 className="h-sec">Roteiro da semana</h2>
                <DayList days={w.days || roteiro(course)} checks={ch} onToggle={toggleDay} study={{ n: w.n }} week={w} />
                {p.started.length > 1 && (
                  <button className="link undo-start" onClick={undoStart}>
                    Comecei esta semana sem querer: desfazer
                  </button>
                )}
              </section>
            ) : (
              <div className="card tint">
                <p>Comece a semana para liberar o roteiro e colocar os cards na sua revisão.</p>
                <button className="btn" onClick={startWeek}>
                  Começar a semana {w.n}
                </button>
              </div>
            )}
            {w.hunt.length > 0 && (
            <div className="card">
              <h3>Caça-palavras</h3>
              <p className="mut">
                Palavras para pegar de ouvido nesta música:
              </p>
              {w.hunt.map((h) => (
                <span key={h} className="chip">
                  <Jt text={h} />
                </span>
              ))}
              <p className="mut">
                Pegou uma frase inteira? Anote na aba <b>Frases</b> com o que entendeu. Ela vira card seu.
              </p>
            </div>
            )}
          </>
        )}

        {tab === 'lyrics' && (
          <Lyrics
            key={`${lang}-${w.n}`}
            songKey={'w' + w.n}
            label={`da semana ${w.n}`}
            title={w.title}
            artist={w.artist}
          />
        )}

        {tab === 'lesson' && (
          <FullLessonCard
            key={`fl-${lang}-${w.n}`}
            songKey={'w' + w.n}
            title={w.title}
            artist={w.artist}
            intro={{ title: w.theme, html: w.lesson }}
            onlyIntro={kana}
            onCards={() => setTab('cards')}
          />
        )}

        {tab === 'cards' && !kana && <CardList title="Expressões da semana" cards={w.cards} />}
        {tab === 'letters' && kana && (
          <div className="card">
            <Alphabet only={w.deck === 'kk' ? 1 : 0} />
          </div>
        )}
        {tab === 'practice' && kana && <KanaDeckPanel deck={w.deck as Deck} started={st} />}
      </div>
      </>
      )}

      <div className="pager">
        {prev ? (
          <button className="pager-btn" onClick={() => go('week', prev.n)}>
            <span className="mut">
              <Ic name="back" size={14} /> Semana {prev.n}
            </span>
            <b>{prev.title}</b>
          </button>
        ) : (
          <span />
        )}
        {next && (
          <button className="pager-btn next" onClick={() => go('week', next.n)}>
            <span className="mut">
              Semana {next.n} <Ic name="arrow" size={14} />
            </span>
            <b>{next.title}</b>
          </button>
        )}
      </div>
    </>
  );
}
