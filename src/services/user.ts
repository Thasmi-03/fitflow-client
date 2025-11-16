// services/user.ts
import axios from "axios"
import { UserItem } from "@/types/user"

export const getUsers = async (token?: string): Promise<UserItem[]> => {
  if (!token) throw new Error("No token provided")

  const res = await axios.get("https://fit-flow-api.vercel.app/api/users", {
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
  })

  return res.data
}
