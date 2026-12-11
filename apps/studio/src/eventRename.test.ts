import { describe, expect, it } from "vitest";
import { createBlankAdventure } from "./blankAdventure";
import { renameEventIdInPackage } from "./eventRename";

describe("renameEventIdInPackage", () => {
  it("updates object interaction_events when event id changes", () => {
    const base = createBlankAdventure();
    let pkg = {
      ...base,
      objects: [
        {
          id: "doboz",
          title: "Doboz",
          description: "",
          interaction_events: ["take_new_item"],
        },
      ],
      timers: [
        {
          id: "pillango_jelen",
          duration_minutes: 2,
          expiration_event: "linger_expired",
        },
      ],
      events: [{ id: "take_new_item", actions: [] }],
    };
    pkg = renameEventIdInPackage(pkg, "take_new_item", "grab_item");
    pkg = renameEventIdInPackage(pkg, "linger_expired", "linger_done");
    expect(pkg.objects[0]!.interaction_events).toEqual(["grab_item"]);
    expect(pkg.timers[0]!.expiration_event).toBe("linger_done");
  });
});