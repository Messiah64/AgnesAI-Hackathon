import React from "react";
import { CheckCircle2, XCircle } from "lucide-react";
import type { Lesson } from "../../shared/course";

type QuizPanelProps = {
  lesson: Lesson;
  onComplete: () => void;
};

export function QuizPanel({ lesson, onComplete }: QuizPanelProps) {
  const [answers, setAnswers] = React.useState<Record<number, number>>({});
  const [checked, setChecked] = React.useState(false);

  React.useEffect(() => {
    setAnswers({});
    setChecked(false);
  }, [lesson.id]);

  const correctCount = lesson.quiz.reduce((sum, question, index) => {
    return sum + (answers[index] === question.correctChoiceIndex ? 1 : 0);
  }, 0);

  const allAnswered = lesson.quiz.every((_, index) => typeof answers[index] === "number");

  return (
    <aside className="quiz-panel">
      <div className="quiz-head">
        <div>
          <p className="eyebrow">Concept Check</p>
          <h2>Test the lesson</h2>
        </div>
        <span className="quiz-score tabular">
          {checked ? `${correctCount}/${lesson.quiz.length}` : `${lesson.quiz.length} Qs`}
        </span>
      </div>

      <div className="quiz-list">
        {lesson.quiz.map((question, questionIndex) => {
          const selected = answers[questionIndex];
          const correct = checked && selected === question.correctChoiceIndex;
          const incorrect = checked && selected !== question.correctChoiceIndex;

          return (
            <fieldset key={`${lesson.id}-${question.question}`} className="quiz-question">
              <legend>
                <span className="question-number tabular">{questionIndex + 1}</span>
                {question.question}
              </legend>
              <div className="choice-list">
                {question.choices.map((choice, choiceIndex) => {
                  const isSelected = selected === choiceIndex;
                  const isCorrect = checked && choiceIndex === question.correctChoiceIndex;
                  const isIncorrect = checked && isSelected && !isCorrect;
                  return (
                    <label
                      key={choice}
                      className={
                        isCorrect
                          ? "choice correct"
                          : isIncorrect
                            ? "choice incorrect"
                            : isSelected
                              ? "choice selected"
                              : "choice"
                      }
                    >
                      <input
                        type="radio"
                        name={`${lesson.id}-${questionIndex}`}
                        checked={isSelected}
                        onChange={() =>
                          setAnswers((current) => ({
                            ...current,
                            [questionIndex]: choiceIndex,
                          }))
                        }
                      />
                      <span>{choice}</span>
                      {checked && (isCorrect || isIncorrect) ? (
                        <span className={isCorrect ? "choice-status correct" : isIncorrect ? "choice-status incorrect" : "choice-status"}>
                          {isCorrect ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
                          {isCorrect ? "Correct" : "Your answer"}
                        </span>
                      ) : null}
                    </label>
                  );
                })}
              </div>
              {checked && (
                <p className={correct ? "quiz-feedback correct" : incorrect ? "quiz-feedback incorrect" : "quiz-feedback"}>
                  {correct ? <CheckCircle2 size={16} /> : <XCircle size={16} />}
                  {question.explanation}
                </p>
              )}
            </fieldset>
          );
        })}
      </div>

      <button
        type="button"
        className="primary-button full"
        disabled={!allAnswered}
        onClick={() => {
          if (!checked) {
            setChecked(true);
            return;
          }
          onComplete();
        }}
      >
        {checked ? "Mark Lesson Complete" : "Check Answer"}
      </button>
    </aside>
  );
}
