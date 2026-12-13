import { describe, it, expect } from "vitest";
import { groupByNetwork, normalizePeopleMatch, type PeopleMatch } from "./search";

const gio = {
  id: "u-gio",
  user_id: "gio",
  name: "Gio Rossi",
  icon: null,
  title: "Streaming engineer",
  location: "Riyadh",
  score: 0.03,
  hops: 2,
};

describe("normalizePeopleMatch", () => {
  it("keeps the contract fields and drops the rest", () => {
    expect(normalizePeopleMatch(gio)).toEqual({
      id: "u-gio", user_id: "gio", name: "Gio Rossi", icon: null,
      title: "Streaming engineer", location: "Riyadh", hops: 2,
    });
  });

  it("treats a missing or odd hop count as outside the network", () => {
    expect(normalizePeopleMatch({ ...gio, hops: null })?.hops).toBeNull();
    expect(normalizePeopleMatch({ ...gio, hops: undefined })?.hops).toBeNull();
    expect(normalizePeopleMatch({ ...gio, hops: 0 })?.hops).toBeNull();
    expect(normalizePeopleMatch({ ...gio, hops: "x" })?.hops).toBeNull();
  });

  it("rejects a row with no id", () => {
    expect(normalizePeopleMatch({ ...gio, id: "" })).toBeNull();
    expect(normalizePeopleMatch(null)).toBeNull();
  });
});

describe("groupByNetwork", () => {
  it("splits by hops and keeps relevance order inside each group", () => {
    const rows = [
      { ...gio, id: "a", hops: null },
      { ...gio, id: "b", hops: 3 },
      { ...gio, id: "c", hops: 1 },
    ].map((r) => normalizePeopleMatch(r) as PeopleMatch);
    const { inNetwork, outside } = groupByNetwork(rows);
    expect(inNetwork.map((m) => m.id)).toEqual(["b", "c"]);
    expect(outside.map((m) => m.id)).toEqual(["a"]);
  });
});
