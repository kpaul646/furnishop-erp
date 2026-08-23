import { CheckCircle, Circle, Lock, ArrowRight } from 'lucide-react';

export default function WorkflowStepper({ steps, currentStep }: any) {
  return (
    <div className="flex items-center justify-between mb-8 bg-white rounded-xl p-6 shadow-sm border border-slate-200">
      {steps.map((step: any, index: number) => {
        const isCompleted = step.status === 'completed';
        const isCurrent = step.status === 'current';
        const isLocked = step.status === 'locked';
        
        return (
          <div key={index} className="flex items-center flex-1">
            <div className="flex flex-col items-center">
              <div className={'w-10 h-10 rounded-full flex items-center justify-center ' + (isCompleted ? 'bg-green-500 text-white' : isCurrent ? 'bg-blue-500 text-white' : 'bg-slate-200 text-slate-400')}>
                {isCompleted ? <CheckCircle size={20} /> : isLocked ? <Lock size={16} /> : <Circle size={16} />}
              </div>
              <span className={'text-xs font-semibold mt-2 ' + (isCurrent ? 'text-blue-600' : isCompleted ? 'text-green-600' : 'text-slate-400')}>
                {step.label}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div className={'flex-1 h-0.5 mx-4 ' + (isCompleted ? 'bg-green-500' : 'bg-slate-200')} />
            )}
          </div>
        );
      })}
    </div>
  );
}
