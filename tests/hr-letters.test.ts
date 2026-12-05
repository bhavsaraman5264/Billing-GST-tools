import { readFileSync } from "node:fs";
import { PDFDocument } from "pdf-lib";
import { describe, expect, it } from "vitest";
import { HR_LETTER_PAGES } from "../src/data/pages/hr-letters";
import { searchIndex } from "../src/data/search-index";
import { categoryById, TOOLS, toolById, toolsIn } from "../src/data/tools";
import {
  calcPay,
  formatLetterDate,
  formatTenure,
  HR_LETTER_KINDS,
  HR_LETTER_TOOL_IDS,
  hrLetterIssues,
  letterContent,
  tenure,
  type HrLetterInput,
  type LetterContent,
} from "../src/lib/hr-letters";
import { renderHrLetter } from "../src/lib/pdf/hr-letters";

const fonts = {
  latin: readFileSync("public/fonts/NotoSans-Regular.ttf"),
  latinBold: readFileSync("public/fonts/NotoSans-Bold.ttf"),
  deva: readFileSync("public/fonts/NotoSansDevanagari-Regular.ttf"),
  devaBold: readFileSync("public/fonts/NotoSansDevanagari-Bold.ttf"),
};

const input: HrLetterInput = {
  company: { name: "Acme Pvt Ltd", address: "12 MG Road, Pune" },
  signatory: { name: "R. Sharma", title: "HR Manager" },
  refNo: "HR/26/014",
  letterDate: "2026-11-06",
  employee: {
    name: "Asha Rao",
    code: "E-101",
    address: "Flat 4, Pune",
    designation: "Accountant",
    department: "Finance",
  },
  location: "Pune",
  joiningDate: "2024-04-01",
  lastWorkingDay: "2026-03-31",
  resignationDate: "2026-03-01",
  offerValidUntil: "2026-11-20",
  probationMonths: 6,
  noticeDays: 30,
  workingHours: "9:30 AM to 6:30 PM.",
  earnings: [
    { id: "1", label: "Basic", amount: 2_500_000, wage: true },
    { id: "2", label: "HRA", amount: 1_000_000 },
    { id: "3", label: "Special allowance", amount: 1_000_000 },
  ],
  deductions: [
    { id: "4", label: "PF", amount: 180_000 },
    { id: "5", label: "Professional tax", amount: 20_000 },
  ],
  goodConduct: true,
  duesCleared: true,
  purpose: "a home loan.",
  extra: "",
};

const bodyText = (c: LetterContent) =>
  c.blocks
    .flatMap((b) => (b.type === "p" ? [b.text] : b.type === "numbered" ? b.items : []))
    .join("\n");

describe("pay totals", () => {
  it("works out gross, yearly CTC and net in paise", () => {
    expect(calcPay(input.earnings, input.deductions)).toMatchObject({
      gross: 4_500_000,
      annual: 54_000_000,
      totalDeductions: 200_000,
      net: 4_300_000,
    });
  });

  it("handles no pay lines", () => {
    expect(calcPay([], [])).toMatchObject({ gross: 0, net: 0, wageShareBp: 0 });
  });
});

describe("tenure", () => {
  it("counts both the first and the last day", () => {
    expect(tenure("2024-04-01", "2026-03-31")).toEqual({ years: 2, months: 0, days: 0 });
    expect(tenure("2026-01-01", "2026-01-01")).toEqual({ years: 0, months: 0, days: 1 });
  });

  it("handles month ends and leap years", () => {
    expect(tenure("2024-01-31", "2024-02-29")).toEqual({ years: 0, months: 1, days: 1 });
    expect(tenure("2024-02-29", "2025-02-27")).toEqual({ years: 1, months: 0, days: 0 });
    expect(tenure("2023-12-15", "2024-02-14")).toEqual({ years: 0, months: 2, days: 0 });
  });

  it("returns zero when the dates are reversed", () => {
    expect(tenure("2026-02-01", "2026-01-01")).toEqual({ years: 0, months: 0, days: 0 });
  });

  it("formats in both languages with singular and plural", () => {
    expect(formatTenure({ years: 1, months: 1, days: 3 }, "en")).toBe("1 year 1 month");
    expect(formatTenure({ years: 2, months: 3, days: 0 }, "en")).toBe("2 years 3 months");
    expect(formatTenure({ years: 0, months: 0, days: 12 }, "en")).toBe("12 days");
    expect(formatTenure({ years: 2, months: 1, days: 0 }, "hi")).toBe("2 साल 1 महीना");
    expect(formatTenure({ years: 0, months: 0, days: 0 }, "hi")).toBe("0 दिन");
  });
});

describe("issues", () => {
  it("a complete letter has no errors", () => {
    for (const kind of HR_LETTER_KINDS) expect(hrLetterIssues(kind, input).errors).toEqual([]);
  });

  it("blocks the download when required details are missing", () => {
    const empty = {
      ...input,
      company: { name: " ", address: "" },
      signatory: { name: "", title: "" },
      employee: { ...input.employee, name: "", designation: "" },
      joiningDate: "",
      lastWorkingDay: "",
    };
    expect(hrLetterIssues("experience", empty).errors).toEqual([
      "companyName",
      "employeeName",
      "designation",
      "joiningDate",
      "lastWorkingDay",
      "signatoryName",
    ]);
  });

  it("needs salary only on letters that show it", () => {
    const unpaid = { ...input, earnings: [] };
    expect(hrLetterIssues("offer", unpaid).errors).toEqual(["payMissing"]);
    expect(hrLetterIssues("salary_certificate", unpaid).errors).toEqual(["payMissing"]);
    expect(hrLetterIssues("experience", unpaid).errors).toEqual([]);
  });

  it("rejects a last day before joining", () => {
    const wrong = { ...input, lastWorkingDay: "2024-03-31" };
    expect(hrLetterIssues("relieving", wrong).errors).toEqual(["lastBeforeJoining"]);
    expect(hrLetterIssues("offer", wrong).errors).toEqual([]);
  });

  it("warnings never block", () => {
    const lowBasic = {
      ...input,
      earnings: [
        { id: "1", label: "Basic", amount: 100, wage: true },
        { id: "2", label: "Special allowance", amount: 900 },
      ],
      offerValidUntil: "2026-01-01",
    };
    const r = hrLetterIssues("offer", lowBasic);
    expect(r.errors).toEqual([]);
    expect(r.warnings).toEqual(["lowWageShare", "offerExpired"]);
    expect(
      hrLetterIssues("relieving", { ...input, resignationDate: "2026-04-01" }).warnings,
    ).toEqual(["resignationAfterLastDay"]);
    expect(
      hrLetterIssues("salary_certificate", {
        ...input,
        deductions: [{ id: "1", label: "Loan", amount: 9_000_000 }],
      }).warnings,
    ).toEqual(["netNegative"]);
  });
});

describe("letter wording", () => {
  it("offer letter states CTC in figures and words, with its table", () => {
    const c = letterContent("offer", input, "en");
    expect(c.title).toBe("OFFER LETTER");
    expect(bodyText(c)).toContain("₹5,40,000.00");
    expect(bodyText(c)).toMatch(/Five Lakh Forty Thousand/i);
    expect(bodyText(c)).toContain("by 20 November 2026");
    const table = c.blocks.find((b) => b.type === "pay");
    expect(table).toMatchObject({ annual: true });
    expect(table?.type === "pay" && table.rows.at(-1)).toMatchObject({
      monthly: 4_500_000,
      annual: 54_000_000,
      total: true,
    });
    expect(c.acceptance).toBeTruthy();
  });

  it("leaves out probation and notice when they are zero", () => {
    const text = bodyText(
      letterContent("offer", { ...input, probationMonths: 0, noticeDays: 0 }, "en"),
    );
    expect(text).not.toMatch(/probation|notice/i);
    expect(bodyText(letterContent("offer", { ...input, probationMonths: 1 }, "en"))).toContain(
      "1 month from",
    );
  });

  it("appointment letter numbers its terms and adds each extra line as a term", () => {
    const c = letterContent(
      "appointment",
      { ...input, extra: "Uniform is provided.\n\n  Bond of one year.  " },
      "en",
    );
    const list = c.blocks.find((b) => b.type === "numbered");
    expect(list?.type === "numbered" && list.items.slice(-2)).toEqual([
      "Uniform is provided.",
      "Bond of one year.",
    ]);
    expect(bodyText(c)).toContain("Working hours: 9:30 AM to 6:30 PM.");
    expect(bodyText(c)).not.toContain("PM..");
  });

  it("experience letter shows the service length and optional conduct line", () => {
    const c = letterContent("experience", input, "en");
    expect(c.addressee).toEqual([]);
    expect(c.subject).toBe("TO WHOM IT MAY CONCERN");
    expect(bodyText(c)).toContain("Asha Rao (Employee code: E-101)");
    expect(bodyText(c)).toContain("a total of 2 years");
    expect(bodyText(c)).toContain("satisfactory");
    expect(
      bodyText(letterContent("experience", { ...input, goodConduct: false }, "en")),
    ).not.toContain("satisfactory");
  });

  it("relieving letter works with and without a resignation date", () => {
    expect(bodyText(letterContent("relieving", input, "en"))).toContain(
      "resignation dated 1 March 2026",
    );
    const plain = bodyText(
      letterContent("relieving", { ...input, resignationDate: "", duesCleared: false }, "en"),
    );
    expect(plain).not.toContain("resignation");
    expect(plain).not.toContain("dues");
  });

  it("salary certificate shows net pay and the purpose", () => {
    const c = letterContent("salary_certificate", input, "en");
    expect(bodyText(c)).toContain("Net monthly salary: ₹43,000.00");
    expect(bodyText(c)).toContain("request for a home loan.");
    const table = c.blocks.find((b) => b.type === "pay");
    expect(table).toMatchObject({ annual: false });
    expect(
      bodyText(letterContent("salary_certificate", { ...input, purpose: "" }, "en")),
    ).toContain("at the employee's request.");
  });

  it("every letter has Hindi wording with no gendered verbs for the employee", () => {
    for (const kind of HR_LETTER_KINDS) {
      const c = letterContent(kind, input, "hi");
      expect(c.title).toMatch(/[ऀ-ॿ]/);
      expect(bodyText(c)).toMatch(/[ऀ-ॿ]/);
      expect(bodyText(c)).not.toMatch(/undefined|रहे हैं|रही हैं/);
    }
    expect(formatLetterDate("2026-11-06", "hi")).toContain("2026");
  });

  it("never prints undefined for a blank draft", () => {
    const blank: HrLetterInput = {
      ...input,
      company: { name: "", address: "" },
      employee: { name: "", code: "", address: "", designation: "", department: "" },
      joiningDate: "",
      lastWorkingDay: "",
      resignationDate: "",
      offerValidUntil: "",
      earnings: [],
      deductions: [],
    };
    for (const kind of HR_LETTER_KINDS) {
      for (const locale of ["en", "hi"] as const) {
        expect(JSON.stringify(letterContent(kind, blank, locale))).not.toMatch(/undefined|NaN/);
      }
    }
  });
});

describe("PDF", () => {
  it.each(HR_LETTER_KINDS)(
    "%s renders in English and Hindi",
    async (kind) => {
      for (const locale of ["en", "hi"] as const) {
        const bytes = await renderHrLetter(kind, input, locale, fonts);
        expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThanOrEqual(1);
      }
    },
    30_000,
  );

  it("flows very long terms onto more pages", async () => {
    const extra = Array.from({ length: 60 }, (_, i) => `Extra term number ${i + 1}.`).join("\n");
    const bytes = await renderHrLetter("appointment", { ...input, extra }, "en", fonts);
    expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThanOrEqual(2);
  }, 30_000);

  it("repeats the table across pages for many salary lines", async () => {
    const earnings = Array.from({ length: 70 }, (_, i) => ({
      id: String(i),
      label: `Allowance ${i + 1}`,
      amount: 100_000,
    }));
    const bytes = await renderHrLetter("salary_certificate", { ...input, earnings }, "en", fonts);
    expect((await PDFDocument.load(bytes)).getPageCount()).toBeGreaterThanOrEqual(2);
  }, 30_000);
});

describe("catalog", () => {
  it("HR & Payroll shows the salary slip and the salary calculators; the letters are hidden", () => {
    expect(categoryById("hr").path).toBe("/hr-payroll");
    expect(toolsIn("hr").map((t) => t.id)).toEqual([
      "salary-slip",
      "ctc-in-hand",
      "gratuity",
      "pf",
    ]);
    // Hidden (data/tools.ts `hidden`): no page, list, search entry or link, but the code stays.
    for (const kind of HR_LETTER_KINDS) {
      const id = HR_LETTER_TOOL_IDS[kind];
      expect(TOOLS.some((t) => t.id === id)).toBe(false);
      expect(searchIndex("en").some((item) => item.id === id)).toBe(false);
      expect(HR_LETTER_PAGES[id]).toBeDefined();
    }
    expect(toolsIn("documents").some((t) => t.id === "salary-slip")).toBe(false);
    expect(toolById("salary-slip").path).toBe("/salary-slip");
  });

  it("page labels cover every error and warning code in both languages", () => {
    const codes = [
      "err_companyName",
      "err_employeeName",
      "err_designation",
      "err_joiningDate",
      "err_lastWorkingDay",
      "err_signatoryName",
      "err_payMissing",
      "err_lastBeforeJoining",
      "warn_lowWageShare",
      "warn_offerExpired",
      "warn_resignationAfterLastDay",
      "warn_netNegative",
    ];
    for (const id of Object.values(HR_LETTER_TOOL_IDS)) {
      for (const locale of ["en", "hi"] as const) {
        const { ui } = HR_LETTER_PAGES[id]![locale];
        for (const code of [...codes, "download"]) expect(ui[code], `${id} ${code}`).toBeTruthy();
      }
    }
  });
});
