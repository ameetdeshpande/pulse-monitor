export const SERVICES = [
  {
    slug: "app-one",
    name: "App One",
    domain: "app-one.example.com",
    color: "#6366f1",
    port: 8000,
  },
  {
    slug: "app-two",
    name: "App Two",
    domain: null,
    color: "#f472b6",
    port: 8001,
  },
  {
    slug: "app-three",
    name: "App Three",
    domain: "app-three.example.com",
    color: "#22d3ee",
    port: null,
  },
] as const;

export const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "";
export const REFRESH_INTERVAL = 10_000;
