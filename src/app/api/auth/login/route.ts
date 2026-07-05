export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { login } from "@/server/controllers/auth.controller";

export async function POST(request: NextRequest): Promise<Response> {
  return login(request);
}
