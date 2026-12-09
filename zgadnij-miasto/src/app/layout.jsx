import "./globals.css";

export const metadata = {
  title: "Zgadnij, gdzie jest miasto",
  description: "Gra: kliknij na mapie Polski miejsce, w którym leży wylosowane miasto.",
};

export const viewport = { width: "device-width", initialScale: 1 };

export default function RootLayout({ children }) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
