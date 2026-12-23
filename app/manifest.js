export default function manifest() {
  return {
    name: "SplitStay",
    short_name: "SplitStay",
    description:
      "Split rent and shared bills in rupees, track repayments and rotate household chores with your flatmates.",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f6fb",
    theme_color: "#255cba",
    lang: "en-IN",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
        purpose: "any maskable",
      },
    ],
  };
}
