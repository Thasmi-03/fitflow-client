import axios from "axios";

const API_URL = "https://fit-flow-api.vercel.app/api/partnerclothes";

export const getPartnerClothes = async () => {
  const response = await axios.get(API_URL);
  console.log(response);

  return response.data;
};
