import { BarChart3, CalendarDays, Droplet, Pencil } from 'lucide-react';

const steps = [
  {
    title: 'Choose a date',
    description: 'Add a reading for today or fill in a missing entry from a previous day.',
    icon: CalendarDays,
  },
  {
    title: 'Pick a slot',
    description: 'Enter one whole-number reading in mg/dl per slot. Log as many as four a day.',
    icon: Droplet,
  },
  {
    title: 'Update your log',
    description: 'Edit a saved value, move a reading to another slot, or delete an entry.',
    icon: Pencil,
  },
  {
    title: 'Open your reports',
    description: 'See your daily entries and compare them with your monthly summaries.',
    icon: BarChart3,
  },
];

export function HowItWorks() {
  return (
    <section id="how-it-works" tabIndex={-1} className="landing-frame landing-workflow" aria-labelledby="workflow-title">
      <div className="landing-section-heading">
        <h2 id="workflow-title">From reading to report</h2>
        <p>Choose a date and a time slot whenever you have a reading to record.</p>
      </div>
      <ol className="workflow-steps">
        {steps.map(({ title, description, icon: Icon }) => (
          <li key={title} className="workflow-card" data-scroll>
            <span className="workflow-icon"><Icon size={20} aria-hidden="true" /></span>
            <h3>{title}</h3>
            <p>{description}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}
