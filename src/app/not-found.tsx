import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-canvas-dark text-slate-100 p-4 select-none">
      <h2 className="text-2xl font-bold mb-2 text-amber-500">404 - Page Not Found</h2>
      <p className="text-slate-400 mb-6 text-sm">The requested simulation resource could not be found.</p>
      <Link
        href="/"
        className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-black font-semibold rounded-lg text-xs transition-colors shadow-md"
      >
        Return to AC Generator Simulator
      </Link>
    </div>
  );
}
