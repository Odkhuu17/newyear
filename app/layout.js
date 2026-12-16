import "./globals.css";

export const metadata = {
  title: "Шинэ жилийн урилга",
  description: "Шинэ жилийн баярын урилга",
};

export default function RootLayout({ children }) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}
