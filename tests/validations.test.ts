import { describe, it, expect } from "vitest";
import {
  clientSchema,
  offerSchema,
  taskSchema,
  validateFile,
  MAX_FILE_BYTES,
} from "@/lib/validations";

describe("clientSchema", () => {
  it("acepta un cliente válido", () => {
    const r = clientSchema.safeParse({
      full_name: "Martha Villamizar",
      document_type: "CC",
      document_number: "60345678",
      email: "martha@example.com",
      income: "3800000",
    });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.income).toBe(3_800_000);
  });
  it("rechaza nombre vacío", () => {
    const r = clientSchema.safeParse({ full_name: "", document_number: "123" });
    expect(r.success).toBe(false);
  });
  it("rechaza correo inválido", () => {
    const r = clientSchema.safeParse({
      full_name: "X",
      document_number: "1",
      email: "no-es-correo",
    });
    expect(r.success).toBe(false);
  });
});

describe("offerSchema", () => {
  it("coacciona números y aplica estado por defecto", () => {
    const r = offerSchema.safeParse({
      case_id: "abc",
      approved_amount: "20000000",
      monthly_rate: "0.0135",
      term_months: "12",
    });
    expect(r.success).toBe(true);
    if (r.success) {
      expect(r.data.approved_amount).toBe(20_000_000);
      expect(r.data.status).toBe("borrador");
    }
  });
});

describe("taskSchema", () => {
  it("requiere título y aplica prioridad media por defecto", () => {
    const r = taskSchema.safeParse({ title: "Llamar al cliente" });
    expect(r.success).toBe(true);
    if (r.success) expect(r.data.priority).toBe("media");
  });
});

describe("validateFile", () => {
  it("acepta un PDF pequeño", () => {
    const f = { size: 1024, type: "application/pdf", name: "x.pdf" } as unknown as File;
    expect(validateFile(f)).toBeNull();
  });
  it("rechaza tipos no permitidos", () => {
    const f = { size: 1024, type: "application/x-msdownload", name: "v.exe" } as unknown as File;
    expect(validateFile(f)).toMatch(/no permitido/i);
  });
  it("rechaza archivos demasiado grandes", () => {
    const f = { size: MAX_FILE_BYTES + 1, type: "application/pdf", name: "big.pdf" } as unknown as File;
    expect(validateFile(f)).toMatch(/10 MB/);
  });
});
