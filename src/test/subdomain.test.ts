import { describe, expect, it } from "vitest";

import { classify, nameProblem, normalizeName } from "@/lib/subdomain";

const response = { status: 404, serveError: null, location: null, deploymentId: null };

describe("availability", () => {
  it("is free only when Lovable says no project is there", () => {
    expect(classify({ ...response, serveError: "project_not_found" })).toBe("available");
    expect(classify(response)).toBe("unknown");
    expect(classify({ ...response, status: 522 })).toBe("unknown");
    expect(classify({ ...response, serveError: "something_new" })).toBe("unknown");
  });

  it("counts unpublished projects and live sites as taken", () => {
    expect(classify({ ...response, serveError: "not_published" })).toBe("claimed");
    expect(classify({ ...response, status: 200 })).toBe("live");
  });

  it("spots blocked names", () => {
    expect(classify({ ...response, status: 302, location: "/blocked" })).toBe("blocked");
  });
});

describe("names", () => {
  it("accepts a pasted address", () => {
    expect(normalizeName(" https://My Shop.lovable.app/about ")).toBe("my-shop");
  });

  it("rejects what cannot be an address", () => {
    for (const name of ["", "a_b", "a.b", "-a", "a-", "a".repeat(64), "preview--x"]) {
      expect(nameProblem(name)).not.toBeNull();
    }
    expect(nameProblem("my-shop-2")).toBeNull();
  });
});
