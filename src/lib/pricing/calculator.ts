export interface PricingConfig {
  minimumOrderPaise: number;
  deliveryFeePaise: number;
  freeDeliveryThresholdPaise: number;
}

export interface OrderPricingLine {
  unitPricePaise: number;
  quantity: number;
}

export interface OrderQuoteResult {
  subtotalPaise: number;
  deliveryFeePaise: number;
  discountPaise: number;
  totalPaise: number;
  meetsMinimumOrder: boolean;
  freeDeliveryApplied: boolean;
  amountNeededForFreeDeliveryPaise: number;
}

export function calculateOrderQuote(
  lines: OrderPricingLine[],
  config: PricingConfig
): OrderQuoteResult {
  let subtotalPaise = 0;
  for (const line of lines) {
    if (!Number.isInteger(line.unitPricePaise) || line.unitPricePaise < 0) {
      throw new Error("Invalid unit price in paise.");
    }
    if (!Number.isInteger(line.quantity) || line.quantity <= 0) {
      throw new Error("Quantity must be a positive integer.");
    }
    subtotalPaise += line.unitPricePaise * line.quantity;
  }

  const meetsMinimumOrder = subtotalPaise >= config.minimumOrderPaise;
  const freeDeliveryApplied =
    config.freeDeliveryThresholdPaise > 0 &&
    subtotalPaise >= config.freeDeliveryThresholdPaise;

  const deliveryFeePaise =
    subtotalPaise === 0 ? 0 : freeDeliveryApplied ? 0 : config.deliveryFeePaise;

  const discountPaise = 0;
  const totalPaise = subtotalPaise + deliveryFeePaise - discountPaise;
  const amountNeededForFreeDeliveryPaise =
    config.freeDeliveryThresholdPaise > subtotalPaise
      ? config.freeDeliveryThresholdPaise - subtotalPaise
      : 0;

  return {
    subtotalPaise,
    deliveryFeePaise,
    discountPaise,
    totalPaise,
    meetsMinimumOrder,
    freeDeliveryApplied,
    amountNeededForFreeDeliveryPaise,
  };
}
