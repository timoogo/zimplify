"use client";

export default function ElapsedTime({
  elapsedTime,
  loading,
}: {
  elapsedTime: number;
  loading: boolean;
}) {
  if (!loading) return null;

  return (
    <p className="text-sm text-gray-500">
      Temps écoulé : {elapsedTime} seconde{elapsedTime > 1 ? "s" : ""}
    </p>
  );
}
