import { useMemo } from "react";
import { STATUSES } from "../constants";
import { formatDate, parseDate, todayISO } from "../utils/dates";
import { getUpcomingInterviews, tomorrowISO } from "../utils/rounds";

const RESPONSE_STATUSES = new Set(["Follow-up", "Interview", "Offer", "Rejected"]);
const INTERVIEW_STATUSES = new Set(["Interview", "Offer"]);

function reachedInterview(job) {
  return (
    INTERVIEW_STATUSES.has(job.status) ||
    (job.history ?? []).some((entry) => INTERVIEW_STATUSES.has(entry.status))
  );
}

function percentage(value, total) {
  return total ? Math.round((value / total) * 100) : 0;
}

function weekStartISO() {
  const date = new Date(`${todayISO()}T00:00:00`);
  const day = date.getDay();
  date.setDate(date.getDate() - (day === 0 ? 6 : day - 1));
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const dayOfMonth = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${dayOfMonth}`;
}

export default function Insights({ jobs }) {
  const today = todayISO();
  const tomorrow = tomorrowISO(today);
  const upcomingInterviews = useMemo(
    () => getUpcomingInterviews(jobs, today),
    [jobs, today],
  );

  const stats = useMemo(() => {
    const submitted = jobs.filter((job) => job.status !== "Wishlist");
    const responded = jobs.filter((job) => RESPONSE_STATUSES.has(job.status));
    const interviews = jobs.filter((job) => INTERVIEW_STATUSES.has(job.status));
    const offers = jobs.filter((job) => job.status === "Offer");
    const statusCounts = Object.fromEntries(
      STATUSES.map((status) => [status, jobs.filter((job) => job.status === status).length]),
    );
    const resumeStats = new Map();
    const sourceStats = new Map();

    for (const job of jobs) {
      const resume = job.resume || "No resume";
      const resumeStat = resumeStats.get(resume) ?? { total: 0, interviews: 0, offers: 0 };
      resumeStat.total += 1;
      if (reachedInterview(job)) resumeStat.interviews += 1;
      if (job.status === "Offer") resumeStat.offers += 1;
      resumeStats.set(resume, resumeStat);

      if (reachedInterview(job)) {
        const source = job.source || "Other";
        sourceStats.set(source, (sourceStats.get(source) ?? 0) + 1);
      }
    }

    const startOfWeek = weekStartISO();
    const thisWeek = jobs.filter((job) => {
      const applied = parseDate(job.applied);
      return applied && applied >= startOfWeek && applied <= todayISO();
    }).length;

    return {
      submitted: submitted.length,
      responseRate: percentage(responded.length, submitted.length),
      interviewRate: percentage(interviews.length, submitted.length),
      offerRate: percentage(offers.length, submitted.length),
      statusCounts,
      resumeStats: [...resumeStats.entries()].sort(([a], [b]) => a.localeCompare(b)),
      sourceStats: [...sourceStats.entries()].sort(([, a], [, b]) => b - a),
      thisWeek,
    };
  }, [jobs]);

  const maxFunnel = Math.max(1, ...Object.values(stats.statusCounts));
  const maxSource = Math.max(1, ...stats.sourceStats.map(([, count]) => count));
  const goalProgress = Math.min(100, Math.round((stats.thisWeek / 10) * 100));

  if (jobs.length === 0) {
    return (
      <div className="empty-state insights-empty">
        <span className="empty-illustration" aria-hidden="true">◌</span>
        <h2>Your insights will appear here</h2>
        <p>Add applications to see your job-search funnel and progress.</p>
      </div>
    );
  }

  return (
    <div className="insights-view">
      <section className="metric-grid" aria-label="Application rates">
        <article className="metric-card">
          <span className="metric-label">Response rate</span>
          <strong>{stats.responseRate}%</strong>
          <span className="metric-footnote">Of submitted applications</span>
        </article>
        <article className="metric-card">
          <span className="metric-label">Interview rate</span>
          <strong>{stats.interviewRate}%</strong>
          <span className="metric-footnote">Of submitted applications</span>
        </article>
        <article className="metric-card">
          <span className="metric-label">Offer rate</span>
          <strong>{stats.offerRate}%</strong>
          <span className="metric-footnote">Of submitted applications</span>
        </article>
        <article className="metric-card goal-card">
          <div className="goal-heading">
            <span className="metric-label">Applications this week</span>
            <strong>{stats.thisWeek}<span> / 10</span></strong>
          </div>
          <div
            className="goal-track"
            role="progressbar"
            aria-label="Weekly application goal"
            aria-valuemin="0"
            aria-valuemax="10"
            aria-valuenow={Math.min(stats.thisWeek, 10)}
          >
            <span style={{ width: `${goalProgress}%` }} />
          </div>
          <span className="metric-footnote">Weekly goal</span>
        </article>
      </section>

      <div className="insight-grid">
        <section className="insight-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">PIPELINE</p>
              <h2>Application funnel</h2>
            </div>
            <span className="panel-total">{stats.submitted} submitted</span>
          </div>
          <div className="funnel-list">
            {STATUSES.map((status) => (
              <div className="funnel-row" key={status}>
                <span className="funnel-label">{status}</span>
                <div className="funnel-track">
                  <span
                    className={`funnel-bar funnel-${status.toLowerCase().replace(/[^a-z]+/g, "-")}`}
                    style={{ width: `${(stats.statusCounts[status] / maxFunnel) * 100}%` }}
                  />
                </div>
                <strong>{stats.statusCounts[status]}</strong>
              </div>
            ))}
          </div>
        </section>

        <section className="insight-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">CHANNELS</p>
              <h2>Interviews by source</h2>
            </div>
          </div>
          {stats.sourceStats.length ? (
            <div className="source-list">
              {stats.sourceStats.map(([source, count]) => (
                <div className="source-row" key={source}>
                  <span>{source}</span>
                  <div className="source-track">
                    <span style={{ width: `${(count / maxSource) * 100}%` }} />
                  </div>
                  <strong>{count}</strong>
                </div>
              ))}
            </div>
          ) : (
            <p className="panel-empty">Interview-stage applications will show here.</p>
          )}
        </section>

        <section className="insight-panel upcoming-panel" aria-label="Upcoming interviews">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">ON THE CALENDAR</p>
              <h2>Upcoming interviews</h2>
            </div>
            <span className="panel-total">{upcomingInterviews.length} scheduled</span>
          </div>
          {upcomingInterviews.length ? (
            <ol className="upcoming-list">
              {upcomingInterviews.map((interview) => {
                const dayLabel =
                  interview.date === today
                    ? "Today"
                    : interview.date === tomorrow
                      ? "Tomorrow"
                      : formatDate(interview.date);
                const dayClass =
                  interview.date === today
                    ? "upcoming-day-today"
                    : interview.date === tomorrow
                      ? "upcoming-day-tomorrow"
                      : "";
                return (
                  <li
                    className="upcoming-item"
                    key={`${interview.jobId}-${interview.roundId}`}
                  >
                    <div className="upcoming-company">
                      <strong>{interview.company}</strong>
                      <span>{interview.role}</span>
                    </div>
                    <div className="upcoming-details">
                      <span>{interview.type}</span>
                      <span>{interview.time}</span>
                    </div>
                    <span className={`upcoming-day ${dayClass}`}>{dayLabel}</span>
                  </li>
                );
              })}
            </ol>
          ) : (
            <p className="panel-empty">Scheduled interview rounds will appear here.</p>
          )}
        </section>

        <section className="insight-panel resume-panel">
          <div className="panel-heading">
            <div>
              <p className="eyebrow">APPLICATION MATERIALS</p>
              <h2>Resume performance</h2>
            </div>
          </div>
          <div className="table-wrap">
            <table className="insight-table">
              <thead>
                <tr><th>Resume</th><th>Applications</th><th>Interviews</th><th>Offers</th></tr>
              </thead>
              <tbody>
                {stats.resumeStats.map(([resume, result]) => (
                  <tr key={resume}>
                    <td>{resume}</td>
                    <td>{result.total}</td>
                    <td>{result.interviews}</td>
                    <td>{result.offers}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
