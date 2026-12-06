import { useDroppable } from "@dnd-kit/core";
import JobCard from "./JobCard";

export default function Column({ status, jobs, color, matchScores, onEdit, onDelete }) {
  const { isOver, setNodeRef } = useDroppable({
    id: status,
    data: { status },
  });

  return (
    <section
      ref={setNodeRef}
      className={`board-column column-${color}${isOver ? " column-over" : ""}`}
      aria-label={`${status} column, ${jobs.length} jobs`}
    >
      <header className="column-header">
        <div className="column-title">
          <span className="column-dot" aria-hidden="true" />
          <h2>{status}</h2>
        </div>
        <span className="column-count" aria-label={`${jobs.length} jobs`}>
          {jobs.length}
        </span>
      </header>
      <div className="column-scroll">
        {jobs.length ? (
          jobs.map((job) => (
            <JobCard
              key={job.id}
              job={job}
              matchScore={matchScores?.get(job.id)}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))
        ) : (
          <p className="column-empty">Drop a job here</p>
        )}
      </div>
    </section>
  );
}
