export interface OccasionItem {
  _id: string;
  userId: string;               
  title: string;                
  type?: string;                
  date: string;                 
  location?: string;
  dressCode?: string;
  notes?: string;
  clothesList?: string[];       
  createdAt?: string;           
  updatedAt?: string;           
}
