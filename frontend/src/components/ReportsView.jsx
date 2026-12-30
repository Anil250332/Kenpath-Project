import { useEffect, useState } from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Calendar } from 'lucide-react';
import { reportsApi } from '../services/api';
import {
  formatDateRange,
  formatDisplayDate,
  formatShortDayMonth,
  getLocalToday,
} from '../utils/dateUtils';

function ReportSummaryCard({ title, description, rangeLabel, report }) {
  return (
    <article className="card report-card">
      <div className="report-card-head">
        <div>
          <h3>{title}</h3>
          <p className="muted-text">{description}</p>
        </div>
        <span className="date-chip">{rangeLabel}</span>
      </div>

      {!report || report.isEmpty ? (
        <div className="report-empty">
          <p>No readings recorded for this period yet.</p>
        </div>
      ) : (
        <dl className="metrics-grid">
          <div className="metric-box highlight">
            <dt>Average</dt>
            <dd>
              {Number(report.average).toFixed(1)}{' '}
              <span className="unit">mg/dl</span>
            </dd>
          </div>
          <div className="metric-box">
            <dt>Total readings</dt>
            <dd>{report.count}</dd>
          </div>
          <div className="metric-box">
            <dt>Highest</dt>
            <dd>
              {report.highest} <span className="unit">mg/dl</span>
            </dd>
          </div>
          <div className="metric-box">
            <dt>Lowest</dt>
            <dd>
              {report.lowest} <span className="unit">mg/dl</span>
            </dd>
          </div>
        </dl>
      )}
    </article>
  );
}

export default function ReportsView({ refreshKey = 0 }) {
  const today = getLocalToday();
  const [selectedDate, setSelectedDate] = useState(today);
  const [chartScope, setChartScope] = useState('monthToDate');
  const [result, setResult] = useState({ key: '', data: null, error: '' });

  const requestKey = `${selectedDate}:${refreshKey}`;

  useEffect(() => {
    let cancelled = false;
    reportsApi
      .getReports(selectedDate)
      .then((data) => {
        if (!cancelled) {
          setResult({ key: requestKey, data, error: '' });
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setResult({
            key: requestKey,
            data: null,
            error: err.message || 'Could not load reports.',
          });
        }
      });

    return () => {
      cancelled = true;
    };
  }, [selectedDate, requestKey]);

  const loading = result.key !== requestKey;
  const reports = result.data;
  const error = result.key === requestKey ? result.error : '';

  const daily = reports?.daily;
  const monthToDate = reports?.monthToDate;
  const monthly = reports?.monthly;
  const activeTrend = chartScope === 'monthly' ? monthly : monthToDate;

  const chartData = (activeTrend?.readings || []).map((reading) => ({
    tick: formatShortDayMonth(reading.date),
    fullDate: formatDisplayDate(reading.date),
    slot: reading.slot,
    value: reading.value,
  }));

  return (
    <div className="reports-stack">
      <div className="page-header-row">
        <div>
          <h1>Glucose Reports</h1>
          <p className="muted-text">
            Select any date to check that day&apos;s readings, month-to-date progress,
            and previous month summary.
          </p>
        </div>

        <div className="date-picker-card">
          <label htmlFor="report-date">
            <Calendar size={15} aria-hidden="true" /> Selected date
          </label>
          <input
            id="report-date"
            type="date"
            value={selectedDate}
            onChange={(e) => setSelectedDate(e.target.value || today)}
          />
        </div>
      </div>

      {error && (
        <div className="alert alert-error" role="alert">
          {error}
        </div>
      )}

      {loading ? (
        <div className="card empty-state">Loading reports...</div>
      ) : (
        <>
          <section className="reports-grid">
            <ReportSummaryCard
              title="Daily Report"
              description="Selected date"
              rangeLabel={
                daily
                  ? formatDisplayDate(daily.startDate)
                  : formatDisplayDate(selectedDate)
              }
              report={daily}
            />
            <ReportSummaryCard
              title="Month-to-Date"
              description="1st of month to selected date"
              rangeLabel={
                monthToDate
                  ? formatDateRange(monthToDate.startDate, monthToDate.endDate)
                  : ''
              }
              report={monthToDate}
            />
            <ReportSummaryCard
              title="Previous Month"
              description="Full previous calendar month"
              rangeLabel={
                monthly ? formatDateRange(monthly.startDate, monthly.endDate) : ''
              }
              report={monthly}
            />
          </section>

          <div className="reports-detail-grid">
            <section className="card">
              <div className="card-header">
                <div>
                  <h2>Readings on {formatDisplayDate(daily?.startDate || selectedDate)}</h2>
                  <p className="muted-text">
                    Each logged reading by time slot for the selected date
                  </p>
                </div>
              </div>

              {!daily || daily.readings.length === 0 ? (
                <div className="empty-state">
                  <p>No readings were recorded on {formatDisplayDate(selectedDate)}.</p>
                  <p className="muted-text">
                    Pick another date above or add a reading on the Readings tab.
                  </p>
                </div>
              ) : (
                <ul className="daily-slot-list">
                  {daily.readings.map((reading) => (
                    <li key={reading.id} className="daily-slot-item">
                      <span className="slot-pill">{reading.slot}</span>
                      <span className="numeric-cell">
                        <strong>{reading.value}</strong>{' '}
                        <span className="unit">mg/dl</span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>

            <section className="card chart-card">
              <div className="card-header wrap">
                <div>
                  <h2>Monthly Glucose Trend</h2>
                  <p className="muted-text">
                    {activeTrend
                      ? `${formatDateRange(activeTrend.startDate, activeTrend.endDate)} · values in mg/dl`
                      : ''}
                  </p>
                </div>
                <div className="segmented-tabs compact">
                  <button
                    type="button"
                    className={
                      chartScope === 'monthToDate' ? 'tab-btn active' : 'tab-btn'
                    }
                    onClick={() => setChartScope('monthToDate')}
                  >
                    Month-to-date
                  </button>
                  <button
                    type="button"
                    className={
                      chartScope === 'monthly' ? 'tab-btn active' : 'tab-btn'
                    }
                    onClick={() => setChartScope('monthly')}
                  >
                    Previous month
                  </button>
                </div>
              </div>

              {chartData.length === 0 ? (
                <div className="empty-state">
                  <p>No readings available to plot for this period.</p>
                </div>
              ) : (
                <div className="chart-container">
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart
                      data={chartData}
                      margin={{ top: 10, right: 14, left: 0, bottom: 4 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="tick" minTickGap={18} tick={{ fontSize: 12 }} />
                      <YAxis domain={[40, 'auto']} width={39} tick={{ fontSize: 12 }} />
                      <Tooltip
                        formatter={(val) => [`${val} mg/dl`, 'Glucose']}
                        labelFormatter={(_label, items) => {
                          const point = items?.[0]?.payload;
                          return point
                            ? `${point.fullDate} · ${point.slot}`
                            : _label;
                        }}
                      />
                      <Line
                        type="monotone"
                        dataKey="value"
                        stroke="#0d9488"
                        strokeWidth={2.5}
                        dot={{ r: 4, fill: '#0d9488' }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </section>
          </div>
        </>
      )}
    </div>
  );
}
