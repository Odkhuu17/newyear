import "./globals.css";

export const metadata = {
  title: "Цаст хот • Шинэ жилийн аялал",
  description: "Цаст хотын шинэ жилийн интерактив хөтөлбөр.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="mn">
      <body>{children}</body>
    </html>
  );
}
