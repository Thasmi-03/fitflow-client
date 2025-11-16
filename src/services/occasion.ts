// src/services/occasion.ts
import axios from "axios";
import { OccasionFormValues } from "@/components/OccasionNewForm";

// Fetch all occasions
export const getOccasions = async () => {
  const res = await axios.get("/api/occasion");
  return res.data.data;
};

// Create a new occasion
export const createOccasion = async (payload: Partial<OccasionFormValues>) => {
  const res = await axios.post("/api/occasion", payload);
  return res.data;
};

// Delete an occasion
export const deleteOccasion = async (id: string) => {
  await axios.delete(`/api/occasion/${id}`);
};
