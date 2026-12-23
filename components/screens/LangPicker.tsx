'use client';
import { useStore } from '@/lib/store';
import { useApp } from '@/lib/nav';
import Ic, { Flag } from '../icons';
import { Head, Owl } from '../ui';
import { currentWeek, learnedCount, blankProgress } from '@/lib/course';

export default function LangPicker() {
  const s = useStore();
  const { setLang, lang, go } = useApp();
  const list = Object.values(s.courses).sort((a, b) => a.sort - b.sort);
  return (
    <>
      {lang && <Head onBack={() => go('home')} title="Idiomas" />}
      <div className="hello">
        <Owl pose="feliz" size={132} />
        <h1 className="title">Qual idioma hoje?</h1>
      </div>
      <p className="mut center">
        Olá, <b>{s.profile.name}</b>. Cada idioma tem seu próprio progresso.
      </p>
      {list.map((c) => {
        const p = s.progress[c.lang] || blankProgress();
        return (
          <button key={c.lang} className="langcard" onClick={() => setLang(c.lang)}>
            <Flag lang={c.meta.lang} size={52} />
            <span className="t">
              <b>{c.meta.name}</b>
              <span className="mut">
                Semana {currentWeek(p)} de {c.weeks.length} · {learnedCount(p)} {learnedCount(p) === 1 ? 'card firme' : 'cards firmes'}
              </span>
            </span>
            <Ic name="chevron" size={20} className="chev" />
          </button>
        );
      })}
    </>
  );
}
