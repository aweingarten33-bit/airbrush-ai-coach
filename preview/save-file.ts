import { tool } from "./claude";

/** The preview runs inside Claude, which saves files itself. The real site opens the phone's share menu. */
export async function saveFile(file: File): Promise<"shared" | "saved" | "cancelled"> {
  const downloads = tool("downloads");
  if (!downloads) throw new Error("no saving here");
  try {
    await downloads.save({ filename: file.name, data: file });
    return "saved";
  } catch {
    return "cancelled";
  }
}
