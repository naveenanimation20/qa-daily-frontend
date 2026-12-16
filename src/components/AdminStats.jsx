import { useCallback, useEffect, useMemo, useState } from 'react';
import { RefreshCw, ShieldCheck } from 'lucide-react';
import api from '../services/api';
import PageHeader from './ui/PageHeader';
import EmptyState from './ui/EmptyState';
import Spinner from './ui/Spinner';

const fmt = (n) => (n == null ? '–' : Number(n).toLocaleString('en-IN'));
const pct = (a, b) => (b ? `${Math.round((a / b) * 100)}%` : '–');

// Last `days` calendar days in India time, oldest first, with zero for
// days that have no rows.
function fillDays(rows, days) {
  const byDay = new Map(rows.map((r) => [r.day, r.n]));
  const out = [];
  const todayIst = new Date(Date.now() + 5.5 * 3600e3);
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(todayIst);
    d.setUTCDate(d.getUTCDate() - i);
    const key = d.toISOString().slice(0, 10);
    out.push({ day: key, n: byDay.get(key) || 0 });
  }
  return out;
}

const dayLabel = (key) =>
  new Date(`${key}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' });

function Tile({ label, value, note, big = false }) {
  return (
    <div className={`card p-4 sm:p-5 h-full ${big ? 'flex flex-col justify-center' : ''}`}>
      <p className="dateline">{label}</p>
      <p className={`mt-2 font-semibold tabular-nums text-fg ${big ? 'text-4xl sm:text-5xl headline' : 'text-2xl'}`}>{value}</p>
      {note && <p className="mt-1 text-xs text-muted">{note}</p>}
    </div>
  );
}

// One series per chart, so no legend; each bar has a hover tooltip and the
// numbers are also in the table below.
function DailyBars({ title, data, total }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...data.map((d) => d.n));
  return (
    <section className="card p-4 sm:p-5" aria-label={title}>
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold text-fg">{title}</h3>
        <p className="text-xs text-muted">
          {fmt(total)} in {data.length} days
        </p>
      </div>
      <div className="relative mt-4 h-40 flex">
        <div className="flex flex-col justify-between pr-2 text-[11px] text-subtle tabular-nums text-right w-7">
          <span>{max}</span>
          <span>0</span>
        </div>
        <div className="relative flex-1 border-b border-line" onMouseLeave={() => setHover(null)}>
          <div className="absolute inset-x-0 top-0 border-t border-dashed border-line" aria-hidden="true" />
          <div className="absolute inset-0 flex items-end gap-[2px]">
            {data.map((d, i) => (
              <div
                key={d.day}
                className="relative flex-1 h-full flex items-end"
                onMouseEnter={() => setHover(i)}
                role="img"
                aria-label={`${dayLabel(d.day)}: ${d.n}`}
              >
                <div
                  className={`w-full rounded-t-[4px] transition-colors ${hover === i ? 'bg-brand' : 'bg-brand/75'}`}
                  style={{ height: d.n ? `${Math.max(3, (d.n / max) * 100)}%` : 0 }}
                />
              </div>
            ))}
          </div>
          {hover != null && (
            <div
              className={`absolute -top-2 z-10 -translate-y-full whitespace-nowrap rounded-md bg-fg px-2 py-1 text-xs text-canvas shadow-pop pointer-events-none ${
                hover < 4 ? '' : hover > data.length - 5 ? '-translate-x-full' : '-translate-x-1/2'
              }`}
              style={{
                left: `${((hover < 4 ? hover : hover > data.length - 5 ? hover + 1 : hover + 0.5) / data.length) * 100}%`,
              }}
            >
              {dayLabel(data[hover].day)} · <b className="tabular-nums">{data[hover].n}</b>
            </div>
          )}
        </div>
      </div>
      <div className="ml-9 mt-1.5 flex justify-between text-[11px] text-subtle">
        <span>{dayLabel(data[0].day)}</span>
        <span>{dayLabel(data[Math.floor(data.length / 2)].day)}</span>
        <span>{dayLabel(data[data.length - 1].day)}</span>
      </div>
    </section>
  );
}

export default function AdminStats({ onBack }) {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      setStats(await api.getAdminStats());
      setError(null);
    } catch (e) {
      setError(e);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const prev = document.title;
    document.title = 'Admin stats · QA Daily';
    load();
    return () => {
      document.title = prev;
    };
  }, [load]);

  const daily = useMemo(() => {
    if (!stats) return null;
    const days = stats.daily.days;
    const subscriptions = fillDays(stats.daily.subscriptions, days);
    const signups = fillDays(stats.daily.signups, days);
    return {
      subscriptions,
      signups,
      subTotal: subscriptions.reduce((s, d) => s + d.n, 0),
      signupTotal: signups.reduce((s, d) => s + d.n, 0),
    };
  }, [stats]);

  const header = (
    <PageHeader
      onBack={onBack}
      title="Admin stats"
      subtitle="Morning Brief and sign-ups · visible to admins only"
      icon={<ShieldCheck size={22} className="text-brand" />}
      actions={
        stats ? (
          <button onClick={load} disabled={loading} className="btn-secondary btn-sm" aria-label="Refresh stats">
            <RefreshCw size={14} className={loading ? 'animate-spin' : ''} /> Refresh
          </button>
        ) : null
      }
    />
  );

  if (error && !stats) {
    const denied = error.status === 401 || error.status === 403;
    return (
      <div className="min-h-screen bg-canvas">
        {header}
        <EmptyState
          icon={denied ? 'alert' : 'missing'}
          title={denied ? 'Admins only' : 'Couldn’t load stats'}
          description={denied ? error.message : 'Please try again in a moment.'}
          action={
            !denied && (
              <button onClick={load} className="btn-secondary">
                Retry
              </button>
            )
          }
        />
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="min-h-screen bg-canvas">
        {header}
        <div className="flex justify-center py-24">
          <Spinner size={26} />
        </div>
      </div>
    );
  }

  const { users, digest, runs } = stats;
  return (
    <div className="min-h-screen bg-canvas">
      {header}
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10">
        <section aria-labelledby="brief-heading">
          <h2 id="brief-heading" className="section-title mb-4">
            Morning Brief
          </h2>
          <div className="grid gap-4 grid-cols-2 lg:grid-cols-4">
            <div className="col-span-2 lg:col-span-1 lg:row-span-2">
              <Tile
                big
                label="Subscribed now"
                value={fmt(digest.subscribed)}
                note={`${pct(digest.subscribed, users.total)} of ${fmt(users.total)} accounts`}
              />
            </div>
            <Tile label="New this week" value={fmt(digest.new_7d)} note="Turned the brief on" />
            <Tile label="Unsubscribed this week" value={fmt(digest.unsubscribed_7d)} note={`${fmt(digest.unsubscribed)} off in total`} />
            <Tile label="Emailed in last 24h" value={fmt(digest.sent_24h)} />
            <Tile label="Accounts" value={fmt(users.total)} note={`${fmt(users.verified)} verified`} />
            <Tile label="Sign-ups this week" value={fmt(users.new_7d)} />
            <Tile label="Sign-ups in 30 days" value={fmt(users.new_30d)} />
          </div>
        </section>

        <section aria-labelledby="daily-heading">
          <h2 id="daily-heading" className="section-title mb-4">
            Last {stats.daily.days} days
          </h2>
          <div className="grid gap-4 lg:grid-cols-2">
            <DailyBars title="New Morning Brief subscriptions" data={daily.subscriptions} total={daily.subTotal} />
            <DailyBars title="New accounts" data={daily.signups} total={daily.signupTotal} />
          </div>
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer text-muted hover:text-fg">Show as a table</summary>
            <div className="mt-3 card overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead className="text-left text-xs text-muted">
                  <tr>
                    <th className="px-4 py-2 font-medium">Day</th>
                    <th className="px-4 py-2 font-medium text-right">Subscriptions</th>
                    <th className="px-4 py-2 font-medium text-right">Accounts</th>
                  </tr>
                </thead>
                <tbody>
                  {[...daily.subscriptions].reverse().map((d, i) => (
                    <tr key={d.day} className="border-t border-line">
                      <td className="px-4 py-1.5">{dayLabel(d.day)}</td>
                      <td className="px-4 py-1.5 text-right">{d.n}</td>
                      <td className="px-4 py-1.5 text-right">{daily.signups[daily.signups.length - 1 - i].n}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </details>
        </section>

        <section aria-labelledby="runs-heading">
          <h2 id="runs-heading" className="section-title mb-4">
            Recent sends
          </h2>
          {runs.length ? (
            <div className="card overflow-x-auto">
              <table className="w-full text-sm tabular-nums">
                <thead className="text-left text-xs text-muted">
                  <tr>
                    <th className="px-4 py-2.5 font-medium">When</th>
                    <th className="px-4 py-2.5 font-medium text-right">Due</th>
                    <th className="px-4 py-2.5 font-medium text-right">Sent</th>
                    <th className="px-4 py-2.5 font-medium text-right">No stories</th>
                    <th className="px-4 py-2.5 font-medium text-right">Failed</th>
                  </tr>
                </thead>
                <tbody>
                  {runs.map((r) => (
                    <tr key={r.ran_at} className="border-t border-line">
                      <td className="px-4 py-2">
                        {new Date(r.ran_at).toLocaleString('en-IN', {
                          day: 'numeric',
                          month: 'short',
                          hour: 'numeric',
                          minute: '2-digit',
                          timeZone: 'Asia/Kolkata',
                        })}
                      </td>
                      <td className="px-4 py-2 text-right">{r.subscribers}</td>
                      <td className="px-4 py-2 text-right font-semibold">{r.sent}</td>
                      <td className="px-4 py-2 text-right">{r.empty}</td>
                      <td className={`px-4 py-2 text-right ${r.failed ? 'text-red-600 font-semibold' : ''}`}>{r.failed}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-sm text-muted">
              No sends recorded yet. From the next Morning Brief, each morning’s run shows up here.
            </p>
          )}
        </section>

        <p className="text-xs text-subtle">
          Updated {new Date(stats.generatedAt).toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' })} IST. Days are in India
          time.
        </p>
      </main>
    </div>
  );
}
