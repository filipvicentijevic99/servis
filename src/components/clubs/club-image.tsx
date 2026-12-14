"use client";

import { useState } from "react";
import Image from "next/image";
import { Building2 } from "lucide-react";

const fallbackByCity = new Map([
  ["beograd", "/clubs/club-beograd.webp"],
  ["novi sad", "/clubs/club-novi-sad.webp"],
  ["niš", "/clubs/club-nis.webp"],
]);
const defaultFallback = "/clubs/club-beograd.webp";
const illustrativePaths = new Set(fallbackByCity.values());
const illustrationLabel = "Ilustrativna fotografija teniskog terena";

function clubPhotoSource(value: string) {
  const src = value.trim();
  if (src.startsWith("/") && !src.startsWith("//") && !src.includes("\\")) {
    if (!illustrativePaths.has(src.split(/[?#]/, 1)[0])) return src;
  } else if (/^https?:\/\//i.test(src) && URL.canParse(src)) {
    return src;
  }
}

export function ClubImage({
  images,
  name,
  city,
  alt = `Teniski tereni kluba ${name}`,
  aspectClassName = "aspect-[16/10]",
  sizes = "(max-width: 639px) 100vw, (max-width: 1023px) 50vw, 33vw",
}: {
  images: string[];
  name: string;
  city: string;
  alt?: string;
  aspectClassName?: string;
  sizes?: string;
}) {
  const [failed, setFailed] = useState<string[]>([]);
  const photo = images.map(clubPhotoSource).find((src) => src && !failed.includes(src));
  const fallback = fallbackByCity.get(city.trim().toLocaleLowerCase("sr-Latn")) ?? defaultFallback;
  const src = photo ?? fallback;
  // Match the Cloudinary remote pattern in next.config.ts for stored uploads.
  const remoteUrl = src.startsWith("/") ? null : new URL(src);
  const unoptimized = remoteUrl !== null && remoteUrl.origin !== "https://res.cloudinary.com";

  return (
    <div className={`relative overflow-hidden bg-muted ${aspectClassName}`}>
      {failed.includes(src) ? (
        <div className="flex h-full flex-col items-center justify-center gap-2 text-muted-foreground">
          <Building2 aria-hidden="true" className="size-10" />
          <span className="text-sm">Fotografija nije dostupna</span>
        </div>
      ) : (
        <>
          <Image
            key={src}
            src={src}
            alt={photo ? alt : ""}
            fill
            unoptimized={unoptimized}
            loading="lazy"
            sizes={sizes}
            className="object-cover"
            onError={() => setFailed((current) => [...current, src])}
          />
          {!photo && (
            <span className="absolute right-2 bottom-2 rounded-md bg-background px-2 py-1 text-xs font-medium text-foreground">
              {illustrationLabel}
            </span>
          )}
        </>
      )}
    </div>
  );
}
