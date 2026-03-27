export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-cave-bg flex items-center justify-center p-4 gradient-mesh">
      {children}
    </div>
  );
}
