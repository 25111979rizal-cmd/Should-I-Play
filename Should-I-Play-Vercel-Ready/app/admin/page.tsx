import type { Metadata } from "next";
import AdminExperience from "@/components/AdminExperience";

export const metadata: Metadata = {
  title: "Local Data Studio",
  description:
    "Manage local game records, source metadata, CSV and JSON imports, duplicate detection, and archival state.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminExperience />;
}
