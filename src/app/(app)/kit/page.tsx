import type { Metadata } from "next";
import { KitView } from "@/components/app/kit-view";

export const metadata: Metadata = { title: "Kit do líder" };

export default function Kit() {
  return <KitView />;
}
