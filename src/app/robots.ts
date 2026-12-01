import type { MetadataRoute } from "next";

// Only the public entry points should be found. The app areas need a session
// and the API is not meant to be indexed.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/login", "/register"],
      disallow: [
        "/dashboard",
        "/catalogo",
        "/mis-prestamos",
        "/libros",
        "/prestamos",
        "/admin",
        "/api/",
      ],
    },
  };
}
