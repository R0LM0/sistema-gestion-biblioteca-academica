import "server-only";

/**
 * Dashboard API controller: aggregate KPIs.
 */

import * as dashboardService from "@/server/services/dashboard.service";
import { apiResponse } from "@/server/utils/apiResponse";
import { handleError } from "@/server/middlewares/handleError";

export async function getSummary(): Promise<Response> {
  try {
    const summary = await dashboardService.getSummary();
    return apiResponse.success({ summary }, { message: "Resumen obtenido correctamente" });
  } catch (error) {
    return handleError(error);
  }
}
