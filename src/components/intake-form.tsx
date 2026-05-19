import type { IntakeResponses } from "@/lib/triage/schema";
import { Button, Textarea, Input } from "@/components/ui";

const SYMPTOM_OPTIONS = [
  "Fever",
  "Cough",
  "Nausea",
  "Fatigue",
  "Pain",
  "Rash",
];

const RED_FLAG_FIELDS = [
  { name: "chestPain", label: "Chest pain or pressure" },
  { name: "difficultyBreathing", label: "Difficulty breathing" },
  { name: "severeHeadache", label: "Sudden severe headache" },
  { name: "confusion", label: "Confusion or altered mental status" },
  { name: "uncontrolledBleeding", label: "Uncontrolled bleeding" },
  { name: "suicidalIdeation", label: "Thoughts of self-harm" },
] as const;

export function IntakeForm({
  defaultValues,
  submitLabel,
}: {
  defaultValues?: Partial<IntakeResponses>;
  submitLabel: string;
}) {
  const rf = defaultValues?.redFlags;

  return (
    <div className="space-y-6">
      <Textarea
        label="What is your main concern today?"
        name="chiefComplaint"
        required
        rows={3}
        defaultValue={defaultValues?.chiefComplaint}
      />

      <label className="block space-y-1 text-sm">
        <span className="font-medium text-slate-700">How long have you had symptoms?</span>
        <select
          name="duration"
          defaultValue={defaultValues?.duration ?? "less_than_24h"}
          className="w-full rounded-lg border border-slate-300 px-3 py-2"
        >
          <option value="less_than_24h">Less than 24 hours</option>
          <option value="1_3_days">1–3 days</option>
          <option value="4_7_days">4–7 days</option>
          <option value="more_than_week">More than a week</option>
        </select>
      </label>

      <fieldset className="space-y-2">
        <legend className="text-sm font-medium text-slate-700">
          Additional symptoms (select all that apply)
        </legend>
        <div className="grid gap-2 sm:grid-cols-2">
          {SYMPTOM_OPTIONS.map((symptom) => (
            <label key={symptom} className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                name="symptoms"
                value={symptom}
                defaultChecked={defaultValues?.symptoms?.includes(symptom)}
                className="rounded border-slate-300"
              />
              {symptom}
            </label>
          ))}
        </div>
      </fieldset>

      <fieldset className="space-y-2 rounded-lg border border-red-200 bg-red-50 p-4">
        <legend className="text-sm font-semibold text-red-900">
          Urgent warning signs — check any that apply
        </legend>
        {RED_FLAG_FIELDS.map(({ name, label }) => (
          <label key={name} className="flex items-center gap-2 text-sm text-red-950">
            <input
              type="checkbox"
              name={name}
              defaultChecked={rf?.[name]}
              className="rounded border-red-300"
            />
            {label}
          </label>
        ))}
      </fieldset>

      <div className="grid gap-4 sm:grid-cols-3">
        <Input
          label="Temperature (optional)"
          name="temperature"
          placeholder="e.g. 38.2°C"
          defaultValue={defaultValues?.vitals?.temperature}
        />
        <Input
          label="Heart rate (optional)"
          name="heartRate"
          placeholder="e.g. 88 bpm"
          defaultValue={defaultValues?.vitals?.heartRate}
        />
        <Input
          label="Blood pressure (optional)"
          name="bloodPressure"
          placeholder="e.g. 120/80"
          defaultValue={defaultValues?.vitals?.bloodPressure}
        />
      </div>

      <Textarea
        label="Anything else we should know?"
        name="additionalNotes"
        rows={2}
        defaultValue={defaultValues?.additionalNotes}
      />

      <Button type="submit" className="w-full sm:w-auto">
        {submitLabel}
      </Button>
    </div>
  );
}
