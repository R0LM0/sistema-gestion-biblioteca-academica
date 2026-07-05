export const runtime = "nodejs";

import type { NextRequest } from "next/server";
import { register } from "@/server/controllers/auth.controller";

export async function POST(request: NextRequest): Promise<Response> {
  return register(request);
}
