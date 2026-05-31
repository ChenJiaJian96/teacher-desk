import type { AnswerSubmission, Question } from "@/lib/types";

export function AnswerHistory({ questions, submissions }: { questions: Question[]; submissions: AnswerSubmission[] }) {
  return (
    <section className="panel">
      <div className="panel-header">
        <div>
          <h2 className="panel-title">提交记录</h2>
          <p className="panel-subtitle">最近答案、结果和用时会保存在这里。</p>
        </div>
      </div>
      <div className="panel-body">
        {submissions.length === 0 ? (
          <div className="list-item">还没有提交记录，先完成当前题吧。</div>
        ) : (
          <div className="list">
            {submissions.slice(0, 6).map((submission) => {
              const question = questions.find((item) => item.id === submission.questionId);
              return (
                <article className="list-item" key={submission.id}>
                  <div style={{ alignItems: "center", display: "flex", justifyContent: "space-between", gap: 12 }}>
                    <strong>{question?.title ?? "题目"}</strong>
                    <span className="status-pill" style={resultStyle(submission.result)}>
                      {resultText(submission.result)}
                    </span>
                  </div>
                  <p className="panel-subtitle" style={{ fontSize: 14 }}>
                    我的答案：{submission.answer.map((answer) => answer.toUpperCase()).join("、") || "未作答"} · 用时 {submission.secondsUsed}s
                  </p>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}

function resultText(result?: string) {
  if (result === "correct") {
    return "答对";
  }
  if (result === "wrong") {
    return "复盘";
  }
  if (result === "partial") {
    return "部分";
  }
  if (result === "timeout") {
    return "超时";
  }
  return "已交";
}

function resultStyle(result?: string) {
  if (result === "correct") {
    return { borderColor: "#2f9e44", color: "#2f9e44", background: "#f1fbf3" };
  }
  if (result === "wrong" || result === "timeout") {
    return { borderColor: "#e85d4f", color: "#e85d4f", background: "#fff3f0" };
  }
  return { borderColor: "#f6b333", color: "#9a6400", background: "#fffaf1" };
}
