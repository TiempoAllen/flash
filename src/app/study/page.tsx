import Link from "next/link";

const StudyPage = () => {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center gap-4 p-8 text-center">
      <div className="text-5xl">📚</div>
      <h1 className="text-2xl font-bold">Pick a deck to study</h1>
      <p className="max-w-sm text-zinc-400">
        Choose a deck from your dashboard to start a confidence-based study
        session.
      </p>
      <Link
        href="/dashboard"
        className="mt-2 rounded-3xl bg-white px-6 py-2 font-medium text-black transition-colors hover:bg-gray-200"
      >
        Go to Dashboard
      </Link>
    </div>
  );
};

export default StudyPage;
