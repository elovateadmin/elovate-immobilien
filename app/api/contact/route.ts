import {
  WP_BASE_URL,
  WP_CONTACT_FORM_ID,
} from "../../lib/wordpress-config";

const SUBMISSION_FIELDS = [
  "firstName",
  "familyName",
  "countryCode",
  "phoneNumber",
  "email",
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

export async function POST(request: Request) {
  let submittedFields: FormData;

  try {
    submittedFields = await request.formData();
  } catch {
    return Response.json({ status: "invalid_request" }, { status: 400 });
  }

  const formData = new FormData();
  formData.set("_wpcf7_unit_tag", `wpcf7-f${WP_CONTACT_FORM_ID}-p0-o1`);
  for (const field of SUBMISSION_FIELDS) {
    const value = submittedFields.get(field);
    if (typeof value === "string") {
      formData.set(field, value);
    }
  }

  let wordpressResponse: Response;
  try {
    wordpressResponse = await fetch(
      `${WP_BASE_URL}/wp-json/contact-form-7/v1/contact-forms/${WP_CONTACT_FORM_ID}/feedback`,
      {
        method: "POST",
        body: formData,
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
    typeof result.status !== "string"
  ) {
    return Response.json({ status: "wordpress_error" }, { status: 502 });
  }

  return Response.json({ status: result.status });
}
