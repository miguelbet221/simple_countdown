import { useState, useEffect } from "react";
import { getImage } from "../lib/db";

// Returns an object URL for a stored image blob, or null if none exists.
// Automatically revokes the URL when the component unmounts or id changes.
export function useImageURL(imageId: string | null): string | null {
  const [url, setUrl] = useState<string | null>(null);

  useEffect(() => {
    if (!imageId) {
      setUrl(null);
      return;
    }
    let objectUrl: string | null = null;
    getImage(imageId).then((blob) => {
      if (blob) {
        objectUrl = URL.createObjectURL(blob);
        setUrl(objectUrl);
      }
    });
    return () => {
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [imageId]);

  return url;
}
