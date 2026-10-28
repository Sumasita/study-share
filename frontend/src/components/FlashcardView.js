import React, { useState } from 'react';
import { btnGhost } from './ui';

function FlashcardView({ cards }) {
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  if (cards.length === 0) {
    return (
      <p className="text-sm text-slate-500 dark:text-slate-400 py-8 text-center">
        No flashcards available.
      </p>
    );
  }

  const go = (step) => {
    setFlipped(false);
    setIndex((i) => Math.min(Math.max(i + step, 0), cards.length - 1));
  };

  const cardCls = flipped
    ? 'border-emerald-300 bg-emerald-50 dark:border-emerald-800 dark:bg-emerald-950'
    : 'border-indigo-200 bg-indigo-50 dark:border-indigo-900 dark:bg-indigo-950';

  return (
    <div>
      <button
        type="button"
        onClick={() => setFlipped(!flipped)}
        className={`w-full min-h-[180px] rounded-2xl border p-6 flex flex-col items-center justify-center text-center transition ${cardCls}`}
      >
        <span className="text-xs font-bold uppercase tracking-wide text-slate-500 dark:text-slate-400 mb-3">
          {flipped ? 'Answer' : 'Question (tap to flip)'}
        </span>
        <span className="text-lg font-semibold text-slate-900 dark:text-white">
          {flipped ? cards[index].back : cards[index].front}
        </span>
      </button>

      <div className="flex items-center justify-between mt-4">
        <button onClick={() => go(-1)} disabled={index === 0} className={btnGhost}>
          Previous
        </button>
        <span className="text-sm text-slate-500 dark:text-slate-400">
          {index + 1} / {cards.length}
        </span>
        <button onClick={() => go(1)} disabled={index === cards.length - 1} className={btnGhost}>
          Next
        </button>
      </div>
    </div>
  );
}

export default FlashcardView;