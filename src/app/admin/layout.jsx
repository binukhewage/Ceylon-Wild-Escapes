export const metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

export default function AdminRootLayout({ children }) {
  return <div className="min-h-screen bg-[#0a0c0b] text-neutral-100 font-sans antialiased">{children}</div>;
}
