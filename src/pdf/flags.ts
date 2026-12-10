export type PdfFlagDef = Readonly<{
  description: string;
}>;

export const pdfFlagDefs = {
  "no-skills": { description: "Hide the skills section" },
  "no-projects": { description: "Hide the projects section" },
  "no-picture": { description: "Hide the profile picture" },
  "no-phone": { description: "Hide the phone number" },
  "no-email": { description: "Hide the email address" },
  "use-birthdate": { description: "Show the birth year instead of the age" },
  "use-updated-date": {
    description: "Show the generation date on the first page",
  },
  "no-legal-text": { description: "Hide the legal disclaimer in the footer" },
} as const satisfies Readonly<Record<string, PdfFlagDef>>;

export type PdfFlags = Readonly<
  Partial<Record<keyof typeof pdfFlagDefs, boolean>>
>;
