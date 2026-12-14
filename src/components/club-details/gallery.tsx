"use client";

import { useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { ClubImage } from "@/components/clubs/club-image";
import { Button } from "@/components/ui/button";
import { galleryIndex } from "@/lib/club-details";

export function ClubGallery({ images, name, city }: { images: string[]; name: string; city: string }) {
  const [index, setIndex] = useState(0);
  const move = (direction: number) =>
    setIndex((current) => galleryIndex(current, direction, images.length));

  return (
    <section
      aria-label={`Fotografije kluba ${name}`}
      aria-roledescription="karusel"
      className="overflow-hidden rounded-2xl border bg-card"
      onKeyDown={(event) => {
        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
          event.preventDefault();
          move(event.key === "ArrowRight" ? 1 : -1);
        }
      }}
    >
      <div
        role="group"
        aria-roledescription="slajd"
        aria-label={images.length ? `${index + 1} od ${images.length}` : "Nema fotografija"}
      >
        <ClubImage
          images={images.slice(index, index + 1)}
          name={name}
          city={city}
          alt={`${name} — fotografija ${index + 1}`}
          aspectClassName="aspect-[4/3] sm:aspect-[16/7]"
          sizes="(max-width: 1151px) 100vw, 1120px"
        />
      </div>
      {images.length > 1 && (
        <div className="flex items-center justify-between gap-3 p-3">
          <Button
            variant="outline"
            className="min-h-11"
            aria-label="Prethodna fotografija"
            onClick={() => move(-1)}
          >
            <ChevronLeft aria-hidden="true" />
          </Button>
          <p className="text-sm text-muted-foreground" aria-live="polite" aria-atomic="true">
            Fotografija {index + 1} od {images.length}
          </p>
          <Button
            variant="outline"
            className="min-h-11"
            aria-label="Sledeća fotografija"
            onClick={() => move(1)}
          >
            <ChevronRight aria-hidden="true" />
          </Button>
        </div>
      )}
    </section>
  );
}
