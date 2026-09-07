"use client";

import MonacoEditorWrapper from "@/components/MonacoEditorWrapper";

export default function TypeEditor({
  typeCode,
  setTypeCode,
  onSubmit,
  loading,
  disabled,
}: {
  typeCode: string;
  setTypeCode: (value: string) => void;
  onSubmit: (e: React.FormEvent) => void;
  loading: boolean;
  disabled: boolean;
}) {
  return (
    <form onSubmit={onSubmit} className="w-full max-w-2xl space-y-4">
      <MonacoEditorWrapper value={typeCode} onChange={setTypeCode} />

      <button
        type="submit"
        className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 transition disabled:opacity-50"
        disabled={loading || disabled}
      >
        {loading ? "Génération en cours..." : "Générer aperçu"}
      </button>
    </form>
  );
}
