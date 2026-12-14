import { describe, expect, it } from "vitest";
import { createInitialState } from "./events.js";
import { interpolateTimerPlaceholders, resolveDescriptionVariants } from "./descriptions.js";
import type { AdventurePackage } from "./types.js";

describe("timer placeholders in descriptions", () => {
  const state = createInitialState();
  state.world_state.timers.gate_seal = {
    state: "active",
    expires_at: "2030-06-07T14:30:00.000Z",
  };

  it("replaces {timer:id} with formatted clock time", () => {
    const text = interpolateTimerPlaceholders(
      state,
      "Wait until {timer:gate_seal} to enter.",
    );
    expect(text).toMatch(/Wait until .+ to enter\./);
    expect(text).not.toContain("{timer:");
  });

  it("replaces {time} when default timer id is provided", () => {
    const text = interpolateTimerPlaceholders(state, "Try again after {time}.", "gate_seal");
    expect(text).toMatch(/Try again after .+\./);
    expect(text).not.toContain("{time}");
  });

  it("applies placeholders in resolved room text", () => {
    const pkg = { conditions: [] } as AdventurePackage;
    const resolved = resolveDescriptionVariants(
      pkg,
      state,
      "Wait until {timer:gate_seal} to continue.",
    );
    expect(resolved).not.toContain("{timer:");
    expect(resolved).toMatch(/Wait until .+ to continue\./);
  });
});