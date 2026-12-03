import { connection } from "next/server";

export default async function Page() {
  await connection();
  await new Promise((resolve) => setTimeout(resolve, 300));
  return <p id="done">other page</p>;
}
