import LZString from 'lz-string';
import { RecapData, ThemeId } from '../types';

export const encodeState = (data: RecapData, themeId: ThemeId): string => {
  const state = JSON.stringify({ d: data, t: themeId });
  return LZString.compressToEncodedURIComponent(state);
};

export const decodeState = (encoded: string): { data: RecapData; themeId: ThemeId } | null => {
  try {
    const json = LZString.decompressFromEncodedURIComponent(encoded);
    if (!json) return null;
    const parsed = JSON.parse(json);
    return { data: parsed.d, themeId: parsed.t };
  } catch (e) {
    console.error('Failed to decode state', e);
    return null;
  }
};
