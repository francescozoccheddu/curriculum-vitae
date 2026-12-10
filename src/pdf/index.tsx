import { Content, DEFAULT_TAG_COLOR } from "@/pdf/Content";
import type { PdfFlags } from "@/pdf/flags";
import { renderMeasuredPdf } from "@/pdf/measure";
import {
  LOGO_HEIGHT,
  MONOCHROME_TAGS,
  PHOTO_DPI,
  PHOTO_SIZE,
} from "@/pdf/theme";
import { type Descriptor, loadDescriptorFile } from "@/utils/descriptor";
import { fileExists, readTextFile } from "@/utils/file";
import { prepareImageForPdf } from "@/utils/image";
import { prepareSvgForPdf } from "@/utils/svg";

async function prepareDescriptorAssets(
  descriptor: Descriptor,
  flags: PdfFlags,
): Promise<Descriptor> {
  const colors = new Map((descriptor.colors ?? []).map((c) => [c.id, c.color]));
  const picturePath = flags["no-picture"] ? null : descriptor.profile?.picture;
  const [tags, picture] = await Promise.all([
    Promise.all(
      (descriptor.tags ?? []).map(async (tag) => {
        if (!tag.logo?.endsWith(".svg")) {
          return tag;
        }
        if (!(await fileExists(tag.logo))) {
          return tag;
        }
        const color =
          (!MONOCHROME_TAGS && tag.color ? colors.get(tag.color) : null) ??
          DEFAULT_TAG_COLOR;
        const svg = await readTextFile(tag.logo);
        const preparedSvg = prepareSvgForPdf(svg, color, LOGO_HEIGHT);
        const base64 = new TextEncoder().encode(preparedSvg).toBase64();
        const dataUri = `data:image/svg+xml;base64,${base64}`;
        return { ...tag, logo: dataUri };
      }),
    ),
    picturePath && (await fileExists(picturePath))
      ? prepareImageForPdf(picturePath, PHOTO_SIZE, PHOTO_DPI)
      : picturePath,
  ]);
  return {
    ...descriptor,
    ...(descriptor.tags ? { tags } : {}),
    ...(descriptor.profile
      ? {
          profile: {
            ...descriptor.profile,
            ...(picture !== undefined ? { picture } : {}),
          },
        }
      : {}),
  };
}

export async function renderPdf(
  descriptorFile: string,
  outputFile: string,
  flags: PdfFlags = {},
): Promise<void> {
  const generatedAt = new Date();
  const rawDescriptor = await loadDescriptorFile(descriptorFile);
  const descriptor = await prepareDescriptorAssets(rawDescriptor, flags);
  await renderMeasuredPdf(
    () => (
      <Content
        descriptor={descriptor}
        flags={flags}
        generatedAt={generatedAt}
      />
    ),
    outputFile,
  );
}
