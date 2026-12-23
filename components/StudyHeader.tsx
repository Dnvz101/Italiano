'use client';
import { langPt } from '@/lib/langs';
import { LEVELS } from '@/lib/level';
import Ic from './icons';
import Jt from './Jt';
import { Vinyl } from './ui';

/** Cabeçalho da semana ou da música: disco, nome, nível e links para ouvir. */
export default function StudyHeader({ title, artist, year, lv, lang, links = true }: { title: string; artist: string; year?: number | null; lv: number; lang: string; links?: boolean }) {
  const q = encodeURIComponent(`${artist} ${title}`);
  const yt = (x: string) => `https://www.youtube.com/results?search_query=${x}`;
  return (
    <section className="study-h">
      <div className="study-t">
        <Vinyl size={84} />
        <div>
          <h1>
            <Jt text={title} />
          </h1>
          <p className="mut">
            {artist}
            {year ? `, ${year}` : ''}
          </p>
          <span className={`lvl l${lv}`}>
            <Ic name="bars" size={16} /> {LEVELS[lv]}
          </span>
        </div>
      </div>
      {links && (
        <div className="study-l">
          <a href={yt(q)} target="_blank" rel="noopener">
            <Ic name="yt" size={22} /> YouTube
          </a>
          <a href={`https://open.spotify.com/search/${q}`} target="_blank" rel="noopener">
            <Ic name="spotify" size={22} /> Spotify
          </a>
          <a href={yt(encodeURIComponent(`aprender ${langPt(lang)} com música ${title} ${artist}`))} target="_blank" rel="noopener">
            <Ic name="aula" size={22} /> Aulas
          </a>
        </div>
      )}
    </section>
  );
}
