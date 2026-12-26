import GalleryChrome from "@/components/gallery/GalleryChrome";

// Same shell as /docs: fixed 3.5rem header, 16rem sidebar from lg up.
export default function GalleryLayout({ children }) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <GalleryChrome />
      <div className="pt-14 lg:pl-64">
        <main id="docs-content" tabIndex={-1} className="mx-auto max-w-[100rem] px-4 py-8 outline-none sm:px-6 lg:px-10 lg:py-10">{children}</main>
      </div>
    </div>
  );
}
