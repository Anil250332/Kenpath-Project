import { useEffect, useRef } from 'react';
import LocomotiveScroll from 'locomotive-scroll';
import 'locomotive-scroll/locomotive-scroll.css';
import { LandingNavbar } from './components/Navbar';
import { HeroSection } from './components/HeroSection';
import { DailyLogPreview } from './components/DailyLogPreview';
import { HowItWorks } from './components/HowItWorks';
import { ClinicalFeatures } from './components/ClinicalFeatures';
import { CtaBanner } from './components/CtaBanner';
import { LandingFooter } from './components/Footer';
import './landing.css';

export function LandingPage() {
  const landingRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const landing = landingRef.current;
    if (!landing || !window.matchMedia || !window.IntersectionObserver || !window.ResizeObserver) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    let scroll: LocomotiveScroll | undefined;
    let startFrame = 0;

    function syncMotionPreference() {
      window.cancelAnimationFrame(startFrame);
      if (reducedMotion.matches) {
        scroll?.destroy();
        scroll = undefined;
        landing?.classList.remove('has-smooth-scroll');
      } else if (!scroll) {
        startFrame = window.requestAnimationFrame(() => {
          scroll = new LocomotiveScroll();
          landing?.classList.add('has-smooth-scroll');
        });
      }
    }

    function navigateToSection(event: MouseEvent) {
      if (!scroll || event.defaultPrevented || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      if (!(event.target instanceof Element)) return;

      const hash = event.target.closest('a[href^="#"]')?.getAttribute('href');
      if (!hash) return;
      const section = document.getElementById(hash.slice(1));
      if (!section || !landing?.contains(section)) return;

      event.preventDefault();
      if (window.location.hash !== hash) window.history.pushState(null, '', hash);
      section.focus({ preventScroll: true });
      scroll.scrollTo(section);
    }

    syncMotionPreference();
    reducedMotion.addEventListener('change', syncMotionPreference);
    landing.addEventListener('click', navigateToSection);

    return () => {
      window.cancelAnimationFrame(startFrame);
      reducedMotion.removeEventListener('change', syncMotionPreference);
      landing.removeEventListener('click', navigateToSection);
      scroll?.destroy();
    };
  }, []);

  return (
    <div ref={landingRef} id="top" tabIndex={-1} className="sweety-landing min-h-screen antialiased selection:bg-teal-100 selection:text-teal-900">
      <LandingNavbar />
      <main>
        <HeroSection />
        <DailyLogPreview />
        <HowItWorks />
        <ClinicalFeatures />
        <CtaBanner />
      </main>
      <LandingFooter />
    </div>
  );
}

export default LandingPage;
