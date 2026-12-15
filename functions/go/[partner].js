import affiliatesData from "../../config/affiliates.json";
import { handlePartnerRedirect } from "../../src/lib/go-redirect.js";

export async function onRequestGet(context) {
  return handlePartnerRedirect(context, affiliatesData);
}

export const onRequestHead = onRequestGet;
