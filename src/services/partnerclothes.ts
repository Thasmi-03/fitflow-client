import axios from "axios";

const API_URL = "https://fit-flow-api.vercel.app/api/partnerclothes/public";

export const getPartnerClothes = async () => {
  try {
    const response = await axios.get(API_URL);
    console.log("Partner clothes response:", response.data);
    return response.data;
  } catch (error: any) {
    console.error("Failed to fetch partner clothes", error.response?.status, error.response?.data || error);
    return [];
  }
};
