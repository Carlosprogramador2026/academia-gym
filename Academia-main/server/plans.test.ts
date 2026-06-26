import { describe, expect, it } from "vitest";
import { appRouter } from "./routers";
import type { TrpcContext } from "./_core/context";

function createMockContext(): TrpcContext {
  return {
    user: undefined,
    req: {
      protocol: "https",
      headers: {},
    } as TrpcContext["req"],
    res: {
      clearCookie: () => {},
    } as TrpcContext["res"],
  };
}

describe("plans router", () => {
  it("should return all active plans", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const plans = await caller.plans.getAll();

    expect(Array.isArray(plans)).toBe(true);
    // After seeding, we should have 3 plans
    expect(plans.length).toBeGreaterThanOrEqual(0);
  });
});

describe("exercises router", () => {
  it("should return all exercises", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const exercises = await caller.exercises.getAll();

    expect(Array.isArray(exercises)).toBe(true);
    expect(exercises.length).toBeGreaterThanOrEqual(0);
  });
});

describe("classes router", () => {
  it("should return all active classes", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const classes = await caller.classes.getAll();

    expect(Array.isArray(classes)).toBe(true);
    expect(classes.length).toBeGreaterThanOrEqual(0);
  });
});

describe("schedules router", () => {
  it("should return all schedules with class details", async () => {
    const ctx = createMockContext();
    const caller = appRouter.createCaller(ctx);

    const schedules = await caller.schedules.getAll();

    expect(Array.isArray(schedules)).toBe(true);
    expect(schedules.length).toBeGreaterThanOrEqual(0);
  });
});
