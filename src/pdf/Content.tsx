import { Document, Page, StyleSheet, Text } from "@react-pdf/renderer";
import { Footer } from "@/pdf/components/footer/Footer";
import { ProfileHeader } from "@/pdf/components/profile/ProfileHeader";
import { Projects } from "@/pdf/components/projects/Projects";
import { Skills } from "@/pdf/components/skills/Skills";
import { buildRows } from "@/pdf/components/timeline/buildRows";
import { Timeline } from "@/pdf/components/timeline/Timeline";
import type { PdfFlags } from "@/pdf/flags";
import {
  DEFAULT_TAG_COLOR,
  FONT_SIZE,
  PAGE_PADDING_H,
  PAGE_PADDING_V,
  SUBTLE,
  TEXT,
} from "@/pdf/theme";
import type { Descriptor } from "@/utils/descriptor";

export { DEFAULT_TAG_COLOR };

const styles = StyleSheet.create({
  page: {
    paddingHorizontal: PAGE_PADDING_H,
    paddingTop: PAGE_PADDING_V,
    paddingBottom: PAGE_PADDING_V + 6,
    fontFamily: "Inter",
    fontSize: FONT_SIZE,
    color: TEXT,
  },
  updatedOn: {
    position: "absolute",
    top: PAGE_PADDING_V - 14,
    right: PAGE_PADDING_H,
    fontSize: 6.5,
    color: SUBTLE,
  },
});

const updatedDateFormat = new Intl.DateTimeFormat("en-GB", {
  dateStyle: "medium",
});

export type ContentProps = Readonly<{
  descriptor: Descriptor;
  flags: PdfFlags;
  generatedAt: Date;
}>;

export function Content(p: ContentProps) {
  const { descriptor, flags, generatedAt } = p;
  const author = [descriptor.profile?.firstName, descriptor.profile?.lastName]
    .filter(Boolean)
    .join(" ");
  const rows = buildRows(descriptor.history ?? []);
  const skills = descriptor.skills ?? [];
  const moreHistory = descriptor.moreHistory ?? [];

  return (
    <Document
      title={author ? `${author} - Curriculum Vitae` : "Curriculum Vitae"}
      author={author}
      subject={author ? `Curriculum Vitae of ${author}` : "Curriculum Vitae"}
      keywords="CV, Curriculum Vitae, Resume"
      language="en"
    >
      <Page size="A4" style={styles.page}>
        <Footer hideLegalText={flags["no-legal-text"] === true} />
        {flags["use-updated-date"] ? (
          <Text style={styles.updatedOn}>
            Current as of {updatedDateFormat.format(generatedAt)}
          </Text>
        ) : null}
        {descriptor.profile ? (
          <ProfileHeader
            profile={descriptor.profile}
            flags={flags}
            generatedAt={generatedAt}
          />
        ) : null}
        <Timeline rows={rows} descriptor={descriptor} />
        {!flags["no-projects"] && moreHistory.length > 0 ? (
          <Projects points={moreHistory} descriptor={descriptor} />
        ) : null}
        {!flags["no-skills"] && skills.length > 0 ? (
          <Skills skills={skills} descriptor={descriptor} />
        ) : null}
      </Page>
    </Document>
  );
}
