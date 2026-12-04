import React from 'react';
import clsx from 'clsx';

export const CREATION_FLOW_OPTIONS = [
  { id: 'show', label: '1. Ir para Show' },
  { id: 'show-open', label: '2. Show + Ponto aberto' },
  { id: 'wizard', label: '3. Wizard (2 etapas)' },
  { id: 'single', label: '4. Formulário único' },
];

/**
 * Seletor do modelo de fluxo ao cadastrar uma organização.
 * Permite alternar entre os 4 fluxos propostos para validação com o time.
 */
export function CreationFlowSelector({ value, onChange }) {
  return (
    <div className="bg-yby-surface/70 border border-yby-border rounded-2xl p-3 flex flex-col lg:flex-row lg:items-center justify-between gap-2.5">
      <div className="text-xs">
        <span className="font-extrabold text-yby-heading">Fluxo de cadastro da organização:</span>
        <span className="text-yby-muted ml-1.5">
          Escolha qual modelo testar ao clicar em &ldquo;Adicionar organização&rdquo;
        </span>
      </div>

      <div
        className="flex flex-wrap items-center gap-1.5"
        role="radiogroup"
        aria-label="Fluxo de cadastro da organização"
      >
        {CREATION_FLOW_OPTIONS.map((option) => {
          const isSelected = value === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onChange(option.id)}
              className={clsx(
                'px-3 py-1.5 rounded-xl text-xs font-bold transition-all border',
                isSelected
                  ? 'bg-yby-primary text-white border-yby-primary shadow-sm'
                  : 'bg-white text-yby-heading border-yby-border hover:border-yby-primary/50 hover:text-yby-primary'
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
