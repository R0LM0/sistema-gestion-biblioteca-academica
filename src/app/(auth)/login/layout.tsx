import type { Metadata } from "next";

// The login page is a client component, so its metadata lives in this layout.
// Googlebot reaches it after the home page redirect; one canonical keeps every
// variant of the URL as a single page.
export const metadata: Metadata = {
  alternates: { canonical: "/login" },
};

export default function LoginLayout({ children }: { children: React.ReactNode }) {
  return children;
}
