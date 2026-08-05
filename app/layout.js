import "./globals.css";
import NotificationContainer from "@/components/NotificationContainer";
import KeyboardShortcuts from "@/components/KeyboardShortcuts";

export const metadata = {
  title: "ATS Resume Builder",
  description: "Build ATS-friendly resumes with AI assistance",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
        <NotificationContainer />
        <KeyboardShortcuts />
      </body>
    </html>
  );
}
