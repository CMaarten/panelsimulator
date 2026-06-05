import type { TrainingChecklistItem } from "../simulator/types";

type TrainingChecklistProps = {
  checklist: TrainingChecklistItem[];
};

export const TrainingChecklist = ({ checklist }: TrainingChecklistProps) => {
  const completed = checklist.filter((item) => item.completed).length;
  const total = checklist.length;

  return (
    <section className="sidebar-section">
      <div className="sidebar-heading">
        <h2>Training checklist</h2>
        <span>
          {completed} / {total}
        </span>
      </div>

      <p className="training-progress">Training progress: {completed} / {total} completed</p>

      {checklist.length === 0 ? (
        <p className="empty-note">No guided checklist for the current normal condition.</p>
      ) : (
        <ol className="checklist">
          {checklist.map((item) => (
            <li className={item.completed ? "is-complete" : ""} key={item.id}>
              <span aria-hidden="true">{item.completed ? "OK" : ""}</span>
              {item.label}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
};
