import { describe, expect, it } from "vitest";
import {
  buildPayload,
  similarTools,
  validateFeedback,
  type FeedbackInput,
} from "../src/lib/feedback";

const bug: FeedbackInput = {
  type: "bug",
  toolName: "",
  message: "  The total is wrong when discount is 100%.  ",
  toolId: "gst-calculator",
  email: "",
  botcheck: "",
};
const request: FeedbackInput = {
  ...bug,
  type: "tool",
  toolName: "TDS calculator",
  toolId: "",
  message: "",
};
const ctx = {
  accessKey: "key-123",
  toolName: "GST Calculator",
  page: "https://example.in/gst-calculator",
  locale: "en",
  userAgent: "Mozilla/5.0",
  siteName: "Billing Tools",
};

describe("validateFeedback", () => {
  it("bug needs a message; tool request needs only a name", () => {
    expect(validateFeedback(bug)).toEqual([]);
    expect(validateFeedback({ ...bug, message: "  hi  " })).toEqual(["messageShort"]);
    expect(validateFeedback(request)).toEqual([]);
    expect(validateFeedback({ ...request, toolName: " a " })).toEqual(["toolName"]);
  });

  it("rejects long messages and bad emails", () => {
    expect(validateFeedback({ ...bug, message: "x".repeat(3001) })).toEqual(["messageLong"]);
    expect(validateFeedback({ ...bug, email: "not-an-email" })).toEqual(["email"]);
    expect(validateFeedback({ ...bug, email: "me@example.in" })).toEqual([]);
  });
});

describe("buildPayload", () => {
  it("bug: subject names the tool, message trimmed, honeypot included", () => {
    const p = buildPayload(bug, ctx);
    expect(p.subject).toBe("[Bug] GST Calculator · Billing Tools");
    expect(p.message).toBe("The total is wrong when discount is 100%.");
    expect(p).toHaveProperty("botcheck", "");
    expect(p).not.toHaveProperty("email");
  });

  it("tool request: subject uses the typed name, empty message allowed, reply email kept", () => {
    const p = buildPayload({ ...request, email: " me@example.in " }, { ...ctx, toolName: "" });
    expect(p.subject).toBe("[Tool request] TDS calculator · Billing Tools");
    expect(p.message).toBe("—");
    expect(p.email).toBe("me@example.in");
  });
});

describe("similarTools", () => {
  const tools = [
    { id: "gst-calculator", name: "GST Calculator", haystack: "gst calculator 18% add remove gst" },
    { id: "salary-slip", name: "Salary Slip", haystack: "salary slip payslip vetan" },
  ];
  it("finds existing tools by meaningful words only", () => {
    expect(similarTools("payslip maker", tools).map((t) => t.id)).toEqual(["salary-slip"]);
    expect(similarTools("calculator", tools)).toEqual([]); // generic word ignored
    expect(similarTools("ab", tools)).toEqual([]);
  });
});
