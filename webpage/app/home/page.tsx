import { redirect } from "next/navigation";
import { getSession } from "../lib/session";
import HomeMenu from "../ui/home-menu";

export default async function HomePage() {
  const user = await getSession();

  if (!user) {
    redirect("/");
  }

  return <HomeMenu user={user} />;
}
