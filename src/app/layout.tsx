import { globalMetaTitle } from "@utils/meta";
import type { Metadata } from "next";
import AppLayout from "@/layouts/AppLayout";

export const metadata: Metadata = {
  title: `${globalMetaTitle}`,
  description:
    "Manage peers, private networks, access policies and events with NetStar, an independent dashboard based on NetBird.",
};
export default AppLayout;
