import { cacheLife } from "next/cache";

import Portfolio from "@/components/Portfolio";
import Technology from "@/components/Technology";

async function getCopyrightYear() {
  "use cache";
  cacheLife("days");
  return new Date().getFullYear();
}

export default async function Home() {
  const year = await getCopyrightYear();

  return (
    <Portfolio year={year}>
      <Technology />
    </Portfolio>
  );
}
