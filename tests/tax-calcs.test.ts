import { describe, expect, it } from "vitest";
import { advanceTax, dueDate, taxYearOf } from "../src/lib/hr/advance-tax";
import { hraExemption } from "../src/lib/hr/hra";
import { incomeTax, salaryTax } from "../src/lib/hr/income-tax";
import {
  compareRegimes,
  NEW_REGIME,
  oldRegime,
  taxWith,
  type TaxInput,
} from "../src/lib/hr/tax-regimes";

const rs = (rupees: number) => Math.round(rupees * 100); // rupees → paise
const L = 100_000; // one lakh rupees

describe("income tax, old regime 2026-27", () => {
  it("rebate up to ₹5 lakh, none above it (no marginal relief)", () => {
    expect(taxWith(rs(5 * L), oldRegime("below60")).total).toBe(0);
    // ₹6 L: 12,500 + 20% of 1 L = 32,500 → +4% cess
    expect(taxWith(rs(6 * L), oldRegime("below60")).total).toBe(rs(33_800));
  });

  it("higher exemption for senior citizens", () => {
    expect(taxWith(rs(10 * L), oldRegime("below60")).total).toBe(rs(117_000));
    expect(taxWith(rs(10 * L), oldRegime("60to79")).total).toBe(rs(114_400));
    expect(taxWith(rs(10 * L), oldRegime("80plus")).total).toBe(rs(104_000));
  });

  it("37% surcharge above ₹5 crore", () => {
    const r = taxWith(rs(600 * L), oldRegime("below60"));
    expect(r.surcharge).toBe(rs(6_590_625));
    expect(r.total).toBe(rs(25_379_250));
  });
});

describe("new regime by rules", () => {
  it("agrees with incomeTax() (used by the CTC calculator) everywhere", () => {
    for (let lakh = 0; lakh <= 600; lakh += lakh < 30 ? 0.25 : 3.7)
      expect(taxWith(rs(lakh * L), NEW_REGIME), String(lakh)).toEqual(incomeTax(rs(lakh * L)));
    for (const x of [1_234_567, 5_000_010, 10_000_001, 20_000_001])
      expect(taxWith(rs(x), NEW_REGIME)).toEqual(incomeTax(rs(x)));
  });

  it("the same standard deduction as salaryTax()", () => {
    for (const lakh of [5, 12.75, 13, 25, 80]) {
      const r = compareRegimes({
        income: rs(lakh * L),
        salaried: true,
        age: "below60",
        hraExempt: 0,
        sec80c: 0,
        sec80d: 0,
        nps: 0,
        homeLoan: 0,
        other: 0,
      });
      expect(r.newRegime.tax).toEqual(salaryTax(rs(lakh * L)));
    }
  });
});

describe("old vs new regime", () => {
  const base: TaxInput = {
    income: rs(10 * L),
    salaried: true,
    age: "below60",
    hraExempt: 0,
    sec80c: rs(1.5 * L),
    sec80d: rs(25_000),
    nps: 0,
    homeLoan: 0,
    other: 0,
  };

  it("₹10 L salary with 80C + 80D: the new regime is nil", () => {
    const r = compareRegimes(base);
    expect(r.newRegime.tax.total).toBe(0);
    expect(r.oldRegime.taxable).toBe(rs(775_000));
    expect(r.oldRegime.tax.total).toBe(rs(70_200));
    expect(r).toMatchObject({ better: "new", saving: rs(70_200) });
  });

  it("caps each deduction", () => {
    const r = compareRegimes({ ...base, sec80c: rs(3 * L), homeLoan: rs(5 * L) });
    // 50k standard + 1.5 L 80C + 25k 80D + 2 L home loan
    expect(r.oldRegime.deductions).toBe(rs(425_000));
  });

  it("big deductions make the old regime cheaper", () => {
    const r = compareRegimes({
      ...base,
      income: rs(20 * L),
      hraExempt: rs(3 * L),
      sec80d: rs(50_000),
      nps: rs(50_000),
      homeLoan: rs(2 * L),
    });
    expect(r.oldRegime.taxable).toBe(rs(12 * L));
    expect(r.oldRegime.tax.total).toBe(rs(179_400));
    expect(r.newRegime.tax.total).toBe(rs(192_400));
    expect(r).toMatchObject({ better: "old", saving: rs(13_000) });
  });

  it("no standard deduction or HRA without salary", () => {
    const r = compareRegimes({ ...base, salaried: false, hraExempt: rs(1 * L) });
    expect(r.newRegime.deductions).toBe(0);
    expect(r.oldRegime.deductions).toBe(rs(175_000));
  });

  it("deductions can't take income below zero", () => {
    const r = compareRegimes({ ...base, income: rs(1 * L) });
    expect(r.oldRegime.taxable).toBe(0);
    expect(r.better).toBe("same");
  });
});

describe("HRA exemption", () => {
  it("limited by rent minus 10% of salary", () => {
    const r = hraExemption({
      basicDa: rs(50_000),
      hraReceived: rs(20_000),
      rentPaid: rs(22_000),
      metro: true,
    });
    expect(r).toMatchObject({ exempt: rs(17_000), taxable: rs(3_000), limitedBy: "rent" });
  });

  it("40% outside the 8 cities", () => {
    const r = hraExemption({
      basicDa: rs(50_000),
      hraReceived: rs(25_000),
      rentPaid: rs(40_000),
      metro: false,
    });
    expect(r).toMatchObject({ cityLimit: rs(20_000), exempt: rs(20_000), limitedBy: "city" });
  });

  it("never more than the HRA received; nil without rent", () => {
    const base = {
      basicDa: rs(50_000),
      hraReceived: rs(10_000),
      rentPaid: rs(40_000),
      metro: true,
    };
    expect(hraExemption(base)).toMatchObject({ exempt: rs(10_000), limitedBy: "received" });
    expect(hraExemption({ ...base, rentPaid: rs(4_000) }).exempt).toBe(0);
  });
});

describe("advance tax", () => {
  const plan = { tax: rs(100_000), startYear: 2026, presumptive: false, paid: [] };

  it("four instalments with interest when nothing is paid", () => {
    const r = advanceTax(plan);
    expect(r.required).toBe(true);
    expect(r.rows.map((x) => x.date)).toEqual([
      "2026-06-15",
      "2026-09-15",
      "2026-12-15",
      "2027-03-15",
    ]);
    expect(r.rows.map((x) => x.instalment)).toEqual([
      rs(15_000),
      rs(30_000),
      rs(30_000),
      rs(25_000),
    ]);
    expect(r.rows.map((x) => x.interest)).toEqual([rs(450), rs(1_350), rs(2_250), rs(1_000)]);
    expect(r.totalInterest).toBe(rs(5_050));
  });

  it("12% by June is safe; later shortfalls count what was paid", () => {
    const r = advanceTax({ ...plan, paid: [rs(12_000)] });
    expect(r.rows[0]?.interest).toBe(0);
    expect(r.rows[1]).toMatchObject({
      paidByDate: rs(12_000),
      shortfall: rs(33_000),
      interest: rs(990),
    });
  });

  it("paying on time means no interest", () => {
    const r = advanceTax({ ...plan, paid: [rs(15_000), rs(30_000), rs(30_000), rs(25_000)] });
    expect(r.totalInterest).toBe(0);
  });

  it("shortfall rounded down to ₹100", () => {
    const r = advanceTax({ ...plan, tax: rs(123_456) });
    expect(r.rows[0]).toMatchObject({
      dueByDate: rs(18_518.4),
      shortfall: rs(18_500),
      interest: rs(555),
    });
  });

  it("presumptive: everything by 15 March", () => {
    const r = advanceTax({ ...plan, presumptive: true });
    expect(r.rows).toHaveLength(1);
    expect(r.rows[0]).toMatchObject({ date: "2027-03-15", interest: rs(1_000) });
  });

  it("not needed below ₹10,000", () => {
    const r = advanceTax({ ...plan, tax: rs(9_999) });
    expect(r).toMatchObject({ required: false, totalInterest: 0 });
  });

  it("dates", () => {
    expect(dueDate(2026, "03-15")).toBe("2027-03-15");
    expect(taxYearOf("2026-12-13")).toBe(2026);
    expect(taxYearOf("2027-02-01")).toBe(2026);
    expect(taxYearOf("2027-04-01")).toBe(2027);
  });
});
