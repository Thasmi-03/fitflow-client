import axios from "axios";

const API_URL = process.env.NEXT_PUBLIC_API_BASE
  ? `${process.env.NEXT_PUBLIC_API_BASE.replace(/\/$/, "")}/stylers`
  : "https://fit-flow-api.vercel.app/api/stylers";

export const getStylers = async () => {
  try {
    const res = await axios.get(API_URL);
    console.log("Stylers response:", res.data);
    return res.data.stylers ?? res.data;
  } catch (err) {
    console.error("Failed to fetch stylers from:", API_URL, err);
    return [];
  }
};
