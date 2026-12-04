import "server-only";
import { headers } from "next/headers";
import { auth } from "./services/auth";

export { auth };

export async function getSession() {
  return auth.api.getSession({ headers: await headers() });
}