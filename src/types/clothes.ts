export interface ClothesItem {
  _id: string;
  partner: string; 
  images: string[];
  itemName?: string;
  category: "top" | "bottom" | "dress" | "outerwear" | "shoes" | "accessory" | "other";
  brand?: string;
  color?: string[];
  material?: string;
  size?: string;
  season?: ("spring" | "summer" | "autumn" | "winter" | "all")[];
  occasionTags?: string[];
  purchasedAt?: string; 
  usageCount?: number;
  wearable?: boolean;
  isArchived?: boolean;
  createdAt?: string; 
  updatedAt?: string; 
}
