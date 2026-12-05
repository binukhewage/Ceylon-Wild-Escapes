import { admin } from "@/lib/content";
import GalleryManager from "./GalleryManager";

export default async function GalleryAdminPage() {
  const [images, categories] = await Promise.all([admin.gallery(), admin.categories()]);
  return <GalleryManager initialImages={images} categories={categories} />;
}
