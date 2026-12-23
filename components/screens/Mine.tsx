'use client';
import Jt from '../Jt';
import { useState } from 'react';
import { useStore } from '@/lib/store';
import { useCourse } from '@/lib/nav';
import Spk from '../Spk';
import Alphabet from '../Alphabet';
import Ic from '../icons';
import { Head, Owl } from '../ui';

export default function Mine() {
  const s = useStore();
  const { lang, course, phrases, go } = useCourse();
  const [text, setText] = useState('');
  const [meaning, setMeaning] = useState('');
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<'mine' | 'abc'>(() => {
    try {
      return localStorage.getItem('ascolto-frases-tab') === 'abc' ? 'abc' : 'mine';
    } catch {
      return 'mine';
    }
  });
  const pickTab = (t: 'mine' | 'abc') => {
    setTab(t);
    try {
      localStorage.setItem('ascolto-frases-tab', t);
    } catch {}
  };

  const add = async () => {
    if (!text.trim() || !meaning.trim()) {
      alert('Preencha a frase e o significado.');
      return;
    }
    setBusy(true);
    await s.addPhrase(lang, text.trim(), meaning.trim(), note.trim());
    setText('');
    setMeaning('');
    setNote('');
    setBusy(false);
  };

  // japonês: no lugar de "Minhas frases" fica o treino de escrever kana com o dedo
  const ja = lang === 'ja';
  const head = (
    <>
      <Head onBack={() => go('more')} title={ja ? 'Escrita e pronúncia' : 'Frases e pronúncia'} />
      <div className="seg">
        <button className={tab === 'mine' ? 'on' : ''} onClick={() => pickTab('mine')}>
          {ja ? 'Escrever' : 'Minhas frases'}
        </button>
        <button className={tab === 'abc' ? 'on' : ''} onClick={() => pickTab('abc')}>
          {lang === 'ja' ? 'あ Kana e sons' : 'Alfabeto e sons'}
        </button>
      </div>
    </>
  );

  if (tab === 'abc')
    return (
      <>
        {head}
        <Alphabet key="abc" noWrite={ja} />
      </>
    );
  if (ja)
    return (
      <>
        {head}
        <Alphabet key="write" mode="write" />
      </>
    );

  return (
    <>
      {head}
      <div className="card">
        <p className="mut">
          Anote frases e expressões que você pegou de ouvido (músicas, séries, conversas) ou que você mesmo montou com as
          estruturas da semana. Elas entram nos seus cards.
        </p>
        <label>Em {course.meta.name}</label>
        <input value={text} onChange={(e) => setText(e.target.value)} enterKeyHint="next" />
        <label>Significado</label>
        <input value={meaning} onChange={(e) => setMeaning(e.target.value)} enterKeyHint="next" />
        <label>Cena / contexto (onde ouviu, quem disse, qual emoção)</label>
        <input
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="ex.: personagem gritou quando derrubou o café"
        />
        <div style={{ marginTop: 12 }}>
          <button className="btn" onClick={add} disabled={busy}>
            Adicionar card
          </button>
        </div>
      </div>
      {phrases.length ? (
        <div className="card">
          {[...phrases].reverse().map((m) => (
            <div key={m.id} className="vc">
              <Spk text={m.text} />
              <div style={{ flex: 1 }}>
                <div className="it">
                  <Jt text={m.text} ro />
                </div>
                <div className="mut">{m.meaning}</div>
                {m.note && (
                  <div className="mut" style={{ fontSize: 13 }}>
                    {m.note}
                  </div>
                )}
              </div>
              <button className="del" aria-label="Apagar frase" onClick={() => confirm('Apagar esta frase?') && s.deletePhrase(m.id)}>
                <Ic name="trash" size={20} />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="empty">
          <Owl pose="idle" size={120} />
          <p className="mut">Nenhuma frase ainda. A primeira que você pegar de ouvido vai aparecer aqui.</p>
        </div>
      )}
    </>
  );
}
