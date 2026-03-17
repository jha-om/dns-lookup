'use client'

export type AnimationPhase =
  | 'idle'
  | 'url-parsing'
  | 'dns-checking' | 'dns-cache-hit' | 'dns-cache-miss' | 'dns-resolving' | 'dns-resolved'
  | 'tcp-syn' | 'tcp-syn-ack' | 'tcp-ack'
  | 'http-request'
  | 'http-processing' | 'http-response'
  | 'rendering'
  | 'complete'

export type StepId = 'url-parse' | 'dns' | 'tcp' | 'http' | 'response' | 'render'

export interface StepDef {
  id: StepId
  label: string
  color: string
  description: string
}

export const STEPS: StepDef[] = [
  { id: 'url-parse', label: 'URL Parse', color: 'var(--color-url-parse)', description: 'Breaking down the URL' },
  { id: 'dns', label: 'DNS Lookup', color: 'var(--color-dns)', description: 'Finding the IP address' },
  { id: 'tcp', label: 'TCP Connect', color: 'var(--color-tcp)', description: 'Establishing connection' },
  { id: 'http', label: 'HTTP Request', color: 'var(--color-http)', description: 'Sending the request' },
  { id: 'response', label: 'Response', color: 'var(--color-response)', description: 'Receiving data' },
  { id: 'render', label: 'Render', color: 'var(--color-render)', description: 'Building the page' },
]

const PHASE_TO_STEP: Record<AnimationPhase, StepId | null> = {
  'idle': null,
  'url-parsing': 'url-parse',
  'dns-checking': 'dns',
  'dns-cache-hit': 'dns',
  'dns-cache-miss': 'dns',
  'dns-resolving': 'dns',
  'dns-resolved': 'dns',
  'tcp-syn': 'tcp',
  'tcp-syn-ack': 'tcp',
  'tcp-ack': 'tcp',
  'http-request': 'http',
  'http-processing': 'response',
  'http-response': 'response',
  'rendering': 'render',
  'complete': null,
}

export function getStepStatus(stepId: StepId, phase: AnimationPhase): 'pending' | 'active' | 'complete' {
  const stepOrder: StepId[] = ['url-parse', 'dns', 'tcp', 'http', 'response', 'render']
  const currentStep = PHASE_TO_STEP[phase]
  if (!currentStep) return phase === 'complete' ? 'complete' : 'pending'
  const currentIdx = stepOrder.indexOf(currentStep)
  const thisIdx = stepOrder.indexOf(stepId)
  if (thisIdx < currentIdx) return 'complete'
  if (thisIdx === currentIdx) return 'active'
  return 'pending'
}

export function getCompletedCount(phase: AnimationPhase): number {
  const stepOrder: StepId[] = ['url-parse', 'dns', 'tcp', 'http', 'response', 'render']
  const currentStep = PHASE_TO_STEP[phase]
  if (phase === 'complete') return 6
  if (!currentStep) return 0
  return stepOrder.indexOf(currentStep)
}

interface PipelineProps {
  phase: AnimationPhase
}

export default function Pipeline({ phase }: PipelineProps) {
  const completedCount = getCompletedCount(phase)
  const isRunning = phase !== 'idle' && phase !== 'complete'
  const currentStep = PHASE_TO_STEP[phase]

  return (
    <div className="pipeline-wrapper">
      {/* Progress bar */}
      <div className="progress-bar">
        <div
          className={`progress-fill ${isRunning ? 'animating' : ''}`}
          style={{ width: phase === 'complete' ? '100%' : `${(completedCount / 6) * 100}%` }}
        />
        {phase !== 'idle' && (
          <span className="progress-label">
            {phase === 'complete' ? 'Complete' : `Step ${completedCount + 1} of 6`}
          </span>
        )}
      </div>

      {/* Pipeline nodes */}
      <div className="pipeline-nodes">
        {STEPS.map((step, index) => {
          const status = getStepStatus(step.id, phase)

          return (
            <div key={step.id} className="pipeline-step">
              {/* Connector before (except first) */}
              {index > 0 && (
                <div className="connector-wrapper">
                  <div className={`connector ${status === 'complete' || status === 'active' ? 'filled' : ''}`}
                    style={{ '--step-color': STEPS[index - 1].color } as React.CSSProperties}>
                    {/* Traveling dot */}
                    {status === 'active' && (
                      <div className="connector-packet" style={{ '--step-color': step.color } as React.CSSProperties} />
                    )}
                  </div>
                </div>
              )}

              {/* Node */}
              <div className="step-node-container">
                <div
                  className={`step-node ${status}`}
                  style={{ '--step-color': step.color } as React.CSSProperties}
                >
                  {status === 'complete' ? (
                    <svg className="step-check" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <span className="step-number">{index + 1}</span>
                  )}
                </div>
                <span className={`step-label ${status}`}>{step.label}</span>
                {status === 'active' && (
                  <span className="step-desc" style={{ color: step.color }}>{step.description}</span>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
