import { getGallery, getGalleryCategories } from "@/lib/content";
import GalleryClient from "./GalleryClient";

export const dynamic = "force-dynamic";

export default async function GalleryPage() {
  const [items, categories] = await Promise.all([getGallery(), getGalleryCategories()]);
  return <GalleryClient galleryItems={items} dbCategories={categories} />;
}
