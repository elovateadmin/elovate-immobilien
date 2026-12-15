import { isIP } from "node:net";
import { WP_BASE_URL } from "../../lib/wordpress-config";

const PROPOSAL_FIELDS = [
  "firstName",
  "familyName",
  "countryCode",
  "phoneNumber",
  "profile",
  "street",
  "houseNumber",
  "city",
  "postalCode",
  "question",
  "propertyType",
  "apartments",
  "commercialUnits",
  "parkingSpaces",
  "gardens",
  "heritageProtected",
  "expectedStartDate",
  "concerns",
  "contactConsent",
] as const;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

function getField(formData: FormData, key: string, maxLength: number): string {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

export async function POST(request: Request) {
  const requestOrigin = new URL(request.url).origin;
  const origin = request.headers.get("origin");
  if (origin && origin !== requestOrigin) {
    return Response.json({ status: "invalid_origin" }, { status: 403 });
  }

  const contentLength = Number(request.headers.get("content-length") ?? 0);
  if (contentLength > 16_000) {
    return Response.json({ status: "request_too_large" }, { status: 413 });
  }

  let submittedFields: FormData;
  try {
    submittedFields = await request.formData();
  } catch {
    return Response.json({ status: "invalid_request" }, { status: 400 });
  }

  if (getField(submittedFields, "website", 200)) {
    return Response.json({ status: "spam_detected" }, { status: 400 });
  }

  const formType = getField(submittedFields, "formType", 20);
  const email = getField(submittedFields, "email", 254);
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    return Response.json({ status: "invalid_email" }, { status: 400 });
  }

  const payload: Record<string, string> = {
    formType,
    email,
    website: "",
  };
  const clientIp = [
    request.headers.get("x-real-ip")?.trim(),
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim(),
  ].find((candidate): candidate is string => Boolean(candidate && isIP(candidate)));

  if (formType === "contact") {
    const name = getField(submittedFields, "name", 120);
    const message = getField(submittedFields, "message", 5000);
    if (!name || !message) {
      return Response.json({ status: "missing_required_fields" }, { status: 400 });
    }
    payload.name = name;
    payload.message = message;
  } else if (formType === "proposal") {
    for (const field of PROPOSAL_FIELDS) {
      payload[field] = getField(
        submittedFields,
        field,
        field === "concerns" ? 5000 : 300,
      );
    }
    if (
      [
        "firstName",
        "familyName",
        "profile",
        "street",
        "houseNumber",
        "city",
        "postalCode",
        "question",
        "propertyType",
      ].some((field) => !payload[field]) ||
      !["yes", "no"].includes(payload.heritageProtected) ||
      payload.contactConsent !== "yes"
    ) {
      return Response.json({ status: "missing_required_fields" }, { status: 400 });
    }
  } else {
    return Response.json({ status: "invalid_form_type" }, { status: 400 });
  }

  let wordpressResponse: Response;
  try {
    wordpressResponse = await fetch(
      `${WP_BASE_URL}/wp-json/elovate/v1/contact`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Origin: origin ?? requestOrigin,
          ...(clientIp ? { "X-Elovate-Client-IP": clientIp } : {}),
        },
        body: JSON.stringify(payload),
        cache: "no-store",
        signal: AbortSignal.timeout(10000),
      },
    );
  } catch {
    return Response.json({ status: "wordpress_unavailable" }, { status: 502 });
  }

  let result: unknown;
  try {
    result = await wordpressResponse.json();
  } catch {
    return Response.json(
      { status: "invalid_wordpress_response" },
      { status: 502 },
    );
  }

  if (
    !wordpressResponse.ok ||
    !isRecord(result) ||
    result.status !== "mail_sent"
  ) {
    const status =
      wordpressResponse.status >= 400 && wordpressResponse.status < 500
        ? wordpressResponse.status
        : 502;
    return Response.json(
      {
        status:
          isRecord(result) && typeof result.code === "string"
            ? result.code
            : "wordpress_error",
      },
      { status },
    );
  }

  return Response.json({ status: "mail_sent" });
}
