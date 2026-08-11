import { useState } from "react";

export default function QuizView({ quiz, onSubmit }) {
  const [selected, setSelected] = useState(Array(quiz.length).fill(null));
  const [result, setResult] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);

  function selectAnswer(questionIdx, optionIdx) {
    if (result) return; // locked after submit
    const next = [...selected];
    next[questionIdx] = optionIdx;
    setSelected(next);
  }

  async function handleSubmit() {
    if (selected.includes(null)) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await onSubmit(selected);
      setResult(res);
    } catch (e) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="quiz">
      {quiz.map((q, qIdx) => {
        const questionResult = result?.results[qIdx];
        return (
          <div className="quiz-question" key={qIdx}>
            <p className="quiz-question-text">{q.question}</p>
            {q.options.map((opt, optIdx) => {
              const isSelected = selected[qIdx] === optIdx;
              let state;
              if (questionResult) {
                if (optIdx === questionResult.correct_index) state = "correct";
                else if (isSelected && !questionResult.is_correct) state = "incorrect";
              }
              return (
                <div
                  key={optIdx}
                  className="quiz-option"
                  data-clickable={!result}
                  data-selected={isSelected && !result}
                  data-state={state}
                  onClick={() => selectAnswer(qIdx, optIdx)}
                >
                  <span className={`quiz-marker${isSelected ? " filled" : ""}`} />
                  <span>{opt}</span>
                </div>
              );
            })}
            {questionResult && <p className="quiz-explanation">{questionResult.explanation}</p>}
          </div>
        );
      })}

      {error && <p className="error-banner">{error}</p>}

      {!result ? (
        <button
          className="btn btn-ghost"
          onClick={handleSubmit}
          disabled={submitting || selected.includes(null)}
        >
          {submitting ? "Checking..." : "Submit quiz"}
        </button>
      ) : (
        <p className="quiz-score">
          Score: <span className="score-fraction">{result.correct_count} / {result.total}</span>
        </p>
      )}
    </div>
  );
}