"use client";

import { Select } from "./ui/select";

interface ToneSelectorProps {
  value: string;
  onChange: (tone: string) => void;
  platform: string;
}

const toneOptions = {
  linkedin: [
    { value: "professional", label: "Professional" },
    { value: "thought-leadership", label: "Thought Leadership" },
    { value: "casual-professional", label: "Casual Professional" },
    { value: "inspirational", label: "Inspirational" },
    { value: "analytical", label: "Analytical" },
    { value: "storytelling", label: "Storytelling" },
  ],
  twitter: [
    { value: "concise", label: "Concise" },
    { value: "witty", label: "Witty" },
    { value: "informative", label: "Informative" },
    { value: "engaging", label: "Engaging" },
    { value: "trendy", label: "Trendy" },
    { value: "conversational", label: "Conversational" },
  ],
  instagram: [
    { value: "authentic", label: "Authentic" },
    { value: "vibrant", label: "Vibrant" },
    { value: "inspirational", label: "Inspirational" },
    { value: "relatable", label: "Relatable" },
    { value: "trendy", label: "Trendy" },
    { value: "casual", label: "Casual" },
  ],
};

export function ToneSelector({ value, onChange, platform }: ToneSelectorProps) {
  const tones = toneOptions[platform as keyof typeof toneOptions] || toneOptions.twitter;

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-slate-700">
        Tone
      </label>
      <Select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full"
      >
        {tones.map((tone) => (
          <option key={tone.value} value={tone.value}>
            {tone.label}
          </option>
        ))}
      </Select>
    </div>
  );
}

