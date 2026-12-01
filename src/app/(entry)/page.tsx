import { redirect } from "next/navigation";

import { currentUser } from "@/features/auth/access";

export default async function Home() {
  const user = await currentUser();
  redirect(!user ? "/login" : user.role === "STAFF" ? "/staff" : "/student");
}
