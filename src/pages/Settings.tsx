import { useState } from 'react';
import { useHealthSettings } from '../hooks/useHealthSettings';
import type { TheraTracHealthSettings } from '../types';

type Props = {
  onBack: () => void;
};

type AgeChoice = { value: '18_44' | '45_64' | '65_74' | '75_plus'; label: string };
type SideChoice = { value: 'left' | 'right' | 'bilateral'; label: string };
type YesNoField = Exclude<keyof TheraTracHealthSettings, 'ageBand' | 'affectedSide'>;

const AGE_CHOICES: readonly AgeChoice[] = [
  { value: '18_44', label: '18 to 44' },
  { value: '45_64', label: '45 to 64' },
  { value: '65_74', label: '65 to 74' },
  { value: '75_plus', label: '75 or older' },
];

const SIDE_CHOICES: readonly SideChoice[] = [
  { value: 'left', label: 'Left' },
  { value: 'right', label: 'Right' },
  { value: 'bilateral', label: 'Both' },
];

const YES_NO_QUESTIONS: readonly { field: YesNoField; question: string }[] = [
  { field: 'handStiffnessOrPain', question: 'Do you have hand stiffness or pain?' },
  { field: 'recentHandOrFaceSurgery', question: 'Have you had recent hand or face surgery?' },
  { field: 'seizuresOrLightSensitivity', question: 'Do you have seizures or light sensitivity?' },
  { field: 'tremor', question: 'Do you have a tremor?' },
];

const BUTTON_CLASS =
  'min-h-12 min-w-12 rounded border-2 border-transparent bg-background-elevated px-6 py-3 text-base text-text-primary';

function Settings({ onBack }: Props) {
  const { settings, storageFailed, setAnswer, clearAnswer, deleteAll } = useHealthSettings();
  const [announcement, setAnnouncement] = useState('');
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  return (
    <main className="min-h-screen bg-background-primary text-text-primary">
      <div className="mx-auto max-w-2xl p-8">
        <h1 className="text-3xl font-bold">Health settings</h1>

        <p role="status" aria-live="polite" className="mt-4 text-base">
          {announcement}
        </p>

        {storageFailed && (
          <p role="alert" className="mt-4 text-base text-state-warning">
            We can't save your answers right now — they will last only until you close this page.
          </p>
        )}

        {/* Emergency message — always shown, before the first question (FR-009).
            Off-white text on the dark background keeps AAA contrast; the state-error
            border is a decorative urgency accent, not text. */}
        <p className="mt-4 border-l-4 border-state-error pl-4 text-base text-text-primary">
          New face drooping, arm weakness or trouble speaking is an emergency. Call emergency
          services now.
        </p>

        <section className="mt-8">
          <h2 className="text-xl font-semibold">What is your age band?</h2>
          <div className="mt-4 flex flex-wrap gap-4" role="group" aria-label="Age band">
            {AGE_CHOICES.map((choice) => (
              <button
                key={choice.value}
                type="button"
                aria-pressed={settings.ageBand === choice.value}
                className={BUTTON_CLASS}
                onClick={() => {
                  setAnswer('ageBand', choice.value);
                  setAnnouncement(`Age band ${choice.label} saved`);
                }}
              >
                {choice.label}
              </button>
            ))}
            {settings.ageBand !== undefined && (
              <button
                type="button"
                className={BUTTON_CLASS}
                onClick={() => {
                  clearAnswer('ageBand');
                  setAnnouncement('Age band cleared');
                }}
              >
                Clear
              </button>
            )}
          </div>
        </section>

        <section className="mt-8">
          <h2 className="text-xl font-semibold">Which side is affected?</h2>
          <div className="mt-4 flex flex-wrap gap-4" role="group" aria-label="Affected side">
            {SIDE_CHOICES.map((choice) => (
              <button
                key={choice.value}
                type="button"
                aria-pressed={settings.affectedSide === choice.value}
                className={BUTTON_CLASS}
                onClick={() => {
                  setAnswer('affectedSide', choice.value);
                  setAnnouncement(`Affected side ${choice.label} saved`);
                }}
              >
                {choice.label}
              </button>
            ))}
            {settings.affectedSide !== undefined && (
              <button
                type="button"
                className={BUTTON_CLASS}
                onClick={() => {
                  clearAnswer('affectedSide');
                  setAnnouncement('Affected side cleared');
                }}
              >
                Clear
              </button>
            )}
          </div>
        </section>

        {YES_NO_QUESTIONS.map(({ field, question }) => (
          <section key={field} className="mt-8">
            <h2 className="text-xl font-semibold">{question}</h2>
            <div className="mt-4 flex gap-4" role="group" aria-label={question}>
              <button
                type="button"
                aria-pressed={settings[field] === true}
                className={BUTTON_CLASS}
                onClick={() => {
                  setAnswer(field, true);
                  setAnnouncement(`${question} Yes saved`);
                }}
              >
                Yes
              </button>
              <button
                type="button"
                aria-pressed={settings[field] === false}
                className={BUTTON_CLASS}
                onClick={() => {
                  setAnswer(field, false);
                  setAnnouncement(`${question} No saved`);
                }}
              >
                No
              </button>
              {settings[field] !== undefined && (
                <button
                  type="button"
                  className={BUTTON_CLASS}
                  onClick={() => {
                    clearAnswer(field);
                    setAnnouncement(`${question} cleared`);
                  }}
                >
                  Clear
                </button>
              )}
            </div>
          </section>
        ))}

        {/* Warnings — announced via ARIA live region (FR-010, FR-011, FR-013).
            Amber text on the dark background meets AAA contrast (~8.9:1). */}
        <div aria-live="polite">
          {settings.handStiffnessOrPain === true && (
            <p className="mt-4 text-base text-state-warning">
              Do not force movement — stiffness or pain means stop and rest.
            </p>
          )}
          {settings.recentHandOrFaceSurgery === true && (
            <p className="mt-4 text-base text-state-warning">
              Please get clinician clearance before starting exercises.
            </p>
          )}
        </div>

        {/* Delete all — in-page two-step confirmation (FR-007), announced (FR-013) */}
        <section className="mt-8">
          {confirmingDelete ? (
            <>
              <p className="text-base">Delete all answers?</p>
              <div className="mt-4 flex gap-4">
                <button
                  type="button"
                  className={BUTTON_CLASS}
                  onClick={() => {
                    deleteAll();
                    setAnnouncement('All answers deleted');
                    setConfirmingDelete(false);
                  }}
                >
                  Yes, delete all
                </button>
                <button
                  type="button"
                  className={BUTTON_CLASS}
                  onClick={() => setConfirmingDelete(false)}
                >
                  Cancel
                </button>
              </div>
            </>
          ) : (
            <button
              type="button"
              className={BUTTON_CLASS}
              onClick={() => setConfirmingDelete(true)}
            >
              Delete all answers
            </button>
          )}
        </section>

        <button type="button" className={`${BUTTON_CLASS} mt-8`} onClick={onBack}>
          Back to TheraTrac
        </button>
      </div>
    </main>
  );
}

export default Settings;