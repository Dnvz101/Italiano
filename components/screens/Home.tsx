'use client';
import { useEffect, useRef } from 'react';
import { KanaToday } from '../KanaPractice';
import { useAccess } from '../Paywall';
import { useStore } from '@/lib/store';
import { useCourse } from '@/lib/nav';
import { currentWeek, roteiro } from '@/lib/course';
import { LEVELS, songFit, userLevel, langPt } from '@/lib/level';
import { isComplete, modules, weekDone } from '@/lib/modules';
import { scrollByY } from '@/lib/scroll';
import { dayIcon, setSection } from '@/lib/dayplan';
import Ic from '../icons';
import { FitDot, Owl, Vinyl } from '../ui';

/** Trilha: a semana atual vira um caminho de 7 dias; embaixo ficam todas as semanas e as suas músicas. */
export default function Home() {
  const s = useStore();
  const { lang, course, progress: p, songs, go, param } = useCourse();
  const acc = useAccess();
  const level = userLevel(course, p, s.profile.settings.level?.[lang]);
  const cur = currentWeek(p);
  const w = course.weeks.find((x) => x.n === cur) || course.weeks[0];
  const listRef = useRef<HTMLDivElement>(null);
  const favRef = useRef<HTMLDivElement>(null);

  // vindo de outra tela ("Minhas músicas" ou um módulo): desce até a lista
  useEffect(() => {
    const el = param?.open === 'fav' ? favRef.current : param?.open ? listRef.current : null;
    if (el) requestAnimationFrame(() => el.scrollIntoView({ block: 'start' }));
  }, [param]);

  const all = s.profile.settings.music || {};
  const mp = all[lang];
  const mine = songs.filter((x) => x.user_id === s.userId);
  const family = songs.filter((x) => x.user_id !== s.userId);
  const have = new Set(songs.map((x) => x.title.toLowerCase()));
  const forYou = (mp?.sugg?.artists || [])
    .flatMap((a) => a.songs.map((x) => ({ ...x, artist: a.name })))
    .filter((x) => !have.has(x.title.toLowerCase()))
    .sort((a, b) => Math.abs(a.level - level - 0.5) - Math.abs(b.level - level - 0.5))
    .filter((x, i, arr) => arr.findIndex((y) => y.artist === x.artist) === i)
    .slice(0, 3);

  const startWeek = (k: number) => {
    if (acc.weekLocked(k, course.weeks)) return go('week', k);
    s.updateProgress(lang, (x) => (x.started.includes(k) ? x : { ...x, started: [...x.started, k] }));
    s.markDay();
    go('home');
  };

  const mods = modules(course);
  const SongRow = ({ song }: { song: (typeof songs)[number] }) => {
    const d = (p.checks['s:' + song.id] || []).filter(Boolean).length;
    const owner = s.members.find((m) => m.id === song.user_id)?.name;
    return (
      <button className="wrow" onClick={() => go('song', song.id)}>
        <FitDot fit={songFit(song.level, level)} size={40} />
        <span className="wrow-t">
          <b>{song.title}</b>
          <span className="mut">
            {song.artist}
            {owner && song.user_id !== s.userId ? `, de ${owner}` : ''}
          </span>
        </span>
        <span className="wrow-s">{(p.songs || []).includes(song.id) ? `${d}/7 dias` : LEVELS[song.level]}</span>
      </button>
    );
  };

  return (
    <>
      <section className="unit">
        <button className="unit-t" onClick={() => go('week', w.n)}>
          <span>
            Semana {w.n}
            {w.kind === 'kana' ? '' : `, ${w.artist}`}
          </span>
          <h1>{w.title}</h1>
        </button>
        <button
          className="unit-b"
          aria-label="Abrir a letra e a aula da semana"
          onClick={() => {
            setSection('lesson');
            go('week', w.n);
          }}
        >
          <Ic name="book" size={32} />
        </button>
      </section>

      <Path key={`${lang}-${w.n}`} onStartNext={startWeek} reveal={!param?.open} />

      {lang === 'ja' && <KanaToday />}

      <div ref={listRef} className="anchor">
        {mods.map((m, mi) => {
          const done = m.weeks.filter((x) => isComplete(p, x.n)).length;
          return (
            <section key={m.key} className="module">
              <div className="module-h">
                <h2>{mods.length > 1 ? `Módulo ${mi + 1}: ${m.name}` : m.name}</h2>
                <span>
                  {done} de {m.weeks.length}
                </span>
              </div>
              {m.weeks.map((x) => {
                const d = weekDone(p, x.n);
                const locked = acc.weekLocked(x.n, course.weeks);
                const now = x.n === cur;
                return (
                  <button key={x.n} className={`wrow ${now ? 'now' : ''} ${d === 7 ? 'done' : ''} ${locked ? 'locked' : ''}`} onClick={() => go('week', x.n)}>
                    <span className="wrow-n" aria-hidden="true">
                      {locked ? <Ic name="lock" size={20} /> : d === 7 ? <Ic name="check" size={20} /> : x.n}
                    </span>
                    <span className="wrow-t">
                      <b>{x.title}</b>
                      <span className="mut">
                        {x.artist}
                        {x.year ? `, ${x.year}` : ''}
                      </span>
                    </span>
                    <span className="wrow-s">
                      {locked ? (acc.tester ? 'conta de teste' : 'bloqueada') : d === 7 ? 'concluída' : p.started.includes(x.n) ? `${d}/7 dias` : x.level}
                    </span>
                  </button>
                );
              })}
            </section>
          );
        })}
      </div>

      <section ref={favRef} className="module anchor">
        <div className="module-h">
          <h2>Minhas músicas</h2>
          <span>{mine.length || ''}</span>
        </div>
        {!mine.length && <p className="mut">Traga uma música que você ama: a IA mede o nível e monta a aula. Seu nível agora: {LEVELS[level]}.</p>}
        {mine.map((x) => (
          <SongRow key={x.id} song={x} />
        ))}
        <button className="btn ghost" onClick={() => go('songs')}>
          <Ic name="musicplus" size={22} /> Adicionar uma música
        </button>
        {family.length > 0 && (
          <>
            <h3 className="sub-h">Da família</h3>
            {family.map((x) => (
              <SongRow key={x.id} song={x} />
            ))}
          </>
        )}
      </section>

      {forYou.length > 0 && (
        <section className="module">
          <div className="module-h">
            <h2>Para você</h2>
            <button className="link" onClick={() => go('taste')}>
              Ver todas
            </button>
          </div>
          {forYou.map((x) => (
            <div key={x.artist + x.title} className="wrow">
              <FitDot fit={songFit(x.level, level)} size={40} />
              <span className="wrow-t">
                <b>{x.title}</b>
                <span className="mut">{x.artist}</span>
              </span>
              <button className="btn sm" onClick={() => go('songs', { title: x.title, artist: x.artist, auto: true })}>
                Estudar
              </button>
            </div>
          ))}
        </section>
      )}

      {!mp?.sugg && !mp?.skipped && (
        <div className="card tint invite">
          <Owl pose="apontando" size={84} />
          <div>
            <h3>Que tipo de música você curte?</h3>
            <p>
              Conte seus artistas favoritos, até os brasileiros, e o app acha músicas em {langPt(lang)} com a mesma vibe.
            </p>
          </div>
          <div className="row">
            <button className="btn" onClick={() => go('taste')}>
              Montar perfil
            </button>
            <button
              className="btn ghost"
              onClick={() => s.setSetting('music', { ...all, [lang]: { genres: [], artists: [], eras: [], ...mp, skipped: true } })}
            >
              Agora não
            </button>
          </div>
        </div>
      )}
    </>
  );
}

const X = [0, -58, 0, 58, 0, -58, 0]; // desvio de cada dia em relação ao centro
const PITCH = 80;
const POP = 142; // espaço do cartão "Começar"

/** O caminho de 7 dias da semana atual. */
function Path({ onStartNext, reveal }: { onStartNext: (n: number) => void; reveal: boolean }) {
  const pop = useRef<HTMLDivElement>(null);
  // dia atual lá embaixo: já abre com o botão "Começar" à vista
  useEffect(() => {
    if (!reveal) return;
    const t = setTimeout(() => {
      const r = pop.current?.getBoundingClientRect();
      const limit = document.querySelector('.tabbar')?.getBoundingClientRect().top || window.innerHeight;
      if (r && r.bottom > limit - 20) scrollByY(r.bottom - limit + 20);
    }, 80);
    return () => clearTimeout(t);
  }, [reveal]);
  const s = useStore();
  const { course, progress: p, go } = useCourse();
  const cur = currentWeek(p);
  const w = course.weeks.find((x) => x.n === cur) || course.weeks[0];
  const plan = w.days || roteiro(course);
  const checks = p.checks[w.n] || [];
  const next = plan.findIndex((_, i) => !checks[i]); // -1 = semana completa
  const at = next < 0 ? plan.length - 1 : next;
  const y = (i: number) => 44 + i * PITCH + (i > at ? POP : 0);
  const height = y(plan.length - 1) + 48 + (next < 0 || at === plan.length - 1 ? POP : 0);
  const seg = (a: number, b: number) => {
    const [xa, xb, ya, yb] = [180 + X[a], 180 + X[b], y(a), y(b)];
    const m = (ya + yb) / 2;
    return `M${xa} ${ya}C${xa} ${m} ${xb} ${m} ${xb} ${yb}`;
  };
  // a coruja fica no vão ao lado do dia 4; se o cartão estiver logo acima, vai para o vão do dia 6
  const owlAt = at === 2 ? 5 : 3;
  const first = (s.profile.name || '').trim().split(/\s+/)[0] || '';
  const hi = `${course.meta.hello}, ${first.charAt(0).toUpperCase() + first.slice(1)}!`;
  const nextWeek = course.weeks.find((x) => x.n === w.n + 1);

  return (
    <div className="path" style={{ height }}>
      <svg width="360" height={height} viewBox={`0 0 360 ${height}`} aria-hidden="true">
        {plan.slice(1).map((_, i) => (
          <path key={i} className={checks[i] && (checks[i + 1] || i + 1 === next) ? 'on' : ''} d={seg(i, i + 1)} />
        ))}
      </svg>
      <div className="path-vinyl" style={{ top: y(1) - 84 }}>
        <Vinyl size={168} spin />
      </div>
      <div className={`path-owl ${X[owlAt] > 0 ? 'left' : 'right'}`} style={{ top: y(owlAt) - 98 }}>
        <span className="path-hi">{hi}</span>
        <Owl size={108} />
      </div>
      {plan.map((d, i) => {
        const done = !!checks[i];
        const now = i === next;
        return (
          <button
            key={i}
            className={`node ${done ? 'done' : ''} ${now ? 'now' : ''}`}
            style={{ top: y(i), left: `calc(50% + ${X[i]}px)` }}
            aria-label={`Dia ${i + 1}, ${d[0]}${done ? ', concluído' : now ? ', próximo' : ''}`}
            onClick={() => go('day', { n: w.n, i })}
          >
            <Ic name={done ? 'check' : dayIcon(i, w)} size={30} />
          </button>
        );
      })}
      <div ref={pop} className="path-pop" style={{ top: y(at) + 54, ['--x' as any]: `${X[at]}px` }}>
        {next >= 0 ? (
          <>
            <div className="path-pop-h">
              <h2>{plan[next][0]}</h2>
              <span>Dia {next + 1} de 7</span>
            </div>
            <button className="btn" onClick={() => go('day', { n: w.n, i: next })}>
              Começar
            </button>
          </>
        ) : (
          <>
            <div className="path-pop-h">
              <h2>{nextWeek ? `Semana ${w.n} completa` : 'Trilha completa'}</h2>
              <span>7 de 7</span>
            </div>
            {nextWeek ? (
              <button className="btn gold" onClick={() => onStartNext(nextWeek.n)}>
                Começar a semana {nextWeek.n}
              </button>
            ) : (
              <button className="btn" onClick={() => go('songs')}>
                Trazer uma música minha
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
