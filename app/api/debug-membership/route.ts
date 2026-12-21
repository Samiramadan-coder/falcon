// TEMPORARY (QA): dumps GET /v1/me/membership for the signed-in user. Delete.
import { getMyMembership } from "@/lib/membership";

export async function GET() {
  return Response.json(await getMyMembership());
}
