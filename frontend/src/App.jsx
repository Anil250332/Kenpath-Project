import { useCallback, useEffect, useState, useSyncExternalStore } from 'react';
import {
  BarChart3,
  CheckCircle2,
  Circle,
  ClipboardList,
  LogOut,
} from 'lucide-react';
import AuthPage from './components/AuthPage';
import RollingNavLabel from './components/RollingNavLabel';
import SweetyMark from './components/SweetyMark';
import ReadingForm from './components/ReadingForm';
import ReadingsList from './components/ReadingsList';
import ReportsView from './components/ReportsView';
import LandingPage from './landing/LandingPage';
import {
  authApi,
  getStoredToken,
  readingsApi,
  setStoredToken,
} from './services/api';
import { formatDisplayDate, getLocalToday } from './utils/dateUtils';
import { READING_SLOTS } from './utils/validation';
import './App.css';

function subscribeToHash(onChange) {
  window.addEventListener('hashchange', onChange);
  return () => window.removeEventListener('hashchange', onChange);
}

function getAuthMode() {
  if (window.location.hash === '#/login') return 'login';
  if (window.location.hash === '#/signup') return 'register';
  return null;
}

function openAuthMode(mode) {
  window.history.replaceState(null, '', mode === 'register' ? '#/signup' : '#/login');
  window.dispatchEvent(new Event('hashchange'));
}

function clearPageHash() {
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
}

function closeAuthDialog() {
  clearPageHash();
  window.dispatchEvent(new Event('hashchange'));
}

export default function App() {
  const authMode = useSyncExternalStore(subscribeToHash, getAuthMode);
  const [user, setUser] = useState(null);
  const [bootstrapping, setBootstrapping] = useState(() => Boolean(getStoredToken()));
  const [activeTab, setActiveTab] = useState('readings');

  const [readings, setReadings] = useState([]);
  const [todayReadings, setTodayReadings] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    total: 0,
    totalPages: 1,
  });
  const [loadingReadings, setLoadingReadings] = useState(false);
  const [editingReading, setEditingReading] = useState(null);
  const [prefillSlot, setPrefillSlot] = useState(READING_SLOTS[0]);
  const [prefillTick, setPrefillTick] = useState(0);
  const [feedbackNotice, setFeedbackNotice] = useState('');
  const [reportRefreshKey, setReportRefreshKey] = useState(0);

  const today = getLocalToday();

  const handleLogout = useCallback(() => {
    setStoredToken(null);
    clearPageHash();
    setUser(null);
    setReadings([]);
    setTodayReadings([]);
    setEditingReading(null);
    setFeedbackNotice('');
    setActiveTab('readings');
  }, []);

  useEffect(() => {
    const token = getStoredToken();
    if (!token) return;

    let cancelled = false;
    authApi
      .getProfile()
      .then((data) => {
        if (!cancelled) {
          setUser(data.user);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setStoredToken(null);
        }
      })
      .finally(() => {
        if (!cancelled) {
          setBootstrapping(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const loadReadings = useCallback(
    async (targetPage = pagination.page) => {
      if (!user) return;
      setLoadingReadings(true);
      try {
        const [listData, todayData] = await Promise.all([
          readingsApi.list({ page: targetPage, limit: pagination.limit }),
          readingsApi.list({ date: today, limit: 4 }),
        ]);
        setReadings(listData.readings);
        setPagination(listData.pagination);
        setTodayReadings(todayData.readings);
      } finally {
        setLoadingReadings(false);
      }
    },
    [user, pagination.page, pagination.limit, today]
  );

  useEffect(() => {
    if (!user || activeTab !== 'readings') return;

    let cancelled = false;
    Promise.all([
      readingsApi.list({ page: pagination.page, limit: pagination.limit }),
      readingsApi.list({ date: today, limit: 4 }),
    ])
      .then(([listData, todayData]) => {
        if (cancelled) return;
        setReadings(listData.readings);
        setPagination(listData.pagination);
        setTodayReadings(todayData.readings);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoadingReadings(false);
      });

    return () => {
      cancelled = true;
    };
  }, [user, activeTab, pagination.page, pagination.limit, today]);

  function handleAuthenticated(authenticatedUser, token) {
    setStoredToken(token);
    clearPageHash();
    setUser(authenticatedUser);
    setActiveTab('readings');
  }

  async function handleSaveReading(payload) {
    if (editingReading) {
      await readingsApi.update(editingReading.id, payload);
      setEditingReading(null);
      setFeedbackNotice('Reading updated.');
    } else {
      await readingsApi.create(payload);
      setFeedbackNotice(`Saved ${payload.slot} reading (${payload.value} mg/dl).`);
    }
    setReportRefreshKey((prev) => prev + 1);
    await loadReadings(1);
  }

  async function handleDeleteReading(id) {
    await readingsApi.remove(id);
    if (editingReading?.id === id) {
      setEditingReading(null);
    }
    setFeedbackNotice('Reading deleted.');
    setReportRefreshKey((prev) => prev + 1);
    const nextPage =
      readings.length === 1 && pagination.page > 1
        ? pagination.page - 1
        : pagination.page;
    await loadReadings(nextPage);
  }

  function handleQuickSelectSlot(slot) {
    setEditingReading(null);
    setPrefillSlot(slot);
    setPrefillTick((prev) => prev + 1);
    setFeedbackNotice('');
  }

  if (bootstrapping) {
    return (
      <div className="boot-screen">
        <p>Loading Sweety...</p>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <LandingPage />
        {authMode && (
          <AuthPage
            mode={authMode}
            onModeChange={openAuthMode}
            onClose={closeAuthDialog}
            onAuthenticated={handleAuthenticated}
          />
        )}
      </>
    );
  }

  const todayBySlot = new Map(todayReadings.map((r) => [r.slot, r]));

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="sweety-nav-panel topbar-inner">
          <div className="sweety-nav-brand">
            <SweetyMark />
            <div>
              <strong>Sweety</strong>
              <span className="brand-sub">Blood Glucose Tracker</span>
            </div>
          </div>

          <nav className="sweety-nav-links dashboard-nav-links" aria-label="Dashboard">
            <button
              type="button"
              className="sweety-nav-link"
              aria-current={activeTab === 'readings' ? 'page' : undefined}
              onClick={() => setActiveTab('readings')}
            >
              <ClipboardList size={17} aria-hidden="true" />
              <RollingNavLabel>Readings</RollingNavLabel>
            </button>
            <button
              type="button"
              className="sweety-nav-link"
              aria-current={activeTab === 'reports' ? 'page' : undefined}
              onClick={() => setActiveTab('reports')}
            >
              <BarChart3 size={17} aria-hidden="true" />
              <RollingNavLabel>Reports</RollingNavLabel>
            </button>
          </nav>

          <div className="user-controls">
            <span className="nav-account" title={user.name}>
              <span className="nav-account-avatar" aria-hidden="true">{Array.from(user.name.trim())[0]?.toLocaleUpperCase()}</span>
              <span className="user-name">{user.name}</span>
            </span>
            <button
              type="button"
              className="sweety-nav-link nav-logout"
              onClick={handleLogout}
            >
              <LogOut size={17} aria-hidden="true" />
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {activeTab === 'readings' && (
          <div className="readings-stack">
            <div className="page-header-row">
              <div>
                <h1>Daily Blood Glucose Log</h1>
                <p className="muted-text">
                  Record up to 4 readings per day across your mealtime slots, or
                  switch to Reports for daily &amp; monthly summaries.
                </p>
              </div>
              <span className="today-count-badge">
                Today ({formatDisplayDate(today)}):{' '}
                <strong>{todayReadings.length} / 4</strong> logged
              </span>
            </div>

            <section className="today-slots-grid" aria-label="Today's 4 slots">
              {READING_SLOTS.map((slot) => {
                const reading = todayBySlot.get(slot);
                if (reading) {
                  return (
                    <button
                      key={slot}
                      type="button"
                      className="slot-card filled"
                      onClick={() => {
                        setEditingReading(reading);
                        setFeedbackNotice('');
                      }}
                    >
                      <div className="slot-card-top">
                        <span className="slot-card-name">{slot}</span>
                        <CheckCircle2 size={16} aria-hidden="true" />
                      </div>
                      <div className="slot-card-value">
                        {reading.value} <span>mg/dl</span>
                      </div>
                      <span className="slot-card-action">Click to edit</span>
                    </button>
                  );
                }

                return (
                  <button
                    key={slot}
                    type="button"
                    className="slot-card empty"
                    onClick={() => handleQuickSelectSlot(slot)}
                  >
                    <div className="slot-card-top">
                      <span className="slot-card-name">{slot}</span>
                      <Circle size={16} aria-hidden="true" />
                    </div>
                    <div className="slot-card-missing">Not logged yet</div>
                    <span className="slot-card-action">+ Select to add</span>
                  </button>
                );
              })}
            </section>

            {feedbackNotice && (
              <div className="alert alert-success compact-alert" role="status">
                {feedbackNotice}
              </div>
            )}

            <div className="dashboard-grid">
              <div className="form-column">
                <ReadingForm
                  key={
                    editingReading
                      ? `edit-${editingReading.id}`
                      : `new-${prefillTick}-${prefillSlot}`
                  }
                  onSubmit={handleSaveReading}
                  editingReading={editingReading}
                  initialSlot={prefillSlot}
                  onCancelEdit={() => setEditingReading(null)}
                  today={today}
                />
              </div>

              <div className="list-column">
                <ReadingsList
                  readings={readings}
                  pagination={pagination}
                  loading={loadingReadings}
                  editingId={editingReading?.id ?? null}
                  onPageChange={(page) =>
                    setPagination((prev) => ({ ...prev, page }))
                  }
                  onLimitChange={(limit) =>
                    setPagination((prev) => ({ ...prev, limit, page: 1 }))
                  }
                  onEdit={(reading) => {
                    setEditingReading(reading);
                    setFeedbackNotice('');
                  }}
                  onDelete={handleDeleteReading}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'reports' && <ReportsView refreshKey={reportRefreshKey} />}
      </main>
    </div>
  );
}
