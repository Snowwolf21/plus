import type { Metadata, Viewport } from "next";
import { HomeScreen } from "@/components/marketing/home-screen";

export const metadata: Metadata = {
  title: { absolute: "Plus Print & Branding Solution" },
};

export const viewport: Viewport = {
  themeColor: "#8a02c4",
};

export default function Home() {
  return <HomeScreen />;
}
