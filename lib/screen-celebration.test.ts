import assert from "node:assert/strict";
import { test } from "node:test";
import { createScreenCorrectCelebration } from "./screen-celebration";
import type { ClassroomState } from "./types";

const state: ClassroomState = {
  className: "四年级 2 班",
  teacherName: "林老师",
  students: [{ id: "stu-1", name: "王小明", classId: "class-1", teamId: "team-star", avatarCode: "WM" }],
  teams: [
    {
      id: "team-star",
      name: "星星队",
      color: "#f6b333",
      mascot: "星核精灵",
      level: 3,
      xp: 36,
      coins: 22,
      energy: 80,
      badges: [],
      streak: 2
    }
  ],
  knowledgePoints: [{ id: "kp-1", name: "加减一步方程", unit: "解方程", grade: "四年级" }],
  questions: [
    {
      id: "q-1",
      type: "single",
      title: "题型一 1",
      body: "100 + x = 250",
      options: [
        { id: "a", label: "A", text: "120" },
        { id: "b", label: "B", text: "150" }
      ],
      answer: ["b"],
      explanation: "x = 150",
      difficulty: 3,
      estimatedSeconds: 40,
      knowledgePointIds: ["kp-1"]
    }
  ],
  lesson: {
    id: "lesson-1",
    title: "四年级下册数学：解方程题型练习",
    chapter: "解方程",
    questionIds: ["q-1"]
  },
  session: {
    id: "session-1",
    lessonId: "lesson-1",
    classId: "class-1",
    code: "123456",
    phase: "answering",
    currentQuestionIndex: 0,
    showExplanation: false
  },
  submissions: [],
  rewards: [],
  shopItems: [],
  orders: [],
  auditLogs: []
};

test("createScreenCorrectCelebration builds the screen payload for a correct student submission", () => {
  const celebration = createScreenCorrectCelebration(state, {
    id: "sub-1",
    sessionId: "session-1",
    questionId: "q-1",
    studentId: "stu-1",
    teamId: "team-star",
    answer: ["b"],
    submittedAt: "2026-05-31T08:00:00.000Z",
    secondsUsed: 18,
    result: "correct"
  });

  assert.deepEqual(celebration, {
    id: "sub-1",
    coins: 8,
    mascot: "星核精灵",
    questionTitle: "题型一 1",
    rewards: [
      { amount: 20, kind: "xp", label: "快速答对" },
      { amount: 8, kind: "coins", label: "金币" }
    ],
    streak: 2,
    studentName: "王小明",
    teamColor: "#f6b333",
    teamName: "星星队",
    xp: 20
  });
});

test("createScreenCorrectCelebration ignores non-student or wrong submissions", () => {
  assert.equal(
    createScreenCorrectCelebration(state, {
      id: "sub-2",
      sessionId: "session-1",
      questionId: "q-1",
      teamId: "team-star",
      answer: ["b"],
      submittedAt: "2026-05-31T08:00:00.000Z",
      secondsUsed: 18,
      result: "correct"
    }),
    null
  );

  assert.equal(
    createScreenCorrectCelebration(state, {
      id: "sub-3",
      sessionId: "session-1",
      questionId: "q-1",
      studentId: "stu-1",
      teamId: "team-star",
      answer: ["a"],
      submittedAt: "2026-05-31T08:00:00.000Z",
      secondsUsed: 18,
      result: "wrong"
    }),
    null
  );
});
