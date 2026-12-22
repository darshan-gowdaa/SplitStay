import { site } from "./site";
export const dynamic = "force-dynamic";
export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: site() ? site() + "/sitemap.xml" : undefined,
  };
}
