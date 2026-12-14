import { parseAdventurePackage, type AdventurePackage } from "@qr-adventure/engine";
import { stringify } from "yaml";

export function parsePackageYaml(text: string): AdventurePackage {
  return parseAdventurePackage(text);
}

function quoteDesignLinkEndpoints(yaml: string): string {
  return yaml
    .replace(/^(\s+from:\s+)(room:[^\s"']+)$/gm, '$1"$2"')
    .replace(/^(\s+to:\s+)(room:[^\s"']+)$/gm, '$1"$2"');
}

export function packageToYaml(pkg: AdventurePackage): string {
  const yaml = stringify(pkg, {
    lineWidth: 0,
    defaultKeyOrdering: false,
  });
  return quoteDesignLinkEndpoints(yaml);
}

function suggestedYamlFileName(fileName: string): string {
  return fileName.endsWith(".yaml") || fileName.endsWith(".yml")
    ? fileName
    : `${fileName}.yaml`;
}

export function downloadYaml(pkg: AdventurePackage, fileName: string): void {
  const yaml = packageToYaml(pkg);
  const blob = new Blob([yaml], { type: "text/yaml;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = suggestedYamlFileName(fileName);
  link.click();
  URL.revokeObjectURL(url);
}

export type SavePackageYamlResult = "saved" | "downloaded" | "cancelled";

/**
 * Save adventure YAML — opens the system “Save as” dialog when the browser supports it
 * (Chrome / Edge on desktop); otherwise downloads to the default Downloads folder.
 */
export async function savePackageYaml(
  pkg: AdventurePackage,
  fileName: string,
): Promise<SavePackageYamlResult> {
  const suggestedName = suggestedYamlFileName(fileName);
  const yaml = packageToYaml(pkg);

  if (typeof window.showSaveFilePicker === "function") {
    try {
      const handle = await window.showSaveFilePicker({
        suggestedName,
        types: [
          {
            description: "Adventure package (YAML)",
            accept: { "text/yaml": [".yaml", ".yml"] },
          },
        ],
      });
      const writable = await handle.createWritable();
      await writable.write(yaml);
      await writable.close();
      return "saved";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return "cancelled";
      }
    }
  }

  downloadYaml(pkg, suggestedName);
  return "downloaded";
}