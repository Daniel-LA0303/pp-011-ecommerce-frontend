export enum RecipientType {
  USER = "USER",
  SELLER = "SELLER",
  ORGANIZATION = "ORGANIZATION"
}

export enum NotificationCategory {
  SYSTEM = "SYSTEM",
  CAMPAIGN = "CAMPAIGN",
  ORDER = "ORDER",
  PAYMENT = "PAYMENT",
  SHIPMENT = "SHIPMENT",
  SECURITY = "SECURITY"
}

export enum NotificationType {
  GENERIC = "GENERIC",
  ORDER_CREATED = "ORDER_CREATED",
  ORDER_DELIVERED = "ORDER_DELIVERED",
  ORDER_CANCELLED = "ORDER_CANCELLED",
  PAYMENT_SUCCESS = "PAYMENT_SUCCESS",
  PAYMENT_FAILED = "PAYMENT_FAILED",
  PAYMENT_REFUNDED = "PAYMENT_REFUNDED",
  SHIPMENT_DISPATCHED = "SHIPMENT_DISPATCHED",
  SHIPMENT_DELIVERED = "SHIPMENT_DELIVERED",
  CAMPAIGN_DISCOUNT = "CAMPAIGN_DISCOUNT",
  CAMPAIGN_PRODUCT_OFFER = "CAMPAIGN_PRODUCT_OFFER",
  ACCOUNT_ALERT = "ACCOUNT_ALERT"
}

export enum NotificationChannel {
  IN_APP = "IN_APP",
  EMAIL = "EMAIL"
}

export enum NotificationStatus {
  PENDING = "PENDING",
  SENT = "SENT",
  FAILED = "FAILED"
}

export interface NotificationResponse {
  id: string;
  recipientId: string;
  recipientType: RecipientType;
  recipientEmail: string | null;
  referenceId: string | null;
  title: string;
  message: string;
  category: NotificationCategory;
  type: NotificationType;
  channel: NotificationChannel;
  status: NotificationStatus;
  read: boolean;
  readAt: string | null;
  important: boolean;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}