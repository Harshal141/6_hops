import { describe, expect, it } from "vitest";
import { degreeLabel } from "./degree";

describe("degreeLabel", () => {
  it("uses st/nd/rd for 1 to 3", () => {
    expect(degreeLabel(1)).toBe("1st");
    expect(degreeLabel(2)).toBe("2nd");
    expect(degreeLabel(3)).toBe("3rd");
  });

  it("uses th from 4, and for 11 to 13", () => {
    expect(degreeLabel(4)).toBe("4th");
    expect(degreeLabel(6)).toBe("6th");
    expect(degreeLabel(11)).toBe("11th");
    expect(degreeLabel(12)).toBe("12th");
    expect(degreeLabel(22)).toBe("22nd");
  });
});
