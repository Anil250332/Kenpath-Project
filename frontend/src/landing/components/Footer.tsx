import SweetyMark from '../../components/SweetyMark';

export function LandingFooter() {
  return (
    <footer className="border-t border-slate-200 bg-white py-10">
      <div className="mx-auto flex max-w-7xl flex-col justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
        <a href="#top" className="flex items-center gap-3 text-slate-900">
          <SweetyMark className="footer-mark" />
          <span className="font-black">Sweety</span>
        </a>
        <nav aria-label="Footer" className="flex flex-wrap gap-x-5 gap-y-3 text-sm font-semibold text-slate-600">
          <a href="#daily-log" className="hover:text-teal-700">Daily log</a>
          <a href="#how-it-works" className="hover:text-teal-700">How it works</a>
          <a href="#features" className="hover:text-teal-700">Reports</a>
          <a href="#/login" className="hover:text-teal-700">Log in</a>
        </nav>
      </div>
    </footer>
  );
}
