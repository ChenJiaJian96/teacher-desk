import assert from "node:assert/strict";
import { test } from "node:test";
import { getComboStatus } from "./student-fun";

test("getComboStatus returns a warmup stage before combo starts", () => {
  assert.deepEqual(getComboStatus(0), {
    accent: "#94a3b8",
    nextTarget: 2,
    progressPercent: 0,
    stage: "warmup",
    subtitle: "再答对 2 题点亮连击引擎",
    title: "热身中"
  });
});

test("getComboStatus returns the overdrive stage for mid combo streaks", () => {
  assert.deepEqual(getComboStatus(5), {
    accent: "#f6b333",
    nextTarget: 6,
    progressPercent: 50,
    stage: "overdrive",
    subtitle: "再答对 1 题触发满功率播报",
    title: "超频连击"
  });
});

test("getComboStatus caps at legendary when streak is already high", () => {
  assert.deepEqual(getComboStatus(8), {
    accent: "#ff6b6b",
    nextTarget: null,
    progressPercent: 100,
    stage: "legendary",
    subtitle: "全队进入传奇节奏，保持手感",
    title: "传奇连胜"
  });
});
