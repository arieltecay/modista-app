import React from 'react';
import type { CarouselControlsProps } from './types';

/** Puntos y pausa, superpuestos (absolutos): aparecer no desplaza nada. */
const CarouselControls: React.FC<CarouselControlsProps> = ({ total, current, paused, showPause, onSelect, onTogglePause }) => (
  <div className="absolute bottom-3 inset-x-0 flex items-center justify-center gap-3 font-atelier-sans">
    {Array.from({ length: total }, (_, index) => (
      <button
        key={index}
        type="button"
        onClick={() => onSelect(index)}
        aria-label={`Ir a la novedad ${index + 1} de ${total}`}
        aria-current={index === current ? 'true' : undefined}
        className={`h-2.5 rounded-full transition-all ${
          index === current ? 'w-7 bg-atelier-primary' : 'w-2.5 bg-atelier-sage/40 hover:bg-atelier-sage/70'
        }`}
      />
    ))}
    {showPause && (
      <button
        type="button"
        onClick={onTogglePause}
        className="ml-2 text-xs font-semibold text-atelier-primary underline underline-offset-4"
      >
        {paused ? 'Reanudar' : 'Pausar'}
      </button>
    )}
  </div>
);

export default CarouselControls;
