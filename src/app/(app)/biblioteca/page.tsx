import { Suspense } from "react";
import type { Metadata } from "next";
import { BibliotecaView } from "@/components/app/biblioteca-view";

export const metadata: Metadata = { title: "Biblioteca" };

export default function Biblioteca() {
  return (
    <Suspense>
      <BibliotecaView />
    </Suspense>
  );
}
