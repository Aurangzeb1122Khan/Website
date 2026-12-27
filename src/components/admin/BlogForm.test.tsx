import { describe, expect, it } from "vitest";
import { readCategoryFields, validateCategory, normalizeCategoryValues, type CategoryFields } from "@/lib/blog-validation";

function makeCategoryForm(values: Partial<CategoryFields> = {}): FormData {
  const formData = new FormData();
  formData.set("name", values.name ?? "");
  formData.set("slug", values.slug ?? "");
  return formData;
}

describe("readCategoryFields", () => {
  it("reads all fields from FormData", () => {
    const formData = makeCategoryForm({ name: "Tech", slug: "tech" });
    expect(readCategoryFields(formData)).toEqual({ name: "Tech", slug: "tech" });
  });
  it("returns empty strings for missing fields", () => {
    expect(readCategoryFields(new FormData())).toEqual({ name: "", slug: "" });
  });
});

describe("validateCategory", () => {
  it("accepts valid category", () => {
    const values: CategoryFields = {
      name: "Technology",
      slug: "tech",
    };
    expect(validateCategory(values)).toEqual({});
  });
  it("rejects empty name", () => {
    const values: CategoryFields = { name: "", slug: "" };
    expect(validateCategory(values).name).toBe("Please enter a category name.");
  });
  it("rejects name over limit", () => {
    const values: CategoryFields = { name: "a".repeat(121), slug: "tech" };
    expect(validateCategory(values).name).toBeDefined();
  });
  // Empty slug is auto-generated from the name, so it is not an error.
});

describe("normalizeCategoryValues", () => {
  it("trims fields", () => {
    const { values, errors } = normalizeCategoryValues({
      name: "  AI  ",
      slug: "  ai  ",
    });
    expect(values).toEqual({ name: "AI", slug: "ai" });
    expect(errors).toEqual({});
  });
  it("generates slug from name when blank", () => {
    const { values, errors } = normalizeCategoryValues({
      name: "Artificial Intelligence",
      slug: "",
    });
    expect(values.slug).toBe("artificial-intelligence");
    expect(errors).toEqual({});
  });
});