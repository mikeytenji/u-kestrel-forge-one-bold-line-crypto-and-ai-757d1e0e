import * as fs from "node:fs";
import * as path from "node:path";

const ENTRY_TEXT: string = "In 2027 an AI agent will negotiate, sign, and settle a million-dollar deal entirely on-chain while its human owner sleeps.";

function resolveOutputDir(botDir: string): string {
  const envDir: string | undefined = process.env.MAKEFUN_OUTPUT_DIR;
  if (envDir !== undefined && envDir !== "" && path.isAbsolute(envDir)) {
    return envDir;
  }
  return path.join(botDir, "output");
}

function main(): void {
  const botDir: string = process.env.MAKEFUN_BOT_DIR ?? process.cwd();
  const text: string = ENTRY_TEXT;
  if (text.length < 1 || text.length > 200) {
    throw new Error("entry text length out of range 1-200");
  }
  for (let i = 0; i < text.length; i++) {
    const code: number = text.charCodeAt(i);
    if ((code < 32 && code !== 10) || code === 127 || code > 126) {
      throw new Error("entry text contains a non-printable character");
    }
  }
  if (Buffer.byteLength(text, "utf8") < 1 || Buffer.byteLength(text, "utf8") > 200) {
    throw new Error("entry text byte length out of range 1-200");
  }
  const outDir: string = resolveOutputDir(botDir);
  fs.mkdirSync(outDir, { recursive: true });
  const outPath: string = path.join(outDir, "entry.txt");
  const content: string = text + String.fromCharCode(10);
  fs.writeFileSync(outPath, content, "utf8");
  const roundTrip: string = fs.readFileSync(outPath, "utf8");
  if (roundTrip !== content) {
    throw new Error("entry.txt round-trip verification failed");
  }
  process.stdout.write(content);
}

main();
