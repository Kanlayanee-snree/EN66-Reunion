import { describe, expect, it } from "vitest";
import { getPreviewPath } from "./navigation";

describe("getPreviewPath", () => {
  it("takes a player from the invitation to the local preview", () => {
    expect(getPreviewPath()).toBe("/preview");
  });
});
