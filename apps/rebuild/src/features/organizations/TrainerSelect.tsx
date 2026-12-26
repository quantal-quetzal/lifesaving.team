import { trainerName, type Trainer, type TrainerId } from "./trainers";
import { PickOne } from "../training/ResourceFields";
export function TrainerSelect({
  people,
  value,
  change,
  label = "Trainingsleitung",
}: {
  people: Trainer[];
  value?: TrainerId;
  change: (id?: TrainerId) => void;
  label?: string;
}) {
  const options = people.filter((p) => !p.archived || p._id === value);
  if (!options.length) return null;
  return (
    <PickOne
      label={label}
      value={value ?? "none"}
      options={{
        none: "Offen",
        ...Object.fromEntries(options.map((p) => [p._id, trainerName(p)])),
      }}
      change={(id) => change(id === "none" ? undefined : (id as TrainerId))}
    />
  );
}
