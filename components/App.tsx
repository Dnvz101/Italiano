'use client';
import { scrollToY } from '@/lib/scroll';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useStore, OLD_KEY, importedKey } from '@/lib/store';
import { AppContext, type AppCtx, type View } from '@/lib/nav';
import { getCard, makeQueue } from '@/lib/course';
import { say } from '@/lib/voice';
import type { Session } from '@/lib/types';
import LangPicker from './screens/LangPicker';
import Home from './screens/Home';
import Day from './screens/Day';
import Done from './screens/Done';
import More from './screens/More';
import Songs from './screens/Songs';
import SongView from './screens/Song';
import WeekView from './screens/Week';
import Review from './screens/Review';
import Chat from './screens/Chat';
import Mine from './screens/Mine';
import Method from './screens/Method';
import Settings from './screens/Settings';
import ImportLocal from './screens/ImportLocal';
import Taste from './screens/Taste';
import Explore from './screens/Explore';
import Admin from './screens/Admin';
import Game from './screens/Game';
import { kanaPending } from './KanaPractice';
import Ic, { Flag, type IcName } from './icons';
import { dueList, streak } from '@/lib/course';

const TABS: [View, IcName, string][] = [
  ['home', 'path', 'Trilha'],
  ['review', 'cards', 'Cards'],
  ['chat', 'conversa', 'Conversa'],
  ['game', 'game', 'Jogo'],
  ['more', 'more', 'Mais'],
];
// telas internas acendem a aba de onde elas vêm
const TRAIL: View[] = ['home', 'weeks', 'day', 'done', 'week', 'songs', 'song'];
const tabOf = (v: View): View =>
  TRAIL.includes(v) ? 'home' : ['mine', 'method', 'settings', 'admin', 'taste', 'explore', 'lang', 'more'].includes(v) ? 'more' : v;
// telas de estudo: sem a barra de baixo, para uma coisa de cada vez
const FOCUS: View[] = ['day', 'done', 'week', 'song'];

export default function App() {
  const s = useStore();
  const [view, setView] = useState<View>('home');
  const [param, setParam] = useState<any>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [importOpen, setImportOpen] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(OLD_KEY) && !localStorage.getItem(importedKey(s.userId))) setImportOpen(true);
    } catch {}
  }, [s.userId]);

  const wanted = s.profile.settings.lang;
  const lang = wanted && s.courses[wanted] ? wanted : null;
  const course = lang ? s.courses[lang] : null;
  const progress = lang ? s.progress[lang] : null;
  const phrases = useMemo(() => s.phrases.filter((p) => p.lang === lang), [s.phrases, lang]);
  const songs = useMemo(() => s.songs.filter((x) => x.lang === lang), [s.songs, lang]);
  const dir = s.profile.settings.dir || 'it';

  // celular: a área de conteúdo rola e a barra de baixo fica parada (ver lib/scroll.ts)
  useEffect(() => {
    document.documentElement.classList.add('app-shell');
    return () => document.documentElement.classList.remove('app-shell');
  }, []);

  // cada idioma pode ter sua paleta (o japonês é vermelho)
  useEffect(() => {
    document.documentElement.dataset.lang = lang || '';
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', '#ffffff');
  }, [lang]);

  const go = useCallback((v: View, p: any = null) => {
    setView(v);
    setParam(p);
    scrollToY(0);
  }, []);

  const speak = useCallback(
    (text: string, rate?: number, onEnd?: () => void) => {
      if (course) say(text, course.meta.lang, course.meta.locale, rate, onEnd);
    },
    [course]
  );

  const autoSay = useCallback(
    (ns: Session) => {
      if (dir !== 'audio' || !course || !ns.queue.length || ns.shown) return;
      const c = getCard(course, phrases, ns.queue[0], songs);
      if (c) setTimeout(() => speak(c.it), 150);
    },
    [dir, course, phrases, songs, speak]
  );

  const startReview = useCallback(
    (extra = false) => {
      if (!course || !progress) return;
      const ns = { queue: makeQueue(course, progress, phrases, extra, songs), done: 0, shown: false };
      setSession(ns);
      go('review');
      autoSay(ns);
    },
    [course, progress, phrases, songs, go, autoSay]
  );

  const setLang = useCallback(
    (l: string) => {
      s.setSetting('lang', l);
      setSession(null);
      go('home');
    },
    [s, go]
  );

  const ctx: AppCtx = {
    view,
    param,
    go,
    lang,
    course,
    progress,
    phrases,
    songs,
    dir,
    session,
    setSession,
    startReview,
    autoSay,
    speak,
    setLang,
    closeImport: () => setImportOpen(false),
  };

  const shown: View = importOpen
    ? 'import'
    : view === 'settings'
      ? 'settings'
      : view === 'admin' && s.isAdmin
        ? 'admin'
        : !lang || view === 'lang'
          ? 'lang'
          : view === 'admin'
            ? 'home'
            : view;
  const Screen = {
    lang: LangPicker,
    home: Home,
    weeks: Home,
    day: Day,
    done: Done,
    more: More,
    week: WeekView,
    songs: Songs,
    song: SongView,
    chat: Chat,
    review: Review,
    mine: Mine,
    method: Method,
    settings: Settings,
    import: ImportLocal,
    taste: Taste,
    explore: Explore,
    admin: Admin,
    game: Game,
  }[shown];
  const showNav = lang && shown !== 'lang' && shown !== 'import';

  const active = tabOf(shown);
  const focus = FOCUS.includes(shown) || (shown === 'review' && !!session?.queue.length);
  const { due, fresh } = course && progress ? dueList(course, progress, phrases, songs) : { due: [], fresh: [] };
  const nCards = due.length + Math.min(fresh.length, 10);
  const nDays = streak(s.days);
  const kanaDot = kanaPending(course, progress);
  const tabButtons = TABS.map(([k, ic, l]) => (
    <button
      key={k}
      className={active === k ? 'on' : ''}
      aria-current={active === k ? 'page' : undefined}
      onClick={() => (k === 'review' ? startReview() : go(k))}
    >
      <span className="nav-ic">
        <Ic name={ic} size={26} />
        {k === 'review' && kanaDot > 0 && <i className="tab-dot" aria-label="treino de kana pendente" />}
      </span>
      <span>{l}</span>
    </button>
  ));

  return (
    <AppContext.Provider value={ctx}>
      <div className={`shell ${showNav ? 'with-nav' : ''} ${focus ? 'is-focus' : ''}`}>
        {showNav && (
          <aside className="side" aria-label="Menu">
            <button className="brand" onClick={() => go('home')}>
              Ascolto
            </button>
            <nav className="side-nav">{tabButtons}</nav>
            <div className="side-foot">
              <button onClick={() => go('lang')}>
                <Flag lang={course!.meta.lang} size={28} /> {course?.meta.name}
              </button>
              <button className={shown === 'settings' ? 'on' : ''} onClick={() => go('settings')}>
                <Ic name="gear" size={24} /> Ajustes
              </button>
            </div>
          </aside>
        )}
        <div className={`content ${shown === 'game' && course?.meta.lang === 'it' ? 'game-mode' : ''} ${shown === 'done' ? 'is-done' : ''}`}>
          {(shown === 'home' || shown === 'weeks') && course && (
            <header className="topbar">
              <button className="top-lang" onClick={() => go('lang')} aria-label={`Trocar idioma: ${course.meta.name}`}>
                <Flag lang={course.meta.lang} size={30} /> {course.meta.name}
              </button>
              <span className="top-n gold" title="Dias seguidos">
                <Ic name="fire" size={26} />
                <span className="sr">Dias seguidos: </span>
                {nDays}
              </span>
              <button className="top-n" onClick={() => startReview(!nCards)} aria-label={`${nCards} cards para hoje`}>
                <Ic name="cards" size={26} />
                {nCards}
              </button>
            </header>
          )}
          {s.saveError && <div className="banner">{s.saveError}</div>}
          <main key={shown === 'weeks' ? 'home' : shown}>
            <Screen />
          </main>
        </div>
        {showNav && !focus && <nav className="tabbar">{tabButtons}</nav>}
      </div>
    </AppContext.Provider>
  );
}
