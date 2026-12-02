import React, { useState, useEffect } from 'react';
import { Icon, btnGhost } from './ui';
import QuizQuestions from './QuizQuestions';
import FlashcardView from './FlashcardView';
import { API_URL } from '../config';

const authHeaders = () => ({
  Authorization: 'Bearer ' + localStorage.getItem('token')
});

function QuizModal({ resource, onClose }) {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [quiz, setQuiz] = useState(null);
  const [tab, setTab] = useState('quiz');

  // Ask the server for the quiz (AI makes it the first time, then it is saved)
  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const res = await fetch(`${API_URL}/api/resources/${resource._id}/quiz`, {
          headers: authHeaders()
        });
        const data = await res.json();
        if (cancelled) return;
        if (data.success) setQuiz(data.quiz);
        else setError(data.message || 'Could not load the quiz.');
      } catch (err) {
        if (!cancelled) setError('Could not reach the server. Please try again!');
      }
      if (!cancelled) setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [resource._id]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div className="w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white dark:bg-slate-900 rounded-2xl shadow-xl p-6">

        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <h3 className="text-lg font-bold text-slate-900 dark:text-white">AI study quiz</h3>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5 truncate">{resource.title}</p>
          </div>
          <button onClick={onClose} aria-label="Close" className={btnGhost}>
            <Icon name="x" className="w-4 h-4" />
          </button>
        </div>

        {loading && (
          <div className="py-16 text-center">
            <p className="font-semibold text-slate-900 dark:text-white">AI is creating your quiz...</p>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              The first time takes 5 to 10 seconds. After that it opens instantly.
            </p>
          </div>
        )}

        {!loading && error && (
          <div className="py-12 text-center">
            <p className="text-sm font-medium text-red-600 dark:text-red-400">{error}</p>
            <button onClick={onClose} className={`${btnGhost} mt-4`}>Close</button>
          </div>
        )}

        {!loading && !error && quiz && (
          <>
            <div className="inline-flex rounded-xl bg-slate-200/70 dark:bg-slate-800 p-1 mt-5 mb-5">
              {[['quiz', 'Quiz'], ['cards', 'Flashcards']].map(([key, label]) => (
                <button
                  key={key}
                  onClick={() => setTab(key)}
                  className={`px-4 py-1.5 rounded-lg text-sm font-semibold transition ${
                    tab === key
                      ? 'bg-white dark:bg-slate-900 text-indigo-600 dark:text-indigo-300 shadow-sm'
                      : 'text-slate-600 dark:text-slate-400'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {tab === 'quiz' && <QuizQuestions questions={quiz.questions} />}
            {tab === 'cards' && <FlashcardView cards={quiz.flashcards} />}
          </>
        )}
      </div>
    </div>
  );
}

export default QuizModal;