import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import { basename, resolve } from "node:path";
import { getSystem, namespaceAssetPath } from "@ai-test/config";

const fileFlag = process.argv.indexOf("--file");
const fileName = fileFlag >= 0 ? process.argv[fileFlag + 1] : undefined;
const systemFlag = process.argv.indexOf("--system");
const systemKey = systemFlag >= 0 ? process.argv[systemFlag + 1] : undefined;

if (!fileName || !systemKey) {
  console.error(
    "Usage: pnpm knowledge:ingest --system hyy --file path/to/document",
  );
  process.exitCode = 1;
} else {
  const system = getSystem(systemKey);
  const filePath = resolve(fileName);
  const content = await readFile(filePath);
  const contentHash = createHash("sha256").update(content).digest("hex");
  const sourcePath = namespaceAssetPath(
    system.systemKey,
    "sources",
    basename(filePath),
  );
  const normalizedFileName = sourcePath.split("/").pop() as string;
  const manifestPath = namespaceAssetPath(
    system.systemKey,
    "manifests",
    `source-${contentHash.slice(0, 12)}.json`,
  );
  console.log(
    JSON.stringify(
      {
        systemKey: system.systemKey,
        systemName: system.systemName,
        projectId: system.projectId,
        sourceId: `source-${contentHash.slice(0, 12)}`,
        fileName: normalizedFileName,
        originalFileName: basename(filePath),
        contentHash: `sha256:${contentHash}`,
        relativePath: sourcePath.replace(/^knowledge\//, ""),
        manifestPath: manifestPath.replace(/^knowledge\//, ""),
        status: "draft",
        nextStep:
          "Send the manifest to Knowledge Agent for parsing and human review.",
      },
      null,
      2,
    ),
  );
}
