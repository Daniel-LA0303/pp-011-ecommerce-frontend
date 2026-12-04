export interface PaymentMethod {
  methodId: string;
  userId: string;
  code: string;
  description: string | null;
  provider: string;
  type: string;
  externalId: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  funding: string | null;
  isDefault: boolean;
}

export interface CreatePaymentMethodRequest {
  userId: string;
  provider: "STRIPE";
  type: "CARD";
  externalId: string;
  brand: string;
  last4: string;
  expMonth: number;
  expYear: number;
  isDefault: boolean;
  providerRaw: Record<string, unknown>;
}
