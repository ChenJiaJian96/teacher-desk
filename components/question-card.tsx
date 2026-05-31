import type { Question } from "@/lib/types";
import type { CSSProperties } from "react";

export function QuestionCard({
  question,
  selected,
  onSelect,
  large = false,
  accentColor
}: {
  question: Question;
  selected?: string[];
  onSelect?: (optionId: string) => void;
  large?: boolean;
  accentColor?: string;
}) {
  return (
    <section
      className={`question-display${onSelect ? " is-interactive" : ""}`}
      style={{ "--option-accent": accentColor ?? "#2364d2" } as CSSProperties}
    >
      <div className="status-pill">{question.title}</div>
      <div className="question-text" style={large ? { fontSize: "clamp(44px, 6vw, 86px)" } : undefined}>
        {question.body}
      </div>
      <div className="option-grid">
        {question.options.map((option) => {
          const isSelected = selected?.includes(option.id);
          const className = `option${isSelected ? " selected" : ""}`;
          if (!onSelect) {
            return (
              <div className={className} key={option.id}>
                <span className="option-label-badge">{option.label}</span>
                <span className="option-copy">
                  <span className="option-title-text">{option.text}</span>
                </span>
              </div>
            );
          }

          return (
            <button className={className} key={option.id} onClick={() => onSelect(option.id)} type="button">
              <span className="option-label-badge">{option.label}</span>
              <span className="option-copy">
                <span className="option-title-text">{option.text}</span>
                <span className="option-helper">{isSelected ? "已锁定，可再点切换" : "点击锁定答案"}</span>
              </span>
              <span aria-hidden="true" className="option-orb" />
            </button>
          );
        })}
      </div>
    </section>
  );
}
