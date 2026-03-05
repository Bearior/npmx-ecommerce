import type { Metadata } from "next";
import "./globals.css";
import Providers from "@/providers/Providers";

export const metadata: Metadata = {
  title: "NPMX Ecommerce | ร้านแฟชั่นออนไลน์",
  description:
    "ค้นพบเทรนด์แฟชั่นล่าสุด ช้อปเสื้อผ้า เครื่องประดับ รองเท้า และอื่นๆ ที่ NPMX Ecommerce",
  keywords: "แฟชั่น, อีคอมเมิร์ซ, เสื้อผ้า, รองเท้า, เครื่องประดับ, ช้อปปิ้งออนไลน์",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="th">
      <body id="__next">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
