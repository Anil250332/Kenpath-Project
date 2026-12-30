import { useState } from 'react';
import { BarChart3, CalendarDays, CalendarRange } from 'lucide-react';
import { sampleDayValues } from '../sampleReadings';

const reports = [
  {
    title: 'Daily',
    range: '15 Oct 2026',
    description: 'Readings from the selected date, grouped by meal slot.',
    icon: CalendarDays,
    values: sampleDayValues,
    labels: ['Fasting', 'Breakfast', 'Lunch', 'Dinner'],
  },
  {
    title: 'Month-to-date',
    range: '1–15 Oct 2026',
    description: 'Readings from the first day of the month through the selected date.',
    icon: BarChart3,
    values: [117, 109, 133, ...sampleDayValues],
    labels: ['1 Oct', '5 Oct', '10 Oct', '15 Oct AM', 'Breakfast', 'Lunch', 'Dinner'],
  },
  {
    title: 'Previous month',
    range: '1–30 Sep 2026',
    description: 'Readings from the full calendar month before the selected date.',
    icon: CalendarRange,
    values: [110, 149, 118, 95, 123],
    labels: ['1 Sep', '6 Sep', '15 Sep', '24 Sep', '30 Sep'],
  },
];

export function ClinicalFeatures() {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const report = reports[selectedIndex];
  const average = report.values.reduce((sum, value) => sum + value, 0) / report.values.length;
  const stats = [
    { label: 'Average', value: average.toFixed(1) },
    { label: 'Highest', value: Math.max(...report.values) },
    { label: 'Lowest', value: Math.min(...report.values) },
    { label: 'Readings', value: report.values.length },
  ];

  return (
    <section id="features" tabIndex={-1} className="landing-frame landing-reports" aria-labelledby="report-preview-title">
      <div className="report-showcase">
        <div className="report-intro" data-scroll>
          <p className="landing-kicker"><BarChart3 size={16} aria-hidden="true" /> Report preview</p>
          <h2 id="report-preview-title">See how your readings change.</h2>
          <p>Try the date ranges with sample data. In your account, the reports use the readings you save.</p>
          <fieldset className="report-options">
            <legend className="sr-only">Sample report date range</legend>
            {reports.map(({ title, description, icon: Icon }, index) => (
              <label key={title} className="report-option">
                <input
                  type="radio"
                  name="sample-report"
                  checked={selectedIndex === index}
                  onChange={() => setSelectedIndex(index)}
                />
                <span className="report-option-icon"><Icon size={17} aria-hidden="true" /></span>
                <span><strong>{title}</strong><small>{description}</small></span>
              </label>
            ))}
          </fieldset>
        </div>

        <div className="sample-report" aria-live="polite" data-scroll>
          <div className="preview-header">
            <div><h3>{report.title} snapshot</h3><p>{report.range}</p></div>
            <span className="preview-label">Sample data</span>
          </div>
          <dl className="sample-stats">
            {stats.map(({ label, value }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
          <figure className="sample-chart">
            <figcaption>Glucose readings <span>mg/dl</span></figcaption>
            <ul aria-label="Sample values in mg/dl">
              {report.values.map((value, index) => (
                <li key={report.labels[index]}>
                  <span className="sample-bar-track">
                    <span className="sample-bar" style={{ height: `${value / 2}%` }} aria-hidden="true" />
                    <strong>{value}</strong>
                  </span>
                  <small>{report.labels[index]}</small>
                </li>
              ))}
            </ul>
          </figure>
        </div>
      </div>
    </section>
  );
}
