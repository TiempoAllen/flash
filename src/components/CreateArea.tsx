import { X } from "lucide-react";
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
    <div className="flex items-center justify-between gap-2 px-2 w-full group">
      <h1 className="text-3xl text-zinc-400">{index + 1}</h1>
      <div className="flex gap-4 w-full ml-4">
        <textarea
          value={question}
          onChange={(e) => onChange(index, "question", e.target.value)}
          className="w-full bg-[#2e2e2e] border border-zinc-500 rounded-md p-4 resize-none focus:outline-none transition-all duration-200"
          placeholder="Question"
        ></textarea>
        <textarea
          value={answer}
          onChange={(e) => onChange(index, "answer", e.target.value)}
          className="w-full bg-[#2e2e2e] border border-zinc-500 rounded-md p-4 resize-none focus:outline-none transition-all duration-200"
          placeholder="Answer"
        ></textarea>
      </div>
      <div className="flex flex-col gap-2">
        <X
          className="text-zinc-400 opacity-0 group-hover:opacity-100 transition-opacity duration-200 hover:cursor-pointer hover:text-white"
          onClick={onRemove}
        />
      </div>
    </div>
  );
};

export default CreateArea;
