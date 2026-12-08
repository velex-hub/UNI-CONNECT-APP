import { File, Paths } from "expo-file-system";

/** Small JSON files in the app's private storage (saved items, chosen campus). */
export function readJson<T>(name: string, fallback: T): T {
  try {
    const file = new File(Paths.document, name);
    return file.exists ? (JSON.parse(file.textSync()) as T) : fallback;
  } catch {
    return fallback;
  }
}

export function writeJson(name: string, value: unknown) {
  try {
    new File(Paths.document, name).write(JSON.stringify(value));
  } catch {
    // Not critical: worst case the item isn't remembered after a restart.
  }
}
