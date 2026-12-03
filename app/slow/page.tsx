import { connection } from "next/server";
import { Widget } from "./widget";

export default async function Page() {
  await connection();
  await new Promise((resolve) => setTimeout(resolve, 300));
  return (
    <div id="done">
      slow page <Widget />
    </div>
  );
}
