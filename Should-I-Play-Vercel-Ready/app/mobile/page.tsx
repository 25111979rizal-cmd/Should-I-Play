import type { Metadata } from "next";
import MobileExperience from "@/components/MobileExperience";

export const metadata: Metadata = {
  title: "Mobile Game Performance",
  description:
    "Discover Android and iOS games based on chipset, mobile GPU, RAM, and display refresh rate.",
};

export default function MobilePage() {
  return <MobileExperience />;
}
