export async function resolve(specifier, context, nextResolve) {
  if (specifier.startsWith("@/")) {
    const mapped = new URL(`../src/${specifier.slice(2)}`, import.meta.url);
    try {
      return await nextResolve(mapped.href, context);
    } catch {
      return nextResolve(`${mapped.href}.ts`, context);
    }
  }
  if (specifier.startsWith(".") && !specifier.endsWith(".ts") && !specifier.endsWith(".json") && !specifier.endsWith(".mjs") && !specifier.endsWith(".js")) {
    try {
      return await nextResolve(specifier, context);
    } catch {
      return nextResolve(`${specifier}.ts`, context);
    }
  }
  return nextResolve(specifier, context);
}

export async function load(url, context, nextLoad) {
  if (url.endsWith(".json")) {
    const { readFile } = await import("node:fs/promises");
    const source = await readFile(new URL(url), "utf8");
    return { format: "json", shortCircuit: true, source };
  }
  return nextLoad(url, context);
}
