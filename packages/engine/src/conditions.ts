import type { AdventurePackage, ConditionDefinition, StateStore } from "./types.js";

export function evaluateCondition(
  pkg: AdventurePackage,
  state: StateStore,
  conditionId: string,
  stack: string[] = [],
): boolean {
  if (stack.includes(conditionId)) {
    throw new Error(`Circular condition reference: ${conditionId}`);
  }
  const def = pkg.conditions.find((c) => c.id === conditionId);
  if (!def) {
    throw new Error(`Unknown condition: ${conditionId}`);
  }
  return evalNode(pkg, state, def, [...stack, conditionId]);
}

function evalNode(
  pkg: AdventurePackage,
  state: StateStore,
  def: ConditionDefinition,
  stack: string[],
): boolean {
  const params = def.parameters ?? {};

  switch (def.type) {
    case "inventory_contains": {
      const item = params.item as string;
      return state.world_state.inventory.includes(item);
    }
    case "flag_equals": {
      const flag = params.flag as string;
      const value = params.value as boolean;
      return (state.world_state.flags[flag] ?? false) === value;
    }
    case "timer_active": {
      const timerId = params.timer as string;
      const inst = state.world_state.timers[timerId];
      return inst?.state === "active";
    }
    case "timer_expired": {
      const timerId = params.timer as string;
      const inst = state.world_state.timers[timerId];
      return inst?.state === "expired";
    }
    case "current_room": {
      const room = params.room as string;
      return state.player_state.current_room === room;
    }
    case "hp_at_least":
      return state.player_state.hp >= (params.value as number);
    case "hp_at_most":
      return state.player_state.hp <= (params.value as number);
    case "hp_equals":
      return state.player_state.hp === (params.value as number);
    case "score_at_least":
      return state.player_state.score >= (params.value as number);
    case "score_at_most":
      return state.player_state.score <= (params.value as number);
    case "score_equals":
      return state.player_state.score === (params.value as number);
    case "and": {
      const operands = params.operands as string[];
      return operands.every((id) => evaluateCondition(pkg, state, id, stack));
    }
    case "or": {
      const operands = params.operands as string[];
      return operands.some((id) => evaluateCondition(pkg, state, id, stack));
    }
    case "not": {
      const operands = params.operands as string[];
      if (operands.length !== 1) {
        throw new Error(`NOT condition requires one operand: ${def.id}`);
      }
      return !evaluateCondition(pkg, state, operands[0], stack);
    }
    default:
      throw new Error(`Unsupported condition type: ${def.type}`);
  }
}

export function isAccessible(
  pkg: AdventurePackage,
  state: StateStore,
  requiredCondition?: string,
): boolean {
  if (!requiredCondition) {
    return true;
  }
  return evaluateCondition(pkg, state, requiredCondition);
}