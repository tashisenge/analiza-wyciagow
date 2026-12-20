/** mBank CSV is UTF-8 or Windows-1250; `File.text()` always assumes UTF-8. */
export function decodeMbankCsvBytes(bytes: Uint8Array): string {
  try {
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder("windows-1250").decode(bytes);
  }
}
