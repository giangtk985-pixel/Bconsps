const MAX_REQUEST_BYTES = 16 * 1024;
const SUPABASE_TIMEOUT_MS = 8_000;

const ALLOWED_FIELDS = new Set([
  "fullName",
  "phone",
  "interest",
  "consent",
  "website",
  "utmSource",
  "utmMedium",
  "utmCampaign",
  "utmTerm",
  "utmContent",
]);

const FULL_NAME_PATTERN =
  /^[\p{L}\p{M}]+(?:[ .'-][\p{L}\p{M}]+|[’][\p{L}\p{M}]+)*$/u;
const PHONE_INPUT_PATTERN = /^\+?[0-9\s().-]+$/;
const VIETNAM_PHONE_PATTERN = /^(?:0[35789][0-9]{8}|02[0-9]{8,9})$/;

type JsonRecord = Record<string, unknown>;

type LeadInsert = {
  full_name: string;
  phone: string;
  interest: string;
  consent: true;
  utm_source: string | null;
  utm_medium: string | null;
  utm_campaign: string | null;
  utm_term: string | null;
  utm_content: string | null;
};

class RequestValidationError extends Error {
  constructor(
    message: string,
    readonly status = 422,
    readonly field?: string,
  ) {
    super(message);
    this.name = "RequestValidationError";
  }
}

class SupabaseConfigurationError extends Error {
  constructor() {
    super("Supabase is not configured");
    this.name = "SupabaseConfigurationError";
  }
}

class SupabaseRequestError extends Error {
  constructor(readonly timedOut: boolean) {
    super(timedOut ? "Supabase request timed out" : "Supabase request failed");
    this.name = "SupabaseRequestError";
  }
}

function jsonResponse(
  body: Record<string, unknown>,
  status: number,
): Response {
  return Response.json(body, {
    status,
    headers: {
      "Cache-Control": "no-store",
    },
  });
}

function isJsonRecord(value: unknown): value is JsonRecord {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function containsControlCharacter(value: string): boolean {
  for (let index = 0; index < value.length; index += 1) {
    const code = value.charCodeAt(index);
    if (code <= 31 || code === 127) {
      return true;
    }
  }

  return false;
}

function normalizeRequiredText(
  value: unknown,
  field: string,
  label: string,
  minLength: number,
  maxLength: number,
): string {
  if (typeof value !== "string") {
    throw new RequestValidationError(`Vui lòng nhập ${label}.`, 422, field);
  }

  if (containsControlCharacter(value)) {
    throw new RequestValidationError(
      `${label.charAt(0).toUpperCase()}${label.slice(1)} không hợp lệ.`,
      422,
      field,
    );
  }

  const normalized = value.normalize("NFKC").trim().replace(/\s+/g, " ");

  if (normalized.length < minLength || normalized.length > maxLength) {
    throw new RequestValidationError(
      `${label.charAt(0).toUpperCase()}${label.slice(1)} không hợp lệ.`,
      422,
      field,
    );
  }

  return normalized;
}

function normalizeOptionalText(
  value: unknown,
  field: string,
  maxLength: number,
): string | null {
  if (value === undefined || value === null || value === "") {
    return null;
  }

  if (typeof value !== "string") {
    throw new RequestValidationError(
      "Thông tin chiến dịch không hợp lệ.",
      422,
      field,
    );
  }

  if (containsControlCharacter(value)) {
    throw new RequestValidationError(
      "Thông tin chiến dịch không hợp lệ.",
      422,
      field,
    );
  }

  const normalized = value.normalize("NFKC").trim();
  if (!normalized) {
    return null;
  }

  if (normalized.length > maxLength) {
    throw new RequestValidationError(
      "Thông tin chiến dịch không hợp lệ.",
      422,
      field,
    );
  }

  return normalized;
}

function normalizePhone(value: unknown): string {
  if (typeof value !== "string") {
    throw new RequestValidationError(
      "Vui lòng nhập số điện thoại.",
      422,
      "phone",
    );
  }

  const input = value.normalize("NFKC").trim();
  if (
    input.length < 9 ||
    input.length > 24 ||
    !PHONE_INPUT_PATTERN.test(input)
  ) {
    throw new RequestValidationError(
      "Số điện thoại Việt Nam không hợp lệ.",
      422,
      "phone",
    );
  }

  let digits = input.replace(/\D/g, "");
  if (input.startsWith("+") && !input.startsWith("+84")) {
    throw new RequestValidationError(
      "Số điện thoại Việt Nam không hợp lệ.",
      422,
      "phone",
    );
  }

  if (digits.startsWith("84")) {
    digits = `0${digits.slice(2)}`;
  }

  if (!VIETNAM_PHONE_PATTERN.test(digits)) {
    throw new RequestValidationError(
      "Số điện thoại Việt Nam không hợp lệ.",
      422,
      "phone",
    );
  }

  return `+84${digits.slice(1)}`;
}

function normalizeLead(payload: JsonRecord): LeadInsert {
  for (const key of Object.keys(payload)) {
    if (!ALLOWED_FIELDS.has(key)) {
      throw new RequestValidationError(
        "Dữ liệu gửi lên chứa trường không được hỗ trợ.",
        400,
      );
    }
  }

  const fullName = normalizeRequiredText(
    payload.fullName,
    "fullName",
    "họ và tên",
    2,
    100,
  );

  if (!FULL_NAME_PATTERN.test(fullName)) {
    throw new RequestValidationError(
      "Họ và tên không hợp lệ.",
      422,
      "fullName",
    );
  }

  const interest =
    payload.interest === undefined ||
    payload.interest === null ||
    (typeof payload.interest === "string" && payload.interest.trim() === "")
      ? "Tư vấn tổng quan"
      : normalizeRequiredText(
          payload.interest,
          "interest",
          "nhu cầu tư vấn",
          2,
          80,
        );

  if (payload.consent !== true) {
    throw new RequestValidationError(
      "Vui lòng đồng ý để chúng tôi liên hệ tư vấn.",
      422,
      "consent",
    );
  }

  return {
    full_name: fullName,
    phone: normalizePhone(payload.phone),
    interest,
    consent: true,
    utm_source: normalizeOptionalText(payload.utmSource, "utmSource", 120),
    utm_medium: normalizeOptionalText(payload.utmMedium, "utmMedium", 120),
    utm_campaign: normalizeOptionalText(
      payload.utmCampaign,
      "utmCampaign",
      200,
    ),
    utm_term: normalizeOptionalText(payload.utmTerm, "utmTerm", 250),
    utm_content: normalizeOptionalText(payload.utmContent, "utmContent", 250),
  };
}

async function readRequestBody(request: Request): Promise<JsonRecord> {
  const contentType = request.headers.get("content-type")?.split(";", 1)[0];
  if (contentType?.trim().toLowerCase() !== "application/json") {
    throw new RequestValidationError(
      "Yêu cầu phải sử dụng định dạng JSON.",
      415,
    );
  }

  const declaredLength = Number(request.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_REQUEST_BYTES) {
    throw new RequestValidationError("Dữ liệu gửi lên quá lớn.", 413);
  }

  const rawBody = await request.text();
  if (new TextEncoder().encode(rawBody).byteLength > MAX_REQUEST_BYTES) {
    throw new RequestValidationError("Dữ liệu gửi lên quá lớn.", 413);
  }

  let payload: unknown;
  try {
    payload = JSON.parse(rawBody);
  } catch {
    throw new RequestValidationError("Dữ liệu JSON không hợp lệ.", 400);
  }

  if (!isJsonRecord(payload)) {
    throw new RequestValidationError("Dữ liệu gửi lên không hợp lệ.", 400);
  }

  return payload;
}

function getSupabaseEndpoint(): { endpoint: string; apiKey: string } {
  const rawUrl = process.env.SUPABASE_URL?.trim();
  const apiKey = process.env.SUPABASE_PUBLISHABLE_KEY?.trim();

  if (!rawUrl || !apiKey || containsControlCharacter(apiKey)) {
    throw new SupabaseConfigurationError();
  }

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new SupabaseConfigurationError();
  }

  const isLocalhost =
    url.hostname === "localhost" ||
    url.hostname === "127.0.0.1" ||
    url.hostname === "[::1]";
  if (
    url.username ||
    url.password ||
    (url.protocol !== "https:" && !(url.protocol === "http:" && isLocalhost))
  ) {
    throw new SupabaseConfigurationError();
  }

  url.pathname = `${url.pathname.replace(/\/+$/, "")}/rest/v1/leads`;
  url.search = "";
  url.hash = "";

  return { endpoint: url.toString(), apiKey };
}

async function insertLead(lead: LeadInsert): Promise<void> {
  const { endpoint, apiKey } = getSupabaseEndpoint();
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), SUPABASE_TIMEOUT_MS);

  try {
    const response = await fetch(endpoint, {
      method: "POST",
      headers: {
        Accept: "application/json",
        apikey: apiKey,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify(lead),
      signal: controller.signal,
    });

    if (!response.ok) {
      await response.body?.cancel();
      throw new SupabaseRequestError(false);
    }
  } catch (error) {
    if (error instanceof SupabaseRequestError) {
      throw error;
    }

    const timedOut = error instanceof Error && error.name === "AbortError";
    throw new SupabaseRequestError(timedOut);
  } finally {
    clearTimeout(timeout);
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const payload = await readRequestBody(request);

    if (
      payload.website !== undefined &&
      payload.website !== null &&
      typeof payload.website !== "string"
    ) {
      throw new RequestValidationError(
        "Dữ liệu gửi lên không hợp lệ.",
        400,
        "website",
      );
    }

    // A filled honeypot receives the normal response so automated submitters
    // cannot use the endpoint response to tune their payloads.
    if (typeof payload.website === "string" && payload.website.trim()) {
      return jsonResponse(
        {
          success: true,
          message:
            "Cảm ơn bạn! Chuyên viên Bcons Central Park sẽ liên hệ sớm.",
        },
        200,
      );
    }

    const lead = normalizeLead(payload);
    await insertLead(lead);

    return jsonResponse(
      {
        success: true,
        message: "Cảm ơn bạn! Chuyên viên Bcons Central Park sẽ liên hệ sớm.",
      },
      201,
    );
  } catch (error) {
    if (error instanceof RequestValidationError) {
      return jsonResponse(
        {
          success: false,
          message: error.message,
          ...(error.field ? { field: error.field } : {}),
        },
        error.status,
      );
    }

    if (error instanceof SupabaseConfigurationError) {
      return jsonResponse(
        {
          success: false,
          message:
            "Hệ thống liên hệ chưa được cấu hình. Vui lòng thử lại sau.",
        },
        503,
      );
    }

    if (error instanceof SupabaseRequestError) {
      return jsonResponse(
        {
          success: false,
          message: error.timedOut
            ? "Kết nối đang mất nhiều thời gian. Vui lòng thử lại."
            : "Chưa thể gửi thông tin lúc này. Vui lòng thử lại sau.",
        },
        error.timedOut ? 504 : 502,
      );
    }

    return jsonResponse(
      {
        success: false,
        message: "Đã có lỗi xảy ra. Vui lòng thử lại sau.",
      },
      500,
    );
  }
}
