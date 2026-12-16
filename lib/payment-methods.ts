const LOGO_DEV_TOKEN = process.env.NEXT_PUBLIC_LOGO_DEV_TOKEN;

export interface PaymentMethodItem {
  name: string;
  logo: string;
}

/** Shared list of accepted card and payment gateways rendered across Finance views. */
export const PAYMENT_OPTIONS: PaymentMethodItem[] = [
  { name: 'MasterCard', logo: `https://img.logo.dev/mastercard.com?token=${LOGO_DEV_TOKEN}&format=webp` },
  { name: 'Visa', logo: `https://img.logo.dev/visa.com?token=${LOGO_DEV_TOKEN}&format=webp` },
  { name: 'Diners Club', logo: `https://img.logo.dev/dinersclub.com?token=${LOGO_DEV_TOKEN}&format=webp` },
  { name: 'Amex', logo: `https://img.logo.dev/americanexpress.com?token=${LOGO_DEV_TOKEN}&format=webp` },
  { name: 'Razorpay', logo: `https://img.logo.dev/razorpay.com?token=${LOGO_DEV_TOKEN}&format=webp` },
];
