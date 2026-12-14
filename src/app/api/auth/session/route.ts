import { getSessionUser } from "@/lib/auth/session";
import { fail, ok } from "@/lib/http/response";

export async function GET() {
  try {
    const user = await getSessionUser();
    return ok({ user });
  } catch (err) {
    return fail(err);
  }
}
