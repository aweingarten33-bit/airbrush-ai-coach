/** Opens the phone's share menu when there is one, and otherwise downloads the file. Says which happened. */
export async function saveFile(file: File): Promise<"shared" | "saved" | "cancelled"> {
  const phone = matchMedia("(pointer: coarse)").matches;
  if (phone && navigator.canShare?.({ files: [file] })) {
    try {
      await navigator.share({ files: [file], title: file.name });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
      // The menu could not open: fall through to a plain download.
    }
  }
  const url = URL.createObjectURL(file);
  const a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 60_000);
  return "saved";
}
