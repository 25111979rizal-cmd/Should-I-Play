import type { Metadata } from "next";
import UpcomingExperience from "@/components/UpcomingExperience";

export const metadata: Metadata = {
  title: "Upcoming Games & Release Calendar",
  description:
    "Internal release calendar, Most Anticipated rankings, Hype Meter, compatibility, and a local watchlist.",
};

export default function UpcomingPage() {
  return <UpcomingExperience />;
}
