export const CV_ITEM_LIMITS = {
  title: 255,
  section: 40,
  bodyJson: 50000,
} as const;

export type CvItemFields = {
  section: string;
  title: string;
  status: string;
  position: string;
};

export type CvItemErrors = Partial<Record<keyof CvItemFields, string>>;

export type CvItemFormState = {
  status: "idle" | "success" | "error";
  message: string;
  errors: CvItemErrors;
};

export const initialCvItemState: CvItemFormState = {
  status: "idle",
  message: "",
  errors: {},
};

const VALID_STATUSES = ["draft", "published", "hidden"];

export function validateCvItem(values: CvItemFields): CvItemErrors {
  const errors: CvItemErrors = {};
  const section = values.section.trim();
  const title = values.title.trim();
  const status = values.status.trim();
  const positionRaw = values.position.trim();

  if (!section) errors.section = "Please enter a section.";
  else if (section.length > CV_ITEM_LIMITS.section)
    errors.section = `Section must be ${CV_ITEM_LIMITS.section} characters or fewer.`;

  if (!title) errors.title = "Please enter a title.";
  else if (title.length > CV_ITEM_LIMITS.title)
    errors.title = `Title must be ${CV_ITEM_LIMITS.title} characters or fewer.`;

  if (!status || !VALID_STATUSES.includes(status))
    errors.status = "Please choose a valid status (draft, published, hidden).";

  if (!positionRaw) errors.position = "Please enter a position.";
  else if (!/^\d+$/.test(positionRaw))
    errors.position = "Position must be a whole number.";
  else {
    const n = Number(positionRaw);
    if (n < 0 || n > 9999) errors.position = "Position must be between 0 and 9999.";
  }

  return errors;
}

export function readCvItemFields(formData: FormData): CvItemFields {
  const read = (key: string) => {
    const value = formData.get(key);
    return typeof value === "string" ? value : "";
  };
  return {
    section: read("section"),
    title: read("title"),
    status: read("status"),
    position: read("position"),
  };
}
