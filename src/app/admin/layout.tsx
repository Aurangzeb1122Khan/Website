export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="dark min-h-screen" style={{ background: "var(--background)", color: "var(--foreground)" }}>
      {children}
    </div>
  );
}
