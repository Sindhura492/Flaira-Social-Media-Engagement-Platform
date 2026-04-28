import "./globals.css";
import { Providers } from "./providers";
import { ConditionalLayout } from "./ConditionalLayout";
import { ErrorBoundary } from "../components/ErrorBoundary";

export const metadata = {
  title: "FLAIRA",
  description: "AI-powered social media management platform",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <ErrorBoundary>
          <Providers>
            <ConditionalLayout>{children}</ConditionalLayout>
          </Providers>
        </ErrorBoundary>
      </body>
    </html>
  );
}
