import axios from "axios";

const API_URL = "https://fit-flow-api.vercel.app/api/clothes";

export const getClothes = async () => {
  const response = await axios.get(API_URL);
  console.log(response);
  
  return response.data; 
};
