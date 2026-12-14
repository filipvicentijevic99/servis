import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";
import type { ClubListItem } from "@/server/queries/clubs";
import { ClubCard } from "./club-card";
import { ClubGallery } from "@/components/club-details/gallery";
import { ClubFiltersForm } from "./club-filters";
import { ClubListLoading } from "./club-list-loading";
import ClubListError from "@/app/klubovi/error";

const club: ClubListItem = {
  id: "test-club",
  slug: "test-klub",
  name: "Test klub",
  city: "Beograd",
  address: "Adresa 1",
  images: [],
  surfaces: ["CLAY", "HARD"],
  indoor: false,
  courtCount: 2,
  minPrice: 1600,
};

describe("club cards", () => {
  it("renders the club data, surface labels, price per hour and detail link", () => {
    const html = renderToStaticMarkup(<ClubCard club={club} />);
    for (const text of [
      "Test klub",
      "Beograd",
      "Šljaka",
      "Tvrda podloga",
      "1.600 RSD",
      "/ sat",
      'href="/klub/test-klub"',
    ]) {
      expect(html).toContain(text);
    }
  });

  it("renders a supplied photo with descriptive alternative text", () => {
    const image = "https://res.cloudinary.com/demo/image/upload/v1/servis/clubs/c1/court.jpg";
    const html = renderToStaticMarkup(<ClubCard club={{ ...club, images: [image] }} />);
    expect(html).toContain(encodeURIComponent(image));
    expect(html).toContain('alt="Teniski tereni kluba Test klub"');
    expect(html).not.toContain("Fotografija nije dostupna");
  });

  it("handles missing photos, prices and courts without misleading values", () => {
    const html = renderToStaticMarkup(
      <ClubCard club={{ ...club, surfaces: [], minPrice: null }} />,
    );
    expect(html).toContain("Ilustrativna fotografija teniskog terena");
    expect(html).toContain("Cena nije dostupna");
    expect(html).toContain("Nema dostupnih podloga");
    expect(html).not.toContain("RSD");
  });

  it("prefers a valid upload over blank, invalid and illustrative entries", () => {
    const upload = "https://res.cloudinary.com/servis-fixture/image/upload/court.jpg";
    const html = renderToStaticMarkup(
      <ClubCard
        club={{
          ...club,
          images: [" ", "invalid", "/clubs/club-nis.webp", "https://example.test/court.jpg", upload],
        }}
      />,
    );
    expect(html).toContain(encodeURIComponent(upload));
    expect(html).toContain('loading="lazy"');
    expect(html).not.toContain("Ilustrativna fotografija");
  });

  it.each([
    "http://res.cloudinary.com/demo/image/upload/court.jpg",
    "https://example.test/demo/image/upload/court.jpg",
    "https://res.cloudinary.com.example.test/demo/image/upload/court.jpg",
    "//res.cloudinary.com/demo/image/upload/court.jpg",
    "https://res.cloudinary.com:8443/demo/image/upload/court.jpg",
    "https://user@res.cloudinary.com/demo/image/upload/court.jpg",
    "https://res.cloudinary.com/demo/image/fetch/https://example.test/court.jpg",
    "/clubs/unknown.webp",
    "/api/tereni/court/termini",
    "/clubs/../file.svg",
    "data:image/png;base64,invalid",
  ])("uses the trusted city fallback for unsupported source %s", (image) => {
    const card = renderToStaticMarkup(<ClubCard club={{ ...club, images: [image] }} />);
    const gallery = renderToStaticMarkup(
      <ClubGallery images={[image]} name={club.name} city={club.city} />,
    );
    for (const html of [card, gallery]) {
      expect(html).toContain("%2Fclubs%2Fclub-beograd.webp");
      expect(html).toContain(">Ilustrativna fotografija teniskog terena</span>");
      expect(html).not.toContain(encodeURIComponent(image));
    }
  });

  it("uses the same city illustration and visible label in cards and empty galleries", () => {
    const card = renderToStaticMarkup(<ClubCard club={{ ...club, city: "Niš" }} />);
    const gallery = renderToStaticMarkup(<ClubGallery images={[]} name={club.name} city="Niš" />);
    for (const html of [card, gallery]) {
      expect(html).toContain("%2Fclubs%2Fclub-nis.webp");
      expect(html).toContain('alt=""');
      expect(html).toContain(">Ilustrativna fotografija teniskog terena</span>");
    }
  });

  it("labels Ada's legacy Cloudinary illustration as an illustration", () => {
    const legacyImage =
      "https://res.cloudinary.com/s9memwqk/image/upload/v1795042440/servis/clubs/cmwcf9rqj000cccvlwxdt4ofq/29e3338e-e1d0-4bfd-aebc-aa2378cd2634.webp";
    const html = renderToStaticMarkup(<ClubCard club={{ ...club, images: [legacyImage] }} />);
    expect(html).toContain("%2Fclubs%2Fclub-beograd.webp");
    expect(html).toContain(">Ilustrativna fotografija teniskog terena</span>");
    expect(html).not.toContain(encodeURIComponent(legacyImage));
  });

  it("does not confuse a zero price with a missing price", () => {
    expect(renderToStaticMarkup(<ClubCard club={{ ...club, minPrice: 0 }} />)).toContain("0 RSD");
  });

  it("escapes club content rather than rendering it as HTML", () => {
    const html = renderToStaticMarkup(
      <ClubCard club={{ ...club, name: '<script>alert("x")</script>' }} />,
    );
    expect(html).not.toContain("<script>");
    expect(html).toContain("&lt;script&gt;");
  });
});

describe("club filters and states", () => {
  it("restores all URL filters and starts a fresh search without a page parameter", () => {
    const html = renderToStaticMarkup(
      <ClubFiltersForm
        filters={{ city: "Niš", surface: "CLAY", maxPrice: 1800, page: 3 }}
        cities={["Beograd"]}
      />,
    );
    expect(html).toContain('value="Niš" selected=""');
    expect(html).toContain('value="sljaka" selected=""');
    expect(html).toContain('value="1800"');
    expect(html).not.toContain('name="strana"');
    expect(html).toContain('href="/klubovi"');
    expect(html).toContain('action="/klubovi"');
  });

  it("provides an accessible loading announcement without announcing skeletons", () => {
    const html = renderToStaticMarkup(<ClubListLoading />);
    expect(html).toContain('role="status"');
    expect(html).toContain('aria-hidden="true"');
    expect(html).toContain("Učitavanje klubova…");
  });

  it("renders a retry action without exposing internal error details", () => {
    const html = renderToStaticMarkup(<ClubListError reset={() => {}} />);
    expect(html).toContain("Klubove trenutno nije moguće učitati");
    expect(html).toContain("Pokušaj ponovo");
    expect(html).toContain("<button");
  });
});
