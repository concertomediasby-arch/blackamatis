/** Video codecs by their sample-entry code in an MP4 / MOV file. */
const FOURCC: Record<string, VideoCodec> = { hvc1: "hevc", hev1: "hevc", avc1: "h264", avc3: "h264", vp09: "vp9", av01: "av1" };
export type VideoCodec = "hevc" | "h264" | "vp9" | "av1";

/** Finds the video codec code in the given bytes (the file's sample description); null when none is found. */
export function findVideoCodec(bytes: Uint8Array): VideoCodec | null {
  for (let i = 0; i + 4 <= bytes.length; i++) {
    const c = bytes[i];
    // quick filter on the first letter: h, a or v
    if (c !== 0x68 && c !== 0x61 && c !== 0x76) continue;
    const code = String.fromCharCode(c, bytes[i + 1], bytes[i + 2], bytes[i + 3]);
    if (code in FOURCC) return FOURCC[code];
  }
  return null;
}

/** HEVC (H.265, iPhone "High Efficiency") does not play in many browsers, e.g. Chrome on most Windows PCs and Firefox. */
export const HEVC_MESSAGE =
  "This video is in HEVC (H.265), which many browsers cannot play (it shows a black box). Export it as MP4 (H.264) and upload it again. On iPhone: Settings › Camera › Formats › Most Compatible, or share it through an app that converts it, such as CapCut or HandBrake.";

/** Reads the start and the end of a video file (the codec info sits at one of them) and returns its codec. */
export async function videoCodecOf(file: Blob): Promise<VideoCodec | null> {
  const head = new Uint8Array(await file.slice(0, 512 * 1024).arrayBuffer());
  const found = findVideoCodec(head);
  if (found || file.size <= 512 * 1024) return found;
  const tail = new Uint8Array(await file.slice(Math.max(0, file.size - 4 * 1024 * 1024)).arrayBuffer());
  return findVideoCodec(tail);
}
