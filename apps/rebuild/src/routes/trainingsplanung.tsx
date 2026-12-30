import { createFileRoute } from "@tanstack/react-router";
import { TrainingLab } from "@/features/training/lab/TrainingLab";
export const Route = createFileRoute("/trainingsplanung")({
  component: TrainingLab,
});
