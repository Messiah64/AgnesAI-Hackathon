import { Check, Loader2 } from "lucide-react";
import type { BuildStep } from "../../shared/course";

const steps: BuildStep[] = [
  "Planning",
  "Finding videos",
  "Writing summaries",
  "Generating quiz",
  "Creating cover",
  "Publishing",
];

type BuildProgressProps = {
  activeStep: BuildStep | null;
};

export function BuildProgress({ activeStep }: BuildProgressProps) {
  const activeIndex = activeStep ? steps.indexOf(activeStep) : -1;

  return (
    <div className="build-progress" aria-live="polite">
      {steps.map((step, index) => {
        const done = activeIndex > index;
        const active = activeIndex === index;
        return (
          <div key={step} className={active ? "build-step active" : done ? "build-step done" : "build-step"}>
            <span className="step-dot">
              {done ? <Check size={14} /> : active ? <Loader2 size={14} className="spin" /> : index + 1}
            </span>
            <span>{step}</span>
          </div>
        );
      })}
    </div>
  );
}
