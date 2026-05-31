import type { ClassroomState, Question } from "./types";

const seedTimes = {
  sub1: "2026-05-31T07:49:30.000Z",
  sub2: "2026-05-31T07:50:30.000Z",
  sub3: "2026-05-31T07:53:30.000Z",
  reward1: "2026-05-31T07:49:30.000Z",
  reward2: "2026-05-31T07:53:30.000Z",
  order1: "2026-05-31T06:31:30.000Z",
  audit1: "2026-05-31T06:01:30.000Z",
  audit2: "2026-05-31T07:49:30.000Z"
};

const equationTips: Record<string, string> = {
  "kp-equation-add-sub": "加减一步方程先用相反运算把未知数单独留下，",
  "kp-equation-mul-div": "乘除一步方程先用相反运算消去系数或除数，",
  "kp-equation-inverse": "逆向方程要注意未知数在减号或除号后面，先按等式关系反推，",
  "kp-equation-two-step": "两步方程先把含未知数的部分看作整体，再逐步还原，",
  "kp-equation-mixed-arithmetic": "算式混合方程先算不含未知数的部分，再解方程，",
  "kp-equation-parentheses": "含括号方程先把整个括号看作整体，再处理括号外的乘除，",
  "kp-equation-combine-like": "同类项方程先合并几个未知数项，再解一步方程，",
  "kp-equation-both-sides": "两边含未知数时，先让一边的未知数项消掉，再解方程，",
  "kp-equation-review": "先判断能直接计算的部分，再把含未知数的部分当作整体，"
};

type EquationQuestionSeed = {
  id: string;
  title: string;
  equation: string;
  answerValue: number;
  knowledgePointId: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  estimatedSeconds: number;
  variable?: "x" | "m";
};

const optionIds = ["a", "b", "c", "d"] as const;

function formatAnswerValue(value: number) {
  return Number.isInteger(value) ? `${value}` : value.toFixed(2).replace(/\.?0+$/, "");
}

function buildDistractors(answerValue: number) {
  const smallStep = Math.abs(answerValue) >= 50 ? 10 : 1;
  const middleStep = Math.abs(answerValue) >= 20 ? 5 : 2;
  const candidates = [
    answerValue + smallStep,
    answerValue - smallStep,
    answerValue * 2,
    answerValue + middleStep,
    Math.max(0, answerValue - middleStep),
    answerValue + 10,
    answerValue + 3
  ];
  const answerText = formatAnswerValue(answerValue);
  return Array.from(new Set(candidates.map(formatAnswerValue).filter((item) => item !== answerText))).slice(0, 3);
}

function makeEquationQuestion(seed: EquationQuestionSeed, index: number): Question {
  const answerText = formatAnswerValue(seed.answerValue);
  const correctIndex = (index + 1) % optionIds.length;
  const optionTexts = buildDistractors(seed.answerValue);
  optionTexts.splice(correctIndex, 0, answerText);
  const variable = seed.variable ?? "x";

  return {
    id: seed.id,
    type: "single",
    title: seed.title,
    body: `解方程：${seed.equation}。${variable} = ?`,
    options: optionTexts.map((text, optionIndex) => ({
      id: optionIds[optionIndex],
      label: optionIds[optionIndex].toUpperCase(),
      text
    })),
    answer: [optionIds[correctIndex]],
    explanation: `${equationTips[seed.knowledgePointId]}解得 ${variable} = ${answerText}。`,
    difficulty: seed.difficulty,
    estimatedSeconds: seed.estimatedSeconds,
    knowledgePointIds: [seed.knowledgePointId]
  };
}

const equationQuestionSeeds: EquationQuestionSeed[] = [
  { id: "q-type1-1", title: "题型一 1：加减一步", equation: "100 + x = 250", answerValue: 150, knowledgePointId: "kp-equation-add-sub", difficulty: 1, estimatedSeconds: 40 },
  { id: "q-type1-2", title: "题型一 2：加减一步", equation: "x + 12 = 31", answerValue: 19, knowledgePointId: "kp-equation-add-sub", difficulty: 1, estimatedSeconds: 40 },
  { id: "q-type1-3", title: "题型一 3：加减一步", equation: "x - 21 = 30", answerValue: 51, knowledgePointId: "kp-equation-add-sub", difficulty: 1, estimatedSeconds: 40 },
  { id: "q-type1-4", title: "题型一 4：加减一步", equation: "26 + x = 36", answerValue: 10, knowledgePointId: "kp-equation-add-sub", difficulty: 1, estimatedSeconds: 40 },
  { id: "q-type1-5", title: "题型一 5：加减一步", equation: "49 + x = 107", answerValue: 58, knowledgePointId: "kp-equation-add-sub", difficulty: 1, estimatedSeconds: 40 },
  { id: "q-type1-6", title: "题型一 6：加减一步", equation: "x - 40 = 27", answerValue: 67, knowledgePointId: "kp-equation-add-sub", difficulty: 1, estimatedSeconds: 40 },

  { id: "q-type2-1", title: "题型二 1：乘除一步", equation: "3x = 18", answerValue: 6, knowledgePointId: "kp-equation-mul-div", difficulty: 1, estimatedSeconds: 40 },
  { id: "q-type2-2", title: "题型二 2：乘除一步", equation: "x ÷ 7 = 3", answerValue: 21, knowledgePointId: "kp-equation-mul-div", difficulty: 1, estimatedSeconds: 40 },
  { id: "q-type2-3", title: "题型二 3：乘除一步", equation: "7x = 28", answerValue: 4, knowledgePointId: "kp-equation-mul-div", difficulty: 1, estimatedSeconds: 40 },
  { id: "q-type2-4", title: "题型二 4：乘除一步", equation: "3x = 36", answerValue: 12, knowledgePointId: "kp-equation-mul-div", difficulty: 1, estimatedSeconds: 40 },
  { id: "q-type2-5", title: "题型二 5：乘除一步", equation: "x ÷ 12 = 6", answerValue: 72, knowledgePointId: "kp-equation-mul-div", difficulty: 1, estimatedSeconds: 40 },
  { id: "q-type2-6", title: "题型二 6：乘除一步", equation: "20x = 600", answerValue: 30, knowledgePointId: "kp-equation-mul-div", difficulty: 1, estimatedSeconds: 40 },

  { id: "q-type3-1", title: "题型三 1：逆向方程", equation: "176 - x = 78", answerValue: 98, knowledgePointId: "kp-equation-inverse", difficulty: 2, estimatedSeconds: 45 },
  { id: "q-type3-2", title: "题型三 2：逆向方程", equation: "78 ÷ x = 6", answerValue: 13, knowledgePointId: "kp-equation-inverse", difficulty: 2, estimatedSeconds: 45 },
  { id: "q-type3-3", title: "题型三 3：逆向方程", equation: "96 ÷ x = 12", answerValue: 8, knowledgePointId: "kp-equation-inverse", difficulty: 2, estimatedSeconds: 45 },
  { id: "q-type3-4", title: "题型三 4：逆向方程", equation: "20 - x = 9", answerValue: 11, knowledgePointId: "kp-equation-inverse", difficulty: 2, estimatedSeconds: 45 },
  { id: "q-type3-5", title: "题型三 5：逆向方程", equation: "15 - x = 2", answerValue: 13, knowledgePointId: "kp-equation-inverse", difficulty: 2, estimatedSeconds: 45 },
  { id: "q-type3-6", title: "题型三 6：逆向方程", equation: "23 - x = 17", answerValue: 6, knowledgePointId: "kp-equation-inverse", difficulty: 2, estimatedSeconds: 45 },

  { id: "q-type4-1", title: "题型四 1：两步方程", equation: "4x + 12 = 60", answerValue: 12, knowledgePointId: "kp-equation-two-step", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-type4-2", title: "题型四 2：两步方程", equation: "5x - 15 = 65", answerValue: 16, knowledgePointId: "kp-equation-two-step", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-type4-3", title: "题型四 3：两步方程", equation: "9x - 40 = 5", answerValue: 5, knowledgePointId: "kp-equation-two-step", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-type4-4", title: "题型四 4：两步方程", equation: "x ÷ 3 - 5 = 7", answerValue: 36, knowledgePointId: "kp-equation-two-step", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-type4-5", title: "题型四 5：两步方程", equation: "6x - 18 = 30", answerValue: 8, knowledgePointId: "kp-equation-two-step", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-type4-6", title: "题型四 6：两步方程", equation: "7x - 6 = 15", answerValue: 3, knowledgePointId: "kp-equation-two-step", difficulty: 2, estimatedSeconds: 50 },

  { id: "q-type5-1", title: "题型五 1：算式混合", equation: "3x - 12 × 6 = 6", answerValue: 26, knowledgePointId: "kp-equation-mixed-arithmetic", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-type5-2", title: "题型五 2：算式混合", equation: "8x - 4 × 14 = 0", answerValue: 7, knowledgePointId: "kp-equation-mixed-arithmetic", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-type5-3", title: "题型五 3：算式混合", equation: "2x + 23 × 4 = 134", answerValue: 21, knowledgePointId: "kp-equation-mixed-arithmetic", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-type5-4", title: "题型五 4：算式混合", equation: "4x - 3 × 9 = 23", answerValue: 12.5, knowledgePointId: "kp-equation-mixed-arithmetic", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-type5-5", title: "题型五 5：算式混合", equation: "23x + 7 × 8 = 102", answerValue: 2, knowledgePointId: "kp-equation-mixed-arithmetic", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-type5-6", title: "题型五 6：算式混合", equation: "8x - 27 ÷ 3 = 15", answerValue: 3, knowledgePointId: "kp-equation-mixed-arithmetic", difficulty: 3, estimatedSeconds: 60 },

  { id: "q-type6-1", title: "题型六 1：含括号", equation: "2(x - 16) = 8", answerValue: 20, knowledgePointId: "kp-equation-parentheses", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-type6-2", title: "题型六 2：含括号", equation: "(5x - 12) × 8 = 24", answerValue: 3, knowledgePointId: "kp-equation-parentheses", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-type6-3", title: "题型六 3：含括号", equation: "(3x - 4) × 5 = 4", answerValue: 1.6, knowledgePointId: "kp-equation-parentheses", difficulty: 4, estimatedSeconds: 70 },
  { id: "q-type6-4", title: "题型六 4：含括号", equation: "3(x - 6) = 27", answerValue: 15, knowledgePointId: "kp-equation-parentheses", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-type6-5", title: "题型六 5：含括号", equation: "4(x + 2) = 96", answerValue: 22, knowledgePointId: "kp-equation-parentheses", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-type6-6", title: "题型六 6：含括号", equation: "5 × (x - 6) = 210", answerValue: 48, knowledgePointId: "kp-equation-parentheses", difficulty: 3, estimatedSeconds: 60 },

  { id: "q-type7-1", title: "题型七 1：合并同类项", equation: "8x - 3x = 105", answerValue: 21, knowledgePointId: "kp-equation-combine-like", difficulty: 2, estimatedSeconds: 45 },
  { id: "q-type7-2", title: "题型七 2：合并同类项", equation: "3x + 2x + x = 42", answerValue: 7, knowledgePointId: "kp-equation-combine-like", difficulty: 2, estimatedSeconds: 45 },
  { id: "q-type7-3", title: "题型七 3：合并同类项", equation: "x + 10x = 121", answerValue: 11, knowledgePointId: "kp-equation-combine-like", difficulty: 2, estimatedSeconds: 45 },
  { id: "q-type7-4", title: "题型七 4：合并同类项", equation: "5x + 6x = 121", answerValue: 11, knowledgePointId: "kp-equation-combine-like", difficulty: 2, estimatedSeconds: 45 },
  { id: "q-type7-5", title: "题型七 5：合并同类项", equation: "15x - 3x = 432", answerValue: 36, knowledgePointId: "kp-equation-combine-like", difficulty: 2, estimatedSeconds: 45 },
  { id: "q-type7-6", title: "题型七 6：合并同类项", equation: "3x + 5x = 56", answerValue: 7, knowledgePointId: "kp-equation-combine-like", difficulty: 2, estimatedSeconds: 45 },

  { id: "q-type8-1", title: "题型八 1：两边含未知数", equation: "3x = x + 100", answerValue: 50, knowledgePointId: "kp-equation-both-sides", difficulty: 4, estimatedSeconds: 70 },
  { id: "q-type8-2", title: "题型八 2：两边含未知数", equation: "5x - 9 = 12 - 2x", answerValue: 3, knowledgePointId: "kp-equation-both-sides", difficulty: 4, estimatedSeconds: 70 },
  { id: "q-type8-3", title: "题型八 3：两边含未知数", equation: "8x - 3 = 7x + 3", answerValue: 6, knowledgePointId: "kp-equation-both-sides", difficulty: 4, estimatedSeconds: 70 },
  { id: "q-type8-4", title: "题型八 4：两边含未知数", equation: "6x - 8 = 4x + 4", answerValue: 6, knowledgePointId: "kp-equation-both-sides", difficulty: 4, estimatedSeconds: 70 },
  { id: "q-type8-5", title: "题型八 5：两边含未知数", equation: "12 - 6x = 8 - 2x", answerValue: 1, knowledgePointId: "kp-equation-both-sides", difficulty: 4, estimatedSeconds: 70 },
  { id: "q-type8-6", title: "题型八 6：两边含未知数", equation: "50 - 5x = 30", answerValue: 4, knowledgePointId: "kp-equation-both-sides", difficulty: 4, estimatedSeconds: 70 },

  { id: "q-mix-1", title: "混合练习 1：判断先做哪一步", equation: "5x - 15 = 65", answerValue: 16, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-2", title: "混合练习 2：判断先做哪一步", equation: "x ÷ 12 = 6", answerValue: 72, knowledgePointId: "kp-equation-review", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-mix-3", title: "混合练习 3：判断先做哪一步", equation: "3x - 12 × 6 = 6", answerValue: 26, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-4", title: "混合练习 4：判断先做哪一步", equation: "176 - x = 78", answerValue: 98, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-5", title: "混合练习 5：判断先做哪一步", equation: "4(x + 2) = 96", answerValue: 22, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-6", title: "混合练习 6：判断先做哪一步", equation: "8x - 3x = 105", answerValue: 21, knowledgePointId: "kp-equation-review", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-mix-7", title: "混合练习 7：判断先做哪一步", equation: "100 + x = 250", answerValue: 150, knowledgePointId: "kp-equation-review", difficulty: 1, estimatedSeconds: 45 },
  { id: "q-mix-8", title: "混合练习 8：判断先做哪一步", equation: "3x = x + 100", answerValue: 50, knowledgePointId: "kp-equation-review", difficulty: 4, estimatedSeconds: 70 },
  { id: "q-mix-9", title: "混合练习 9：判断先做哪一步", equation: "8x - 4 × 14 = 0", answerValue: 7, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-10", title: "混合练习 10：判断先做哪一步", equation: "20 - x = 9", answerValue: 11, knowledgePointId: "kp-equation-review", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-mix-11", title: "混合练习 11：判断先做哪一步", equation: "9m - 27 = 9", answerValue: 4, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60, variable: "m" },
  { id: "q-mix-12", title: "混合练习 12：判断先做哪一步", equation: "3x + 2x + x = 42", answerValue: 7, knowledgePointId: "kp-equation-review", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-mix-13", title: "混合练习 13：判断先做哪一步", equation: "78 ÷ x = 6", answerValue: 13, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-14", title: "混合练习 14：判断先做哪一步", equation: "4x + 12 = 60", answerValue: 12, knowledgePointId: "kp-equation-review", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-mix-15", title: "混合练习 15：判断先做哪一步", equation: "2(x - 16) = 8", answerValue: 20, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-16", title: "混合练习 16：判断先做哪一步", equation: "7x = 28", answerValue: 4, knowledgePointId: "kp-equation-review", difficulty: 1, estimatedSeconds: 45 },
  { id: "q-mix-17", title: "混合练习 17：判断先做哪一步", equation: "2x + 23 × 4 = 134", answerValue: 21, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-18", title: "混合练习 18：判断先做哪一步", equation: "x - 21 = 30", answerValue: 51, knowledgePointId: "kp-equation-review", difficulty: 1, estimatedSeconds: 45 },
  { id: "q-mix-19", title: "混合练习 19：判断先做哪一步", equation: "5x - 9 = 12 - 2x", answerValue: 3, knowledgePointId: "kp-equation-review", difficulty: 4, estimatedSeconds: 70 },
  { id: "q-mix-20", title: "混合练习 20：判断先做哪一步", equation: "5x + 6x = 121", answerValue: 11, knowledgePointId: "kp-equation-review", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-mix-21", title: "混合练习 21：判断先做哪一步", equation: "x ÷ 7 = 3", answerValue: 21, knowledgePointId: "kp-equation-review", difficulty: 1, estimatedSeconds: 45 },
  { id: "q-mix-22", title: "混合练习 22：判断先做哪一步", equation: "23x + 7 × 8 = 102", answerValue: 2, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-23", title: "混合练习 23：判断先做哪一步", equation: "(5x - 12) × 8 = 24", answerValue: 3, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-24", title: "混合练习 24：判断先做哪一步", equation: "23 - x = 17", answerValue: 6, knowledgePointId: "kp-equation-review", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-mix-25", title: "混合练习 25：判断先做哪一步", equation: "9x - 40 = 5", answerValue: 5, knowledgePointId: "kp-equation-review", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-mix-26", title: "混合练习 26：判断先做哪一步", equation: "26 + x = 36", answerValue: 10, knowledgePointId: "kp-equation-review", difficulty: 1, estimatedSeconds: 45 },
  { id: "q-mix-27", title: "混合练习 27：判断先做哪一步", equation: "6x - 8 = 4x + 4", answerValue: 6, knowledgePointId: "kp-equation-review", difficulty: 4, estimatedSeconds: 70 },
  { id: "q-mix-28", title: "混合练习 28：判断先做哪一步", equation: "15x - 3x = 432", answerValue: 36, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-29", title: "混合练习 29：判断先做哪一步", equation: "8x - 27 ÷ 3 = 15", answerValue: 3, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-30", title: "混合练习 30：判断先做哪一步", equation: "96 ÷ x = 12", answerValue: 8, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-31", title: "混合练习 31：判断先做哪一步", equation: "4x - 3 × 9 = 23", answerValue: 12.5, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-32", title: "混合练习 32：判断先做哪一步", equation: "3(x - 6) = 27", answerValue: 15, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-33", title: "混合练习 33：判断先做哪一步", equation: "x + 10x = 121", answerValue: 11, knowledgePointId: "kp-equation-review", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-mix-34", title: "混合练习 34：判断先做哪一步", equation: "20x = 600", answerValue: 30, knowledgePointId: "kp-equation-review", difficulty: 1, estimatedSeconds: 45 },
  { id: "q-mix-35", title: "混合练习 35：判断先做哪一步", equation: "50 - 5x = 30", answerValue: 4, knowledgePointId: "kp-equation-review", difficulty: 4, estimatedSeconds: 70 },
  { id: "q-mix-36", title: "混合练习 36：判断先做哪一步", equation: "7x - 6 = 15", answerValue: 3, knowledgePointId: "kp-equation-review", difficulty: 2, estimatedSeconds: 50 },
  { id: "q-mix-37", title: "混合练习 37：判断先做哪一步", equation: "5 × (x - 6) = 210", answerValue: 48, knowledgePointId: "kp-equation-review", difficulty: 3, estimatedSeconds: 60 },
  { id: "q-mix-38", title: "混合练习 38：判断先做哪一步", equation: "49 + x = 107", answerValue: 58, knowledgePointId: "kp-equation-review", difficulty: 1, estimatedSeconds: 45 },
  { id: "q-mix-39", title: "混合练习 39：判断先做哪一步", equation: "12 - 6x = 8 - 2x", answerValue: 1, knowledgePointId: "kp-equation-review", difficulty: 4, estimatedSeconds: 70 },
  { id: "q-mix-40", title: "混合练习 40：判断先做哪一步", equation: "6x - 18 = 30", answerValue: 8, knowledgePointId: "kp-equation-review", difficulty: 2, estimatedSeconds: 50 }
];

const equationQuestions = equationQuestionSeeds.map(makeEquationQuestion);

function answerFor(questionId: string) {
  return equationQuestions.find((question) => question.id === questionId)?.answer ?? [];
}

function firstWrongAnswerFor(questionId: string) {
  const question = equationQuestions.find((item) => item.id === questionId);
  return question?.options.find((option) => !question.answer.includes(option.id))?.id ?? "a";
}

export const initialClassroomState: ClassroomState = {
  className: "四年级 2 班",
  teacherName: "林老师",
  students: [
    { id: "stu-1", name: "王小明", classId: "class-1", teamId: "team-star", avatarCode: "WM" },
    { id: "stu-2", name: "李小雨", classId: "class-1", teamId: "team-star", avatarCode: "LY" },
    { id: "stu-3", name: "赵一诺", classId: "class-1", teamId: "team-star", avatarCode: "ZY" },
    { id: "stu-4", name: "陈可乐", classId: "class-1", teamId: "team-rocket", avatarCode: "CK" },
    { id: "stu-5", name: "周安安", classId: "class-1", teamId: "team-rocket", avatarCode: "ZA" },
    { id: "stu-6", name: "孙嘉木", classId: "class-1", teamId: "team-rocket", avatarCode: "SJ" },
    { id: "stu-7", name: "何晴晴", classId: "class-1", teamId: "team-rainbow", avatarCode: "HQ" },
    { id: "stu-8", name: "吴朵朵", classId: "class-1", teamId: "team-rainbow", avatarCode: "WD" },
    { id: "stu-9", name: "唐乐乐", classId: "class-1", teamId: "team-rainbow", avatarCode: "TL" }
  ],
  teams: [
    {
      id: "team-star",
      name: "星星队",
      color: "#f6b333",
      mascot: "星核精灵",
      level: 7,
      xp: 86,
      coins: 260,
      energy: 76,
      badges: ["连续思考", "口算先锋"],
      streak: 2
    },
    {
      id: "team-rocket",
      name: "火箭队",
      color: "#2364d2",
      mascot: "推进号",
      level: 4,
      xp: 42,
      coins: 220,
      energy: 63,
      badges: ["协作达人"],
      streak: 1
    },
    {
      id: "team-rainbow",
      name: "彩虹队",
      color: "#1f9d8f",
      mascot: "棱镜侠",
      level: 1,
      xp: 96,
      coins: 235,
      energy: 69,
      badges: ["勇敢尝试"],
      streak: 0
    }
  ],
  knowledgePoints: [
    { id: "kp-equation-add-sub", name: "加减一步方程", unit: "解方程", grade: "四年级" },
    { id: "kp-equation-mul-div", name: "乘除一步方程", unit: "解方程", grade: "四年级" },
    { id: "kp-equation-inverse", name: "逆向方程", unit: "解方程", grade: "四年级" },
    { id: "kp-equation-two-step", name: "两步方程", unit: "解方程", grade: "四年级" },
    { id: "kp-equation-mixed-arithmetic", name: "算式混合方程", unit: "解方程", grade: "四年级" },
    { id: "kp-equation-parentheses", name: "含括号方程", unit: "解方程", grade: "四年级" },
    { id: "kp-equation-combine-like", name: "合并同类项", unit: "解方程", grade: "四年级" },
    { id: "kp-equation-both-sides", name: "两边含未知数", unit: "解方程", grade: "四年级" },
    { id: "kp-equation-review", name: "混合练习", unit: "解方程", grade: "四年级" }
  ],
  questions: equationQuestions,
  lesson: {
    id: "lesson-equation-1",
    title: "四年级下册数学：解方程题型练习",
    chapter: "第五单元 · 解方程",
    questionIds: equationQuestions.map((question) => question.id)
  },
  session: {
    id: "session-1",
    lessonId: "lesson-equation-1",
    classId: "class-1",
    code: "314159",
    phase: "ready",
    currentQuestionIndex: 0,
    showExplanation: false
  },
  submissions: [
    {
      id: "sub-1",
      sessionId: "session-1",
      questionId: "q-type7-1",
      teamId: "team-star",
      studentId: "stu-1",
      answer: answerFor("q-type7-1"),
      submittedAt: seedTimes.sub1,
      secondsUsed: 28,
      result: "correct"
    },
    {
      id: "sub-2",
      sessionId: "session-1",
      questionId: "q-type2-2",
      teamId: "team-rocket",
      studentId: "stu-4",
      answer: [firstWrongAnswerFor("q-type2-2")],
      submittedAt: seedTimes.sub2,
      secondsUsed: 32,
      result: "wrong"
    },
    {
      id: "sub-3",
      sessionId: "session-1",
      questionId: "q-type1-2",
      teamId: "team-rainbow",
      studentId: "stu-7",
      answer: answerFor("q-type1-2"),
      submittedAt: seedTimes.sub3,
      secondsUsed: 24,
      result: "correct"
    }
  ],
  rewards: [
    {
      id: "rew-1",
      sessionId: "session-1",
      questionId: "q-type7-1",
      teamId: "team-star",
      kind: "xp",
      amount: 14,
      label: "快速答对",
      reason: "合并同类项题答对且用时少于 30 秒",
      createdAt: seedTimes.reward1
    },
    {
      id: "rew-2",
      sessionId: "session-1",
      questionId: "q-type1-2",
      teamId: "team-rainbow",
      kind: "badge",
      amount: 1,
      label: "勇敢尝试",
      reason: "代表小组主动讲解解方程思路",
      createdAt: seedTimes.reward2
    }
  ],
  shopItems: [
    {
      id: "shop-1",
      name: "队旗光环",
      type: "virtual",
      cost: 80,
      stock: 99,
      description: "大屏展示时给小组队旗增加光环。"
    },
    {
      id: "shop-2",
      name: "提示卡",
      type: "virtual",
      cost: 120,
      stock: 20,
      description: "课堂中可请求一次老师提示。"
    },
    {
      id: "shop-3",
      name: "课间小奖励券",
      type: "real",
      cost: 200,
      stock: 8,
      description: "老师线下确认发放的小奖励。"
    }
  ],
  orders: [
    {
      id: "order-1",
      itemId: "shop-1",
      teamId: "team-star",
      status: "fulfilled",
      createdAt: seedTimes.order1
    }
  ],
  auditLogs: [
    {
      id: "audit-1",
      actor: "林老师",
      action: "创建课堂",
      target: "四年级下册数学：解方程题型练习",
      createdAt: seedTimes.audit1
    },
    {
      id: "audit-2",
      actor: "系统",
      action: "发放奖励",
      target: "星星队 +14 XP",
      createdAt: seedTimes.audit2
    }
  ]
};
