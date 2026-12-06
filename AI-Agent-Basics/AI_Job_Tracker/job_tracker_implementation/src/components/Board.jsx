import {
  DndContext,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from "@dnd-kit/core";
import { STATUSES, STATUS_COLORS } from "../constants";
import Column from "./Column";

export default function Board({ jobs, matchScores, onMove, onEdit, onDelete }) {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor),
  );

  function handleDragEnd(event) {
    const targetStatus = event.over?.data.current?.status;
    const jobId = event.active.id;
    const currentStatus = event.active.data.current?.status;
    if (targetStatus && targetStatus !== currentStatus) {
      onMove(jobId, targetStatus);
    }
  }

  return (
    <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
      <div className="board-scroll" aria-label="Job application board">
        <div className="board-grid">
          {STATUSES.map((status) => (
            <Column
              key={status}
              status={status}
              color={STATUS_COLORS[status]}
              jobs={jobs.filter((job) => job.status === status)}
              matchScores={matchScores}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
        </div>
      </div>
    </DndContext>
  );
}
