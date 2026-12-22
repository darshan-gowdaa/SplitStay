import { site } from "./site";
export const dynamic = "force-dynamic";
export default function sitemap() {
  return site() ? [{ url: site() + "/" }] : [];
}
