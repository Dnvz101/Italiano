import type { IcName } from '@/components/icons';
import type { Week } from './types';

/** Ícone de cada dia do roteiro de 7 dias. */
const SONG: IcName[] = ['ear', 'documento', 'cards', 'fones', 'stage', 'puzzle', 'vinil'];
const KANA: IcName[] = ['abc', 'ear', 'cards', 'mic', 'pencil', 'book', 'trophy'];
export const dayIcon = (i: number, w?: Week): IcName => (w?.kind === 'kana' ? KANA : SONG)[i] || 'star';

/** Abre a página da semana ou da música já numa seção (a página lembra a última seção usada). */
export function setSection(id: string, lyricsMode?: 'ex' | 'read' | 'shadow') {
  try {
    localStorage.setItem('ascolto-section', id);
    if (lyricsMode) sessionStorage.setItem('ascolto-ly-mode', lyricsMode);
  } catch {}
}
export function takeLyricsMode(): 'ex' | 'read' | 'shadow' | null {
  try {
    const v = sessionStorage.getItem('ascolto-ly-mode');
    sessionStorage.removeItem('ascolto-ly-mode');
    return v === 'ex' || v === 'read' || v === 'shadow' ? v : null;
  } catch {
    return null;
  }
}
