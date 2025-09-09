import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "루피 게임 - 아카이누를 피해라!",
  description: "원피스 루피 캐릭터를 조작하여 아카이누를 피하는 웹 게임입니다. 키보드나 터치로 조작하며 최대한 오래 살아남으세요!",
  keywords: ["원피스", "루피", "아카이누", "게임", "웹게임", "One Piece"],
  authors: [{ name: "Game Developer" }],
};

export const viewport = {
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        {children}
      </body>
    </html>
  );
}