'use client';
import type { ReactNode } from 'react';
import Ic, { type IcName } from './icons';
import type { Fit } from '@/lib/level';

export type Pose = 'idle' | 'feliz' | 'apontando' | 'falando' | 'dormindo' | 'preocupada';

/** A coruja, mascote do app. */
export function Owl({ pose = 'idle', size = 112, alt = '', className = '' }: { pose?: Pose; size?: number; alt?: string; className?: string }) {
  // eslint-disable-next-line @next/next/no-img-element
  return <img className={`owl ${className}`} src={`/mascote/${pose}.webp`} alt={alt} style={{ width: size, height: size }} />;
}

/** Coruja + balão de fala. */
export function OwlSays({ pose = 'apontando', size = 104, children }: { pose?: Pose; size?: number; children: ReactNode }) {
  return (
    <div className="owl-says">
      <Owl pose={pose} size={size} />
      <div className="says">{children}</div>
    </div>
  );
}

/** Disco de vinil: marca a música da semana. */
export function Vinyl({ size = 92, spin = false, className = '' }: { size?: number; spin?: boolean; className?: string }) {
  return (
    <svg className={`vinyl ${spin ? 'spin' : ''} ${className}`} width={size} height={size} viewBox="0 0 190 190" aria-hidden="true">
      <circle className="v-disc" cx="95" cy="95" r="94" />
      <g className="v-groove">
        <circle cx="95" cy="95" r="82" />
        <circle cx="95" cy="95" r="70" />
        <circle cx="95" cy="95" r="58" />
        <circle cx="95" cy="95" r="46" />
      </g>
      <path className="v-shine" d="M95 13a82 82 0 0 1 58 24M95 177a82 82 0 0 1-58-24" />
      <circle className="v-label" cx="95" cy="95" r="35" />
      <circle className="v-hole" cx="95" cy="95" r="7" />
    </svg>
  );
}

/** Cabeçalho das telas internas: voltar (ou fechar), título e algo à direita. */
export function Head({ title, onBack, close = false, right }: { title?: ReactNode; onBack?: () => void; close?: boolean; right?: ReactNode }) {
  return (
    <header className="head">
      {onBack && (
        <button className="head-b" onClick={onBack} aria-label={close ? 'Fechar' : 'Voltar'}>
          <Ic name={close ? 'x' : 'back'} size={24} />
        </button>
      )}
      <div className="head-t">{title}</div>
      {right}
    </header>
  );
}

/** Como a música encaixa no nível da pessoa: forma e cor, não só cor. */
export function FitDot({ fit, size = 26 }: { fit: Fit; size?: number }) {
  const ic: IcName = fit.kind === 'hard' ? 'up' : fit.kind === 'easy' ? 'down' : 'check';
  return (
    <span className={`fitdot fd-${fit.kind}`} style={{ width: size, height: size }} title={fit.title} role="img" aria-label={fit.title}>
      <Ic name={ic} size={Math.round(size * 0.54)} />
    </span>
  );
}

/** Aviso de "deu certo". */
export const OkNote = ({ children }: { children: ReactNode }) => (
  <p className="prep-ok" role="status">
    <Ic name="check" size={16} /> <span>{children}</span>
  </p>
);
