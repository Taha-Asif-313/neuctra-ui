import { itemPage } from "@/components/gallery/GalleryPage";

const { Page, generateMetadata, generateStaticParams } = itemPage("blocks");

export const dynamicParams = false;
export { generateMetadata, generateStaticParams };
export default Page;
