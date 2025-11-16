export interface PaymentItem {
  _id: string;
  userId: string; 
  amount: number;
  currency?: "USD" | "EUR" | "GBP" | "LKR"; 
  method?: "card" | "paypal" | "stripe" | "bank_transfer" | "inapp"; 
  status?: "pending" | "completed" | "failed" | "refunded";
  description?: string;
  createdAt?: string; 
  updatedAt?: string; 
}
