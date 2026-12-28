const PHOTOS = [
  { photo: "/gallery/photos/margherita.webp", alt: "Margherita pizza on a patterned plate", place: "col-span-2 h-full max-lg:aspect-[3/2] lg:row-span-2" },
  { photo: "/gallery/photos/wings.webp", alt: "Glazed wings with sesame seeds", place: "aspect-square" },
  { photo: "/gallery/photos/iced-tea.webp", alt: "Iced tea with lime on a wooden board", place: "aspect-square" },
  { photo: "/gallery/photos/pizza-two.webp", alt: "Two friends sharing a pizza from the box", place: "col-span-2 aspect-[2/1]" },
];

export default function FoodMosaic() {
  return (
    <section aria-label="Photos of the food" className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 py-10 sm:gap-4 sm:px-6 lg:grid-cols-4">
      {PHOTOS.map(({ photo, alt, place }) => (
        <div key={photo} className={`group overflow-hidden rounded-3xl ${place}`}>
          <img src={photo} alt={alt} width={1200} height={800} loading="lazy" className="size-full object-cover transition-transform duration-700 group-hover:scale-105 motion-reduce:transform-none" />
        </div>
      ))}
    </section>
  );
}
