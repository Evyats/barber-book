import { describe, expect, it } from "vitest";
import { normalizeApiError, parseApiError } from "@/api/errors";

describe("api error normalization", () => {
  it("maps known backend errors to friendly messages", () => {
    expect(normalizeApiError("invalid credentials")).toBe("Email or password is incorrect.");
  });

  it("falls back to raw detail for unknown errors", () => {
    expect(normalizeApiError("custom backend error")).toBe("custom backend error");
  });

  it("parses JSON response detail", async () => {
    const response = new Response(JSON.stringify({ detail: "invalid refresh token" }), {
      status: 401,
      headers: { "Content-Type": "application/json" }
    });
    await expect(parseApiError(response)).resolves.toBe("Your session expired. Please sign in again.");
  });
});
