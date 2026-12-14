import type { AdventurePackage, PuzzleDefinition, StateStore } from "./types.js";

export function normalizePuzzleAnswer(answer: string): string {
  return answer.trim().toLowerCase();
}

export function findPuzzle(
  pkg: AdventurePackage,
  puzzleId: string,
): PuzzleDefinition | undefined {
  return pkg.puzzles.find((p) => p.id === puzzleId);
}

export function isPuzzleComplete(pkg: AdventurePackage, state: StateStore, puzzleId: string): boolean {
  const puzzle = findPuzzle(pkg, puzzleId);
  if (!puzzle) {
    return false;
  }
  return state.world_state.flags[puzzle.completion_flag] === true;
}

export function puzzleAcceptsAnswer(puzzle: PuzzleDefinition, answer: string): boolean {
  const normalized = normalizePuzzleAnswer(answer);
  if (!normalized) {
    return false;
  }
  return puzzle.solutions.some((s) => normalizePuzzleAnswer(s) === normalized);
}