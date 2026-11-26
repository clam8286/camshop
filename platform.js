/** Best effort, after a durable save; failure never changes the save result. */
export function persistenceRequester(storage) {
  let attempted = false;
  return async () => {
    if (attempted || !storage) return false;
    attempted = true;
    try {
      if (await storage.persisted?.()) return true;
      return !!(await storage.persist?.());
    } catch {
      return false;
    }
  };
}
/** Share cancellation is intentional; do not download or mark a backup. */
export async function deliverBackup(
  blob,
  name,
  { nav = globalThis.navigator, download } = {},
) {
  const file = new File([blob], name, { type: "application/zip" });
  try {
    if (nav?.share && nav?.canShare?.({ files: [file] })) {
      await nav.share({ files: [file], title: "Sao lưu CamShop" });
      return "shared";
    }
  } catch (error) {
    if (error?.name === "AbortError") return "cancelled";
  }
  await download(blob, name, "application/zip");
  return "downloaded";
}
export function csvDocument(rows) {
  const cell = (value) => {
    let text = String(value ?? "");
    if (/^[=+@\t\r]/.test(text) || /^-[^\d]/.test(text)) text = "'" + text;
    return '"' + text.replaceAll('"', '""') + '"';
  };
  return "\uFEFF" + rows.map((row) => row.map(cell).join(",")).join("\r\n");
}

/** Ignore delayed reads/broadcasts older than our own last committed revision. */
export const isNewerRevision = (observed, current) =>
  Number.isSafeInteger(observed) && observed > current;
