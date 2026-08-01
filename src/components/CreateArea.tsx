import { Trash2 } from "lucide-react";
import React from "react";

interface CreateAreaProps {
  index: number;
  question: string;
  answer: string;
  onChange: (
    index: number,
    field: "question" | "answer",
    value: string
  ) => void;
  onRemove: () => void;
}

const CreateArea: React.FC<CreateAreaProps> = ({
  index,
  question,
  answer,
  onChange,
  onRemove,
}) => {
  return (
    <div className="group rounded-xl border border-zinc-800 bg-[#2e2e2e] p-4 transition-colors hover:border-zinc-600">
      <div className="mb-3 flex items-center justify-between">
        <span className="flex h-7 min-w-7 items-center justify-center rounded-md bg-black/30 px-2 text-sm font-semibold text-zinc-300">
          {index + 1}
        </span>
        <button
          type="button"
          onClick={onRemove}
          aria-label="Remove card"
          title="Remove card"
          className="rounded-md p-1 text-zinc-500 transition-colors hover:bg-white/5 hover:text-white"
        >
          <Trash2 size={18} />
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Question
          </span>
          <textarea
            value={question}
            onChange={(e) => onChange(index, "question", e.target.value)}
            className="min-h-[80px] w-full resize-none rounded-lg border border-zinc-700 bg-[#242424] p-3 text-sm text-white transition-all duration-200 hover:border-zinc-500 focus:border-white focus:outline-none"
            placeholder="Type the question..."
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-[11px] font-medium uppercase tracking-wider text-zinc-500">
            Answer
          </span>
          <textarea
            value={answer}
            onChange={(e) => onChange(index, "answer", e.target.value)}
            className="min-h-[80px] w-full resize-none rounded-lg border border-zinc-700 bg-[#242424] p-3 text-sm text-white transition-all duration-200 hover:border-zinc-500 focus:border-white focus:outline-none"
            placeholder="Type the answer..."
          />
        </div>
      </div>
    </div>
  );
};

export default CreateArea;
