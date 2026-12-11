import { Fragment } from "react";

type SegmentLike = { segment: string; isWordLike?: boolean };
type SegmenterLike = { segment(input: string): Iterable<SegmentLike> };

let cachedSegmenter: SegmenterLike | null | undefined;

function getThaiSegmenter(): SegmenterLike | null {
  if (cachedSegmenter !== undefined) return cachedSegmenter;
  if (typeof Intl !== "undefined" && "Segmenter" in Intl) {
    try {
      const SegmenterCtor = (Intl as unknown as {
        Segmenter: new (locale: string, options: { granularity: "word" }) => SegmenterLike;
      }).Segmenter;
      cachedSegmenter = new SegmenterCtor("th", { granularity: "word" });
      return cachedSegmenter;
    } catch {
      cachedSegmenter = null;
      return null;
    }
  }
  cachedSegmenter = null;
  return null;
}

const THAI_CHAR_RE = /[\u0E00-\u0E7F]/;
const PROTECTED_THAI_TERMS_RE =
  /(โปรเจกต์|คาราโอเกะ|ม็อกเทล|โฟโต้บูธ|ค็อกเทล|บุฟเฟต์|คอนเสิร์ต|สมาร์ตแคชชวล|แอลกอฮอล์|อิเล็กทรอนิกส์)/g;

/**
 * Splits Thai text into language-aware word segments using Intl.Segmenter("th")
 * so complete Thai words (e.g. กลับ, คาราโอเกะ, โปรเจกต์) stay intact across line wraps.
 */
export function segmentThaiWords(text: string): string[] {
  if (!text) return [];
  const segmenter = getThaiSegmenter();
  if (!segmenter) return [text];

  const raw: string[] = [];
  for (const chunk of text.split(PROTECTED_THAI_TERMS_RE)) {
    if (!chunk) continue;
    if (PROTECTED_THAI_TERMS_RE.test(chunk)) {
      PROTECTED_THAI_TERMS_RE.lastIndex = 0;
      raw.push(chunk);
    } else {
      for (const part of segmenter.segment(chunk)) {
        if (part.segment) raw.push(part.segment);
      }
    }
  }
  if (raw.length <= 1) return raw;

  // Keep opening/closing punctuation and incomplete Thai diacritic fragments (e.g. ม็ + อก -> ม็อก) attached
  const merged: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    const seg = raw[i];
    const isClosingPunct = /^[”"’')\].,!?:;…ๆฯ]+$/.test(seg);
    const isOpeningPunct = /^[“"‘'(\[]+$/.test(seg);
    const endsWithMaiTaiKhu = /\u0E47$/.test(seg);

    if (isClosingPunct && merged.length > 0 && !/\s$/.test(merged[merged.length - 1])) {
      merged[merged.length - 1] += seg;
    } else if ((isOpeningPunct || endsWithMaiTaiKhu) && i + 1 < raw.length && !/^\s/.test(raw[i + 1])) {
      raw[i + 1] = seg + raw[i + 1];
    } else {
      merged.push(seg);
    }
  }
  return merged;
}

/**
 * Renders Thai text with invisible <wbr /> word-break opportunities at true Thai word
 * boundaries. Preserves exact textContent, copy-paste, and screen-reader output.
 */
export function ThaiText({ text }: { text: string }) {
  if (!text || !THAI_CHAR_RE.test(text)) return <>{text}</>;
  const segments = segmentThaiWords(text);
  if (segments.length <= 1) return <>{text}</>;

  return (
    <>
      {segments.map((segment, index) => {
        const next = segments[index + 1];
        const needsBreakOpportunity =
          next !== undefined &&
          !/\s$/.test(segment) &&
          !/^\s/.test(next) &&
          (THAI_CHAR_RE.test(segment) || THAI_CHAR_RE.test(next));
        return (
          <Fragment key={index}>
            {segment}
            {needsBreakOpportunity && <wbr />}
          </Fragment>
        );
      })}
    </>
  );
}
