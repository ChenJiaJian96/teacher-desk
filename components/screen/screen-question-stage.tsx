import type { Question } from "@/lib/types";

export function ScreenQuestionStage({
  question,
  showExplanation,
  knowledgeNames
}: {
  question: Question;
  showExplanation: boolean;
  knowledgeNames: string[];
}) {
  return (
    <section className="screen-stage" aria-labelledby="screen-question-title">
      <div className="screen-stage-meta">
        <span>{question.title}</span>
        <span>难度 {question.difficulty}/5</span>
        <span>{knowledgeNames.join(" / ") || "综合练习"}</span>
      </div>

      <h1 id="screen-question-title" className="screen-question-body">
        {question.body}
      </h1>

      <div className="screen-options">
        {question.options.map((option) => (
          <div className="screen-option" key={option.id}>
            <span className="screen-option-label">{option.label}</span>
            <span className="screen-option-text">{option.text}</span>
          </div>
        ))}
      </div>

      {showExplanation ? (
        <aside className="screen-explanation" aria-label="题目解析">
          <strong>解析</strong>
          <p>{question.explanation}</p>
        </aside>
      ) : null}
    </section>
  );
}
