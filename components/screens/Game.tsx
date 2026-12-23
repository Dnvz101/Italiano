'use client';
import { useLayoutEffect, useRef } from 'react';
import { useCourse } from '@/lib/nav';
import { langPt } from '@/lib/langs';
import { Owl } from '../ui';

/** Jogo (masmorra). Por enquanto só no italiano; roda isolado num iframe para não misturar CSS e scripts com o app. */
export default function Game() {
  const { lang } = useCourse();
  const frame = useRef<HTMLIFrameElement>(null);
  // Ao sair da aba Jogo: desliga o microfone e a voz do jogo antes de tirar o iframe da tela
  // (alguns celulares deixam o microfone aceso se o iframe some no meio de uma escuta).
  // useLayoutEffect: roda antes de o iframe sair da página (com useEffect ele já teria sido removido)
  useLayoutEffect(() => {
    const el = frame.current;
    return () => {
      try {
        (el?.contentWindow as any)?.AscoltoStopMic?.();
      } catch {}
      try {
        if (el) el.src = 'about:blank';
      } catch {}
    };
  }, [lang]);
  if (lang === 'it') {
    return (
      <div className="game-frame">
        <iframe ref={frame} src="/game/ascolto-masmorra/index.html" title="Ascolto Masmorra" allow="autoplay; microphone" />
      </div>
    );
  }
  return (
    <>
      <h1 className="title page">Jogo</h1>
      <div className="empty">
        <Owl pose="dormindo" size={168} />
        <span className="chip">Em breve</span>
        <h3>Uma masmorra cheia de tesouros</h3>
        <p className="mut">
          O jogo já está no italiano. Em {langPt(lang)}, ele chega quando as palavras das semanas estiverem prontas para virar
          itens.
        </p>
      </div>
    </>
  );
}
