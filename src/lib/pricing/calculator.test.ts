import { describe, it, expect } from "vitest";
import { calculateOrderQuote } from "./calculator";

describe("calculateOrderQuote", () => {
  const config = {
    minimumOrderPaise: 9900,
    deliveryFeePaise: 2500,
    freeDeliveryThresholdPaise: 49900,
  };

  it("calculates subtotal, delivery fee, and total in integer paise", () => {
    const quote = calculateOrderQuote(
      [
        { unitPricePaise: 2800, quantity: 2 },
        { unitPricePaise: 14500, quantity: 1 },
      ],
      config
    );
    expect(quote.subtotalPaise).toBe(20100);
    expect(quote.deliveryFeePaise).toBe(2500);
    expect(quote.totalPaise).toBe(22600);
    expect(quote.meetsMinimumOrder).toBe(true);
    expect(quote.freeDeliveryApplied).toBe(false);
    expect(quote.amountNeededForFreeDeliveryPaise).toBe(29800);
  });

  it("applies free delivery when subtotal meets threshold", () => {
    const quote = calculateOrderQuote(
      [{ unitPricePaise: 25000, quantity: 2 }],
      config
    );
    expect(quote.subtotalPaise).toBe(50000);
    expect(quote.deliveryFeePaise).toBe(0);
    expect(quote.totalPaise).toBe(50000);
    expect(quote.freeDeliveryApplied).toBe(true);
    expect(quote.amountNeededForFreeDeliveryPaise).toBe(0);
  });

  it("flags orders below minimum order threshold", () => {
    const quote = calculateOrderQuote([{ unitPricePaise: 3000, quantity: 2 }], config);
    expect(quote.subtotalPaise).toBe(6000);
    expect(quote.meetsMinimumOrder).toBe(false);
  });

  it("rejects non-positive quantities", () => {
    expect(() =>
      calculateOrderQuote([{ unitPricePaise: 1000, quantity: 0 }], config)
    ).toThrow();
  });
});
