import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "PassAll.ng — Exam Prep",
    short_name: "PassAll",
    description: "Short, focused exam prep for Nigerian students.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: "#f6f8f4",
    theme_color: "#126b4f",
    orientation: "portrait",
    icons: [
      { src: "/icons/icon-192.png", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/icon-512.png", sizes: "512x512", type: "image/png", purpose: "any maskable" }
    ]
  };
}
