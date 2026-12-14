import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import { normalizePuzzleAnswer, puzzleAcceptsAnswer } from "./puzzle.js";
import { parseAdventurePackage } from "./parse.js";
import { GameRuntime } from "./runtime.js";

describe("puzzle answers", () => {
  it("normalizes case and surrounding whitespace", () => {
    expect(normalizePuzzleAnswer("  ToWer ")).toBe("tower");
  });

  it("accepts any listed solution case-insensitively", () => {
    const puzzle = {
      id: "p",
      completion_flag: "p_done",
      solutions: ["Black Tower", "tower"],
      success_message: "Well done!",
    };
    expect(puzzleAcceptsAnswer(puzzle, "TOWER")).toBe(true);
    expect(puzzleAcceptsAnswer(puzzle, "black tower")).toBe(true);
    expect(puzzleAcceptsAnswer(puzzle, "crypt")).toBe(false);
    expect(puzzleAcceptsAnswer(puzzle, "   ")).toBe(false);
  });
});

describe("object puzzle flow", () => {
  const yaml = `
adventure:
  id: puzzle_demo
  title: Demo
  version: "1"
  entry_room: hall
rooms:
  - id: hall
    title: Hall
    description: A hall.
    objects: [rune_stone]
puzzles:
  - id: rune_quiz
    completion_flag: rune_quiz_solved
    solutions: [thorn, rose]
    success_message: Well done! The stone warms under your palm.
objects:
  - id: rune_stone
    title: Rune Stone
    description: What pricked the prince and bloomed in winter?
    puzzle: rune_quiz
events: []
conditions: []
items: []
monsters: []
timers: []
qr_mappings: []
`;

  it("sets flag and success message on correct answer", () => {
    const pkg = parseAdventurePackage(yaml);
    const rt = new GameRuntime(pkg);
    rt.enterEntryRoom();
    rt.examineObject("rune_stone");
    expect(rt.buildView().puzzle_prompt?.accepts_input).toBe(true);

    const wrong = rt.submitPuzzleAnswer("rune_quiz", "wire");
    expect(wrong.ok).toBe(false);
    expect(wrong.view.status_message).toMatch(/does not match/i);

    const ok = rt.submitPuzzleAnswer("rune_quiz", "Rose");
    expect(ok.ok).toBe(true);
    expect(ok.view.status_message).toMatch(/well done/i);
    expect(ok.view.flags.rune_quiz_solved).toBe(true);
    expect(ok.view.puzzle_prompt?.accepts_input).toBe(false);
  });
});

describe("Black Tower rune pedestal", () => {
  const towerYaml = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), "../../../adventures/black_tower/adventure.yaml"),
    "utf8",
  );

  it("validates puzzle definitions", () => {
    const pkg = parseAdventurePackage(towerYaml);
    expect(pkg.puzzles.some((p) => p.id === "tower_rune_quiz")).toBe(true);
  });
});