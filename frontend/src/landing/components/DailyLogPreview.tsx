import { ArrowRight, CalendarDays, Moon, Sun, Sunrise, Utensils } from 'lucide-react';
import { READING_SLOTS } from '../../utils/validation';
import { sampleDayValues } from '../sampleReadings';

const slotIcons = [Sunrise, Sun, Utensils, Moon];

export function SampleDailyLog() {
  return (
    <div className="daily-log-preview">
      <div className="preview-header">
        <div className="daily-log-date">
          <CalendarDays size={18} aria-hidden="true" />
          <time dateTime="2026-10-15">15 October 2026</time>
        </div>
        <span className="preview-label">Sample data</span>
      </div>
      <dl className="daily-log-slots" aria-label="Sample daily glucose readings">
        {READING_SLOTS.map((slot, index) => {
          const Icon = slotIcons[index];
          return (
            <div key={slot}>
              <dt><Icon size={16} aria-hidden="true" /> {slot}</dt>
              <dd>{sampleDayValues[index]} <small>mg/dl</small></dd>
            </div>
          );
        })}
      </dl>
    </div>
  );
}

export function DailyLogPreview() {
  return (
    <section id="daily-log" tabIndex={-1} className="landing-frame daily-log-section" aria-labelledby="daily-log-title">
      <div className="daily-log-showcase">
        <div className="daily-log-copy">
          <h2 id="daily-log-title">A day in your glucose log</h2>
          <p>Start with your fasting reading or log a reading after breakfast, lunch, or dinner. Leave a slot blank if you didn’t take a reading.</p>
          <a className="daily-log-link" href="#features">Compare report date ranges <ArrowRight size={17} aria-hidden="true" /></a>
        </div>
        <SampleDailyLog />
      </div>
    </section>
  );
}
