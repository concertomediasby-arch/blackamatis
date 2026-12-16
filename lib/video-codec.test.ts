import { describe, expect, it } from "vitest";
import { findVideoCodec, videoCodecOf } from "./video-codec";

const bytes = (s: string) => new TextEncoder().encode(s);

describe("findVideoCodec", () => {
  it("finds HEVC and H.264 sample entries", () => {
    expect(findVideoCodec(bytes("....stsd....hvc1....hvcC"))).toBe("hevc");
    expect(findVideoCodec(bytes("....stsd....hev1"))).toBe("hevc");
    expect(findVideoCodec(bytes("....stsd....avc1....avcC"))).toBe("h264");
    expect(findVideoCodec(bytes("no codec here"))).toBeNull();
  });
});

describe("videoCodecOf", () => {
  it("looks at the end of the file when the start has no codec info", async () => {
    const big = new Uint8Array(600 * 1024);
    big.set(bytes("hvc1"), big.length - 100);
    expect(await videoCodecOf(new Blob([big]))).toBe("hevc");
  });
});
