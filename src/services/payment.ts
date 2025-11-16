import axios from "axios";

const API_URL = "https://fit-flow-api.vercel.app/api/payments";

export const getAllPayments = async () => {
  const response = await axios.get(API_URL);
  console.log(response);

  return response.data;
};
