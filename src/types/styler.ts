export interface StylerItem {
  _id: string;
  userId?: string; 
  name: string;
  bio?: string;
  gender?: "male" | "female" | "other";
  age?: number;
  country?: string;
  skinTone?: string;
  mood?: string;
  ratingAvg?: number;
  createdAt?: string;
  updatedAt?: string;
}
