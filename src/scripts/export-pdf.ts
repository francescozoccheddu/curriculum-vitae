import { parseArgs } from "node:util";
import ora from "ora";
import { renderPdf } from "@/pdf";
import { type PdfFlags, pdfFlagDefs } from "@/pdf/flags";

const flags = Object.entries(pdfFlagDefs);
const options = Object.fromEntries(
  flags.map(([name]) => [name, { type: "boolean" as const }]),
) as Record<keyof PdfFlags, { type: "boolean" }>;

async function main() {
  const { values, positionals } = parseArgs({
    options: { ...options, help: { type: "boolean", short: "h" } },
    allowPositionals: true,
  });
  const { help, ...pdfFlags } = values;
  if (help) {
    const optionWidth = Math.max(...flags.map(([name]) => name.length)) + 2;
    console.log("Usage: curriculum-vitae <descriptor> <output> [options]\n");
    console.log("General options:");
    console.log(`  ${"-h, --help".padEnd(optionWidth)}  Show this help\n`);
    console.log("PDF options:");
    for (const [name, { description }] of flags) {
      const option = `--${name}`;
      console.log(`  ${option.padEnd(optionWidth)}  ${description}`);
    }
    return;
  }

  const [descriptor, output] = positionals;
  if (!descriptor || !output || positionals.length !== 2) {
    throw new Error("Expected a descriptor path and an output path.");
  }

  const spinner = ora(`Generating PDF in ${output}…`).start();
  try {
    await renderPdf(descriptor, output, pdfFlags);
    spinner.succeed(`PDF successfully saved to ${output}.`);
  } catch (error) {
    spinner.fail(`Failed to generate PDF: ${error}`);
    process.exitCode = 1;
  }
}

try {
  await main();
} catch (error) {
  ora().fail(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
}
