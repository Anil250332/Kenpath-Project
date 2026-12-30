import { useSyncExternalStore } from 'react';
import { Activity, ArrowDown, ArrowRight, LockKeyhole } from 'lucide-react';
import CrystalizedBall from './CrystalizedBall';
import { SampleDailyLog } from './DailyLogPreview';

const mobileViewport = '(max-width: 760px)';

function subscribeToViewport(onChange: () => void) {
  const media = window.matchMedia?.(mobileViewport);
  media?.addEventListener('change', onChange);
  return () => media?.removeEventListener('change', onChange);
}

function isMobileViewport() {
  return window.matchMedia?.(mobileViewport).matches ?? false;
}

export function HeroSection() {
  const isMobile = useSyncExternalStore(subscribeToViewport, isMobileViewport);

  return (
    <section className="landing-frame landing-hero">
      <div className="hero-panel">
        <div className="hero-grid-pattern" aria-hidden="true" data-scroll data-scroll-speed="0.06" />
        <div className="hero-copy">
          <p className="landing-kicker"><Activity size={15} aria-hidden="true" /> Personal blood glucose tracker</p>
          <h1>Track your glucose.<br /><em>See the bigger picture.</em></h1>
          <p className="hero-description">
            Log your fasting and after-meal readings in one place. Pick any date to see what you recorded and how it fits into your month.
          </p>
          <div className="hero-actions">
            <a className="landing-action landing-action-primary" href="#/signup">
              Create an account <ArrowRight size={16} aria-hidden="true" />
            </a>
            <a className="landing-action landing-action-quiet" href="#features">
              Explore reports <ArrowDown size={15} aria-hidden="true" />
            </a>
          </div>
          <p className="hero-privacy"><LockKeyhole size={14} aria-hidden="true" /> Your readings stay with your account.</p>
        </div>

        {isMobile ? (
          <SampleDailyLog />
        ) : (
          <div className="hero-orb" aria-hidden="true">
            <div className="hero-orb-fallback" />
            <CrystalizedBall
              preset="aurora"
              color="#5CFFC8"
              size={0.88}
              particleCount={12000}
              interactive
              hoverStrength={0.85}
              className="hero-orb-canvas"
            />
          </div>
        )}
      </div>
    </section>
  );
}
