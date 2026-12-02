
import { env } from "../config/env";

interface BulkSmsResult {
  success: boolean;
  response: string;
}

function normalizeBangladeshNumber(phone: string): string {
  let number = String(phone || "").replace(/\D/g, "");

  if (number.startsWith("00880")) {
    number = number.slice(2);
  }

  if (number.startsWith("8801") && number.length === 13) {
    return number;
  }

  if (number.startsWith("01") && number.length === 11) {
    return `88${number}`;
  }

  throw new Error("শিক্ষার্থীর সংরক্ষিত মোবাইল নম্বরটি সঠিক নয়।");
}

export async function sendBulkSms(
  phone: string,
  message: string
): Promise<BulkSmsResult> {
  if (!env.smsEnabled) {
    throw new Error("SMS service is currently disabled.");
  }

  if (!env.smsApiKey || !env.smsSenderId || !env.smsApiUrl) {
    throw new Error("BulkSMSBD configuration is incomplete.");
  }

  const number = normalizeBangladeshNumber(phone);

  const body = new URLSearchParams({
    api_key: env.smsApiKey,
    type: "text",
    number,
    senderid: env.smsSenderId,
    message,
  });

  const response = await fetch(env.smsApiUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body,
    signal: AbortSignal.timeout(20000),
  });

  const responseText = await response.text();

  // Provider response logging: API key and phone number are not logged.
  console.log("[SMS PROVIDER]", {
    httpStatus: response.status,
    response: responseText.slice(0, 1000),
  });

  if (!response.ok) {
    throw new Error(
      `BulkSMSBD HTTP ${response.status}: ${responseText.slice(0, 500)}`
    );
  }

  const normalized = responseText.trim().toLowerCase();

  // Do not treat every occurrence of "success" or "202" as success.
  const accepted =
    normalized === "success" ||
    normalized.includes('"status":"success"') ||
    normalized.includes('"status": "success"') ||
    normalized.includes("sms submitted") ||
    normalized.includes("sms sent");

  if (!accepted) {
    throw new Error(
      `BulkSMSBD rejected the request: ${responseText.slice(0, 500)}`
    );
  }

  return {
    success: true,
    response: responseText.slice(0, 1000),
  };
}
