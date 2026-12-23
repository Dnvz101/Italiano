'use client';
import Jt from '../Jt';
import { useStore } from '@/lib/store';
import { useCourse } from '@/lib/nav';
import { roteiro } from '@/lib/course';
import { LEVELS, songFit, userLevel } from '@/lib/level';
import CardList from '../CardList';
import Lyrics from './Lyrics';
import FullLessonCard from '../FullLessonCard';
import SectionTabs, { useSection } from '../SectionTabs';
import Ic from '../icons';
import StudyHeader from '../StudyHeader';
import DayList from '../DayList';
import { FitDot, Head } from '../ui';

export default function SongView() {
  const s = useStore();
  const { lang, course, progress: p, param, go } = useCourse();
  const song = s.songs.find((x) => x.id === param);
  const [tab, setTab] = useSection(['plan', 'lyrics', 'lesson', 'cards'], 'plan');
  if (!song)
    return (
      <>
        <Head onBack={() => go('weeks', { open: 'fav' })} title="Minhas músicas" />
        <p className="mut">Música não encontrada.</p>
      </>
    );

  const a = song.analysis;
  const level = userLevel(course, p, s.profile.settings.level?.[lang]);
  const fit = songFit(song.level, level);
  const studying = (p.songs || []).includes(song.id);
  const ckey = 's:' + song.id;
  const ch = p.checks[ckey] || [];
  const mineSong = song.user_id === s.userId;
  const sugg = (a.suggestions || []).filter((x) => x.title.toLowerCase() !== song.title.toLowerCase());
  // sugestões mais úteis primeiro: as do nível do aluno
  sugg.sort((x, y) => Math.abs(x.level - level) - Math.abs(y.level - level));

  const toggleDay = (i: number) => {
    const next = [...(p.checks[ckey] || Array(7).fill(false))];
    next[i] = !next[i];
    s.updateProgress(lang, (x) => ({
      ...x,
      checks: { ...x.checks, [ckey]: next },
    }));
    if (next[i]) s.markDay();
  };

  return (
    <>
      <Head onBack={() => go('weeks', { open: 'fav' })} title="Minhas músicas" />
      <StudyHeader title={song.title} artist={song.artist} lv={song.level} lang={lang} />

      <SectionTabs
        value={tab}
        onChange={setTab}
        sections={[
          {
            id: 'plan',
            icon: 'calendar',
            label: 'Roteiro',
            badge: studying ? `${ch.filter(Boolean).length}/7` : null,
          },
          { id: 'lyrics', icon: 'documento', label: 'Letra' },
          { id: 'lesson', icon: 'aula', label: 'Aula' },
          { id: 'cards', icon: 'cards', label: 'Cards', badge: a.cards.length },
        ]}
      />

      <div className="stab-body" role="tabpanel" key={tab}>
        {tab === 'plan' && (
          <>
            {(a.about || a.why) && (
              <div className="card">
                {a.about && <p>{a.about}</p>}
                {a.why && (
                  <p className="mut">
                    <b>O que ela treina:</b> {a.why}
                  </p>
                )}
              </div>
            )}
            {studying ? (
              <section className="block">
                <h2 className="h-sec">Roteiro de 7 dias</h2>
                <DayList days={roteiro(course)} checks={ch} onToggle={toggleDay} study={{ song: song.id }} />
                <button className="link undo-start" onClick={() => s.toggleSongStudy(lang, song.id)}>
                  Parar de estudar (tira os cards da revisão)
                </button>
              </section>
            ) : (
              <div className="card">
                <p>Comece para liberar o roteiro de 7 dias e colocar os {a.cards.length} cards na sua revisão.</p>
                <button className="btn" onClick={() => s.toggleSongStudy(lang, song.id)}>
                  Começar a estudar esta música
                </button>
              </div>
            )}
            <div className={`card fit fit-${fit.kind}`}>
              <h3 className="ic-h">
                <FitDot fit={fit} /> {fit.title}
              </h3>
              <p>{fit.text}</p>
              <p className="mut">
                Música: <b>{LEVELS[song.level]}</b> · Você: <b>{LEVELS[level]}</b>
                {a.level_reason && <> · {a.level_reason}</>}
              </p>
              {a.signals && (
                <div style={{ marginTop: 8 }}>
                  {a.signals.speed && <span className="chip">{a.signals.speed}</span>}
                  {a.signals.wpm ? <span className="chip">{a.signals.wpm} palavras/min</span> : null}
                  {a.signals.vocab && <span className="chip">vocabulário {a.signals.vocab}</span>}
                  {a.signals.slang && a.signals.slang !== 'nenhuma' && (
                    <span className="chip">gíria: {a.signals.slang}</span>
                  )}
                  {(a.signals.grammar || []).map((g) => (
                    <span key={g} className="chip">
                      {g}
                    </span>
                  ))}
                </div>
              )}
            </div>
            {a.hunt?.length > 0 && (
              <div className="card">
                <h3>Caça-palavras</h3>
                {a.hunt.map((h) => (
                  <span key={h} className="chip">
                    <Jt text={h} />
                  </span>
                ))}
              </div>
            )}
            {sugg.length > 0 && (
              <div className="card">
                <h3>
                  {fit.kind === 'easy' || fit.kind === 'hard'
                    ? `Que tal esta de ${song.artist}?`
                    : `Mais de ${song.artist}`}
                </h3>
                {sugg.map((x) => {
                  const sq = encodeURIComponent(`${x.artist} ${x.title}`);
                  const f = songFit(x.level, level);
                  return (
                    <div key={x.title} className="vc">
                      <FitDot fit={f} size={32} />
                      <div style={{ flex: 1 }}>
                        <div className="it">{x.title}</div>
                        <div className="mut">
                          {LEVELS[x.level]} · {x.reason}
                        </div>
                        <div className="row" style={{ marginTop: 6 }}>
                          <a
                            className="btn ghost sm"
                            href={`https://www.youtube.com/results?search_query=${sq}`}
                            target="_blank"
                            rel="noopener"
                          >
                            <Ic name="play" size={16} /> Ouvir
                          </a>
                          <button
                            className="btn ghost sm"
                            onClick={() => go('songs', { title: x.title, artist: x.artist })}
                          >
                            <Ic name="plus" size={16} /> Adicionar
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
                <p className="mut">
                  Sugestões da IA: confira no YouTube se a música existe antes de colar a letra.
                </p>
              </div>
            )}
          </>
        )}

        {tab === 'lyrics' && (
          <Lyrics
            key={song.id}
            songKey={'song:' + song.id}
            label={`de ${song.title}`}
            title={song.title}
            artist={song.artist}
            chorusDefault={fit.kind === 'hard'}
          />
        )}

        {tab === 'lesson' && (
          <FullLessonCard
            key={'fl-' + song.id}
            songKey={'song:' + song.id}
            title={song.title}
            artist={song.artist}
            intro={a.lesson ? { title: a.theme, html: a.lesson } : undefined}
            onCards={() => setTab('cards')}
          />
        )}

        {tab === 'cards' && <CardList title="Expressões desta música" cards={a.cards} />}
      </div>

      {mineSong && (
        <button
          className="btn ghost danger"
          onClick={async () => {
            if (!confirm('Apagar esta música, a letra e os cards dela?')) return;
            await s.deleteSong(song.id);
            go('weeks', { open: 'fav' });
          }}
        >
          <Ic name="trash" size={18} /> Apagar música
        </button>
      )}
    </>
  );
}
