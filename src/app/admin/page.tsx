import type { Metadata } from "next";
import { AdminConsoleClient } from "@/components/admin/AdminConsoleClient";

export const metadata: Metadata = {
  title: "Admin Review Console | 秘書處審核工作台",
  description: "Secretariat console for reviewing D1 intake submissions and NGO verification.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AdminPage() {
  return <AdminConsoleClient />;
}
