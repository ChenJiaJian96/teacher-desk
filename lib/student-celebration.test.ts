import assert from "node:assert/strict";
import { test } from "node:test";
import { createCorrectAnswerCelebration } from "./student-celebration";
import type { Question, Team } from "./types";

const question: Question = {
  id: "q-demo",
  type: "single",
  title: "第 1 关",
  body: "3 + 4 = ?",
  options: [
    { id: "a", label: "A", text: "6" },
    { id: "b", label: "B", text: "7" }
  ],
  answer: ["b"],
  explanation: "3 + 4 = 7",
  difficulty: 3,
  estimatedSeconds: 30,
  knowledgePointIds: ["kp-add"]
};

const team: Team = {
  id: "team-1",
  name: "火箭队",
  color: "#e85d4f",
  mascot: "R",
  level: 2,
  xp: 20,
  coins: 8,
  energy: 70,
  badges: [],
  streak: 1
};

test("createCorrectAnswerCelebration returns a full score summary for a correct student answer", () => {
  const celebration = createCorrectAnswerCelebration({
    answer: ["b"],
    question,
    secondsUsed: 10,
    team
  });

  assert.deepEqual(celebration, {
    coins: 8,
    isCorrect: true,
    rewards: [
      { amount: 20, label: "快速答对", kind: "xp" },
      { amount: 8, label: "金币", kind: "coins" }
    ],
    streak: 2,
    teamColor: "#e85d4f",
    teamName: "火箭队",
    xp: 20
  });
});

test("createCorrectAnswerCelebration suppresses animation data for a wrong answer", () => {
  const celebration = createCorrectAnswerCelebration({
    answer: ["a"],
    question,
    secondsUsed: 10,
    team
  });

  assert.deepEqual(celebration, {
    coins: 0,
    isCorrect: false,
    rewards: [],
    streak: 0,
    teamColor: "#e85d4f",
    teamName: "火箭队",
    xp: 0
  });
});
