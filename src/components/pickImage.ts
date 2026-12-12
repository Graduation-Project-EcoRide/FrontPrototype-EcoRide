import * as ImagePicker from "expo-image-picker";

/** The backend accepts photos and proofs as JPEG or PNG, at most 5 MB (it checks the file's bytes too). */
const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

/** A picked image, the reason it cannot be used, or null when the user cancelled. */
type Picked = { uri: string } | { refused: "type" | "size" } | null;

/** Opens the system photo picker. `crop` asks for a square crop (a profile photo); a proof is sent as taken. */
export async function pickImage({ crop }: { crop: boolean }): Promise<Picked> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    quality: 0.8,
    ...(crop ? { allowsEditing: true, aspect: [1, 1] as [number, number] } : {}),
  });
  const asset = result.canceled ? undefined : result.assets[0];
  if (!asset) return null;
  const mimeType = asset.mimeType ?? "image/jpeg";
  if (mimeType !== "image/jpeg" && mimeType !== "image/png") return { refused: "type" };
  if ((asset.fileSize ?? 0) > MAX_IMAGE_BYTES) return { refused: "size" };
  return { uri: asset.uri };
}

/** The message for an image `pickImage` refused. */
export function imageRefusal(reason: "type" | "size", tr: (en: string, ar: string) => string): string {
  return reason === "type"
    ? tr("This file type is not supported. Use a JPEG or PNG image.", "نوع الملف غير مدعوم. استخدم صورة JPEG أو PNG.")
    : tr("The file is too large (5 MB at most).", "حجم الملف كبير جداً (الحد الأقصى 5 ميغابايت).");
}
