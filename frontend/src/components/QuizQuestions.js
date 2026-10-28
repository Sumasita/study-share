import React, { useState } from 'react';
import { btnPrimary } from './ui';

function QuizQuestions({ questions }) {
  const [answers, setAnswers] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const score = questions.filter((q, i) => answers[i] === q.answerIndex).length;
  const answeredCount = Object.keys(answers).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;

  const retry = () => {
    setAnswers({});
    setSubmitted(false);
  };

  const optionCls = (qi, oi, q) => {
    const base = 'w-full text-left px-3 py-2.5 rounded-lg border text-sm transition ';
    if (submitted) {
      if (oi === q.answerIndex) {
        return base + 'border-emerald-400 bg-emerald-50 text-emerald-800 dark:border-emerald-700 dark:bg-emerald-950 dark:text-emerald-200';
      }
      if (answers[qi] === oi) {
        return base + 'border-red-400 bg-red-50 text-red-800 dark:border-red-700 dark:bg-red-950 dark:text-red-200';
      }
      return base + 'border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400';
    }
    if (answers[qi] === oi) {
      return base + 'border-indigo-500 bg-indigo-50 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200';
    }
    return base + 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800';
  };

  return (
    <div className="space-y-5">
      {questions.map((q, qi) => (
        <div key={qi}>
          <p className="font-semibold text-slate-900 dark:text-white mb-2">
            {qi + 1}. {q.question}
          </p>
          <div className="space-y-2">
            {q.options.map((opt, oi) => (
              <button
                key={oi}
                type="button"
                disabled={submitted}
                onClick={() => setAnswers({ ...answers, [qi]: oi })}
                className={optionCls(qi, oi, q)}
              >
                {opt}
              </button>
            ))}
          </div>
          {submitted && q.explanation && (
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">{q.explanation}</p>
          )}
        </div>
      ))}

      <div className="flex items-center justify-between pt-2">
        {submitted ? (
          <>
            <p className="text-lg font-bold text-slate-900 dark:text-white">
              Your score: {score} / {questions.length}
            </p>
            <button onClick={retry} className={btnPrimary}>Try again</button>
          </>
        ) : (
          <>
            <p className="text-sm text-slate-500 dark:text-slate-400">
              {answeredCount} of {questions.length} answered
            </p>
            <button onClick={() => setSubmitted(true)} disabled={!allAnswered} className={btnPrimary}>
              Submit answers
            </button>
          </>
        )}
      </div>
    </div>
  );
}

export default QuizQuestions;