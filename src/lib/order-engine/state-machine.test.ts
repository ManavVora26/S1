import { describe, it, expect } from "vitest";
import { canRolePerformTransition, isValidStatusTransition } from "./state-machine";

describe("Order state machine", () => {
  it("allows valid sequential lifecycle transitions", () => {
    expect(isValidStatusTransition("PENDING", "ACCEPTED")).toBe(true);
    expect(isValidStatusTransition("ACCEPTED", "PREPARING")).toBe(true);
    expect(isValidStatusTransition("PREPARING", "READY_FOR_PICKUP")).toBe(true);
    expect(isValidStatusTransition("READY_FOR_PICKUP", "DELIVERY_ASSIGNED")).toBe(true);
    expect(isValidStatusTransition("DELIVERY_ASSIGNED", "PICKED_UP")).toBe(true);
    expect(isValidStatusTransition("PICKED_UP", "OUT_FOR_DELIVERY")).toBe(true);
    expect(isValidStatusTransition("OUT_FOR_DELIVERY", "DELIVERED")).toBe(true);
  });

  it("blocks skipping stages or mutating terminal states", () => {
    expect(isValidStatusTransition("PENDING", "DELIVERED")).toBe(false);
    expect(isValidStatusTransition("DELIVERY_ASSIGNED", "DELIVERED")).toBe(false);
    expect(isValidStatusTransition("DELIVERED", "CANCELLED")).toBe(false);
    expect(isValidStatusTransition("REJECTED", "ACCEPTED")).toBe(false);
  });

  it("enforces role permissions per transition", () => {
    expect(canRolePerformTransition("CUSTOMER", "PENDING", "ACCEPTED").allowed).toBe(false);
    expect(canRolePerformTransition("MERCHANT", "PENDING", "ACCEPTED").allowed).toBe(true);
    expect(canRolePerformTransition("MERCHANT", "READY_FOR_PICKUP", "DELIVERY_ASSIGNED").allowed).toBe(false);
    expect(canRolePerformTransition("DELIVERY_PARTNER", "OUT_FOR_DELIVERY", "DELIVERED").allowed).toBe(true);
    expect(canRolePerformTransition("ADMIN", "OUT_FOR_DELIVERY", "DELIVERED").allowed).toBe(false);
  });
});
