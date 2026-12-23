'use client';
import { useStore } from '@/lib/store';
import { useCourse, type View } from '@/lib/nav';
import { IMM_GOAL, immDay, immWeek, learnedCount, streak, today } from '@/lib/course';
import { langPt } from '@/lib/langs';
import Ic, { type IcName } from '../icons';

/** "Mais": imersão do dia, números e as outras ferramentas do app. */
export default function More() {
  const s = useStore();
  const { lang, course, progress: p, go } = useCourse();
  const im = immDay(p, today());
  const ja = lang === 'ja';
  const days = streak(s.days);
  const addImm = (m: number) => {
    const t = today();
    s.updateProgress(lang, (x) => ({ ...x, imm: { ...x.imm, [t]: Math.max(0, (x.imm[t] || 0) + m) } }));
    if (m > 0) s.markDay();
  };
  const rows: [IcName, string, string, View, any?][] = [
    ['musicplus', 'Minhas músicas', 'Estude com as que você ama', 'weeks', { open: 'fav' }],
    ['camera', 'Explorar com a câmera', `Aponte e veja o nome em ${langPt(lang)}`, 'explore'],
    ja ? ['pencil', 'Escrita e pronúncia', 'Kana com o dedo e os sons', 'mine'] : ['frases', 'Frases e pronúncia', 'Suas frases, alfabeto e sons difíceis', 'mine'],
    ['fones', 'Perfil musical', 'Sugestões no seu estilo e nível', 'taste'],
    ['metodo', 'O método', 'Por que aprender com música', 'method'],
    ['globe', 'Trocar de idioma', `Agora: ${course.meta.name}`, 'lang'],
    ['gear', 'Ajustes', 'Conta, família, nível e voz', 'settings'],
  ];
  if (s.isAdmin) rows.push(['wrench', 'Painel administrativo', 'Usuários, gastos com IA e planos', 'admin']);
  return (
    <>
      <h1 className="title page">Mais</h1>
      <section className="card tint">
        <div className="split">
          <h2 className="h-card">Imersão de hoje</h2>
          <b className="acc">
            {im} de {IMM_GOAL} min
          </b>
        </div>
        <div className="prog">
          <i style={{ transform: `scaleX(${Math.min(1, im / IMM_GOAL)})` }} />
        </div>
        <p className="mut">Séries, podcasts ou música de fundo, sem se preocupar em entender tudo.</p>
        <div className="row imm">
          {[10, 20, 30].map((m) => (
            <button key={m} className="btn ghost sm" onClick={() => addImm(m)}>
              +{m}
            </button>
          ))}
          <button className="btn ghost sm" onClick={() => addImm(-10)} disabled={!im} aria-label="Tirar 10 minutos">
            −10
          </button>
        </div>
        <button className="link" onClick={() => go('method', { at: 'imm' })}>
          O que assistir e ouvir?
        </button>
      </section>
      <div className="nums">
        <div>
          <b>{days}</b>
          <span>{days === 1 ? 'dia seguido' : 'dias seguidos'}</span>
        </div>
        <div>
          <b>{learnedCount(p)}</b>
          <span>cards firmes</span>
        </div>
        <div>
          <b>{(Math.round(immWeek(p) / 6) / 10).toLocaleString('pt-BR')} h</b>
          <span>imersão em 7 dias</span>
        </div>
      </div>
      <nav className="menu" aria-label="Ferramentas">
        {rows.map(([ic, t, d, v, prm]) => (
          <button key={t} onClick={() => go(v, prm)}>
            <Ic name={ic} size={28} />
            <span>
              <b>{t}</b>
              <span className="mut">{d}</span>
            </span>
            <Ic name="chevron" size={18} className="chev" />
          </button>
        ))}
      </nav>
    </>
  );
}
