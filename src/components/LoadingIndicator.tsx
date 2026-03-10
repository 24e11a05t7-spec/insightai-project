import { motion } from 'motion/react';
import { CheckCircle2, Activity } from 'lucide-react';

const STEPS = [
  { id: 1, label: 'Understanding the question' },
  { id: 2, label: 'Analysing the data' },
  { id: 3, label: 'Retrieving results' },
  { id: 4, label: 'Building visualisation' },
];

interface Props {
  currentStep: number;
}

/**
 * Displays a step-by-step loading progress indicator while a query is running.
 */
export default function LoadingIndicator({ currentStep }: Props) {
  const progressPct = currentStep * 25;

  return (
    <div className="flex flex-col items-center justify-center py-20">
      {/* Spinner with percentage */}
      <div className="relative w-20 h-20 mb-12">
        <div className="absolute inset-0 rounded-full border-4 border-border-dark" />
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
          className="absolute inset-0 rounded-full border-4 border-brand-primary border-t-transparent"
        />
        <div className="absolute inset-0 flex items-center justify-center text-brand-primary font-bold text-xl">
          {progressPct}%
        </div>
      </div>

      {/* Step list */}
      <div className="space-y-4 w-72">
        {STEPS.map((step) => (
          <div
            key={step.id}
            className={`flex items-center gap-3 text-sm transition-all duration-500 ${
              currentStep >= step.id ? 'text-main opacity-100' : 'text-muted opacity-30'
            }`}
          >
            {currentStep > step.id ? (
              <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
            ) : currentStep === step.id ? (
              <Activity size={16} className="text-brand-primary animate-pulse shrink-0" />
            ) : (
              <div className="w-4 h-4 rounded-full border border-border-dark shrink-0" />
            )}
            {step.label}
          </div>
        ))}
      </div>
    </div>
  );
}
