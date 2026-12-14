import { useEffect, useState } from "react";
import { readCachedImageBlob } from "./adventureAssetCache";
import { resolveAdventureImageUrl } from "./adventureAssets";

/** Prefer IndexedDB cached image (scene art, floor plans); fall back to network URL. */
export function useAdventureSceneImage(
  adventureId: string,
  imageRef: string | null | undefined,
): string | null {
  const [src, setSrc] = useState<string | null>(null);

  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    void (async () => {
      if (!imageRef?.trim()) {
        setSrc(null);
        return;
      }
      const ref = imageRef.trim();
      const cached = await readCachedImageBlob(adventureId, ref);
      if (cancelled) {
        return;
      }
      if (cached) {
        objectUrl = URL.createObjectURL(cached);
        setSrc(objectUrl);
        return;
      }
      setSrc(resolveAdventureImageUrl(adventureId, ref));
    })();

    return () => {
      cancelled = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [adventureId, imageRef]);

  return src;
}