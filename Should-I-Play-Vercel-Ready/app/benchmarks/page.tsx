import type { Metadata } from "next";
import BenchmarkExperience from "@/components/BenchmarkExperience";

export const metadata: Metadata = {
  title: "Community FPS Benchmarks",
  description:
    "Explore community PC benchmarks and submit CPU, GPU, RAM, settings, average FPS, and 1% low data.",
};

export default function BenchmarksPage() {
  return <BenchmarkExperience />;
}
