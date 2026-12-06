import { useDraggable } from "@dnd-kit/core";
import { daysSince, formatDate, isFollowUpDue } from "../utils/dates";
import { getNextScheduledRound } from "../utils/rounds";

export default function JobCard({ job, matchScore, onEdit, onDelete }) {
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, isDragging } =
    useDraggable({
      id: job.id,
      data: { status: job.status },
    });

  const cardStyle = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;
  const elapsed = daysSince(job.applied);
  const followUpDue = isFollowUpDue(job.followUp);
  const nextRound = getNextScheduledRound(job.rounds);
  const ageLabel =
    elapsed === null
      ? "No applied date"
      : elapsed >= 0
        ? `${elapsed}d ago`
        : `in ${Math.abs(elapsed)}d`;

  return (
    <article
      ref={setNodeRef}
      className={`job-card${isDragging ? " is-dragging" : ""}`}
      style={cardStyle}
      aria-label={`${job.company}, ${job.role}`}
    >
      <div className="job-card-heading">
        <div className="job-card-title">
          <h3>{job.company}</h3>
          <p>{job.role}</p>
        </div>
        <button
          ref={setActivatorNodeRef}
          className="drag-handle icon-button"
          aria-label={`Move ${job.company} application`}
          title="Drag to move"
          {...attributes}
          {...listeners}
        >
          <span aria-hidden="true">⠿</span>
        </button>
      </div>

      <div className="job-card-badges">
        {job.resume && <span className="tag-chip">{job.resume}</span>}
        {job.source && <span className="tag-chip tag-muted">{job.source}</span>}
        {job.priority && (
          <span className={`priority-badge priority-${job.priority}`}>
            {job.priority}
          </span>
        )}
        {matchScore !== null && matchScore !== undefined && (
          <span
            className={`match-score-badge ${matchScore < 40 ? "match-score-low" : matchScore <= 70 ? "match-score-medium" : "match-score-high"}`}
            aria-label={`Resume match ${matchScore}%`}
          >
            {matchScore}% match
          </span>
        )}
      </div>

      {followUpDue && (
        <div className="follow-up-badge">
          <span aria-hidden="true">◷</span>
          Follow-up due
        </div>
      )}

      {job.rounds?.length > 0 && (
        <div className="job-card-round-summary">
          <span>
            Round {nextRound ? nextRound.index + 1 : job.rounds.length}/{job.rounds.length}
          </span>
          {nextRound && <span>Next: {formatDate(nextRound.round.date)}</span>}
        </div>
      )}

      <div className="job-card-meta">
        <span>
          {ageLabel}
        </span>
        <span>{formatDate(job.applied)}</span>
      </div>

      {job.tags?.length > 0 && (
        <div className="job-card-tags" aria-label="Tags">
          {job.tags.map((tag) => (
            <span className="small-tag" key={tag}>
              #{tag}
            </span>
          ))}
        </div>
      )}

      <div className="job-card-actions">
        {job.url && (
          <a
            className="icon-button link-button"
            href={job.url}
            target="_blank"
            rel="noopener"
            aria-label={`Open ${job.company} job posting in a new tab`}
            title="Open job posting"
          >
            <span aria-hidden="true">↗</span>
          </a>
        )}
        <button
          className="text-button"
          onClick={() => onEdit(job)}
          aria-label={`Edit ${job.company} application`}
        >
          Edit
        </button>
        <button
          className="text-button text-danger"
          onClick={() => onDelete(job)}
          aria-label={`Delete ${job.company} application`}
        >
          Delete
        </button>
      </div>
    </article>
  );
}
