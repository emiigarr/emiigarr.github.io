// ─────────────────────────────────────────────────────────────────────────────
// Personal Corner (bottom of the About page)
//
// This is the only file you need to edit. Add entries to any list below.
// A list that is empty shows faint dashed placeholder slots on the page,
// so you can see the layout before you fill it in.
//
// Images (optional): put files in  public/about/  and refer to them as
//   image: "/about/my-photo.jpg"
// Without an image, the frame/postcard/polaroid shows a dye-colour swatch.
// ─────────────────────────────────────────────────────────────────────────────

export type Book = {
  title: string;
  author: string;
  /** One line about why you love it; shown when the spine is picked. */
  note?: string;
  /** Spine width. Default "medium". */
  thickness?: "thin" | "medium" | "thick";
  /** Any CSS colour; otherwise the shelf cycles through the site's dye colours. */
  color?: string;
  /** Adds a little ribbon bookmark to the spine. */
  nowReading?: boolean;
};

export type Artist = {
  artist: string;
  /** A favourite song or album. */
  favorite?: string;
  note?: string;
};

export type Painting = {
  title: string;
  artist: string;
  year?: string;
  image?: string;
  note?: string;
};

export type Building = {
  name: string;
  place?: string;
  architect?: string;
  image?: string;
};

export type FashionPick = {
  /** A designer, piece, or style. */
  label: string;
  note?: string;
  image?: string;
};

/** Optional line under the "A Personal Corner" heading. Leave "" to hide it. */
export const intro = "";

export const books: Book[] = [
  // { title: "Book Title", author: "Author Name", note: "Why I love it.", thickness: "thick", nowReading: true },
];

export const music: Artist[] = [
  // { artist: "Artist Name", favorite: "Favourite Song", note: "Optional note." },
];

export const paintings: Painting[] = [
  // { title: "Painting Title", artist: "Painter", year: "1890", image: "/about/painting.jpg" },
];

export const architecture: Building[] = [
  // { name: "Building Name", place: "City, Country", architect: "Architect", image: "/about/building.jpg" },
];

export const fashion: FashionPick[] = [
  // { label: "Designer or piece", note: "Optional note.", image: "/about/look.jpg" },
];
