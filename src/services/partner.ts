import axios from "axios";

// Backend API
const API_URL = "http://localhost:5000/api/partnerclothes";

export const getPartnerClothes = async () => {
  try {
    const token = localStorage.getItem("token") || "";
    const response = await axios.get(API_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data;
  } catch (error: any) {
    console.error("Failed to fetch partner clothes:", error);
    throw error;
  }
};
