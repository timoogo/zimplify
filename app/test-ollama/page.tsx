"use client";

import { Header } from "@/components/Header";
import Link from "next/link";
import { useState } from "react";

export default function HomePage() {
  const [answer, setAnswer] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleClick = async () => {
    setLoading(true);
    setAnswer(null);

    const res = await fetch("/api/test-ollama");
    const data = await res.json();

    setAnswer(data.response);
    setLoading(false);
  };

  const handlePostRequest = async () => {
    try {
      const res = await fetch("/api/type-entry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          title: "test",
          codeBlock: "test",
          options: { foo: "bar" },
          explanation: "test",
        }),
      });
  
      if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Erreur serveur: ${res.status} - ${errorText}`);
      }
  
      const data = await res.json();
      console.log("Réponse DB:", data);
    } catch (err) {
      console.error(err);
    }
  };
  
  

  return (
    <div>
        <Header />
    <div className="flex flex-col items-center justify-center min-h-screen p-10">
        <button onClick={handlePostRequest}>Post Request</button>
      <button
        onClick={handleClick}
        className="px-4 py-2 bg-black text-white rounded hover:bg-gray-800 transition"
        disabled={loading}
      >
        {loading ? "Chargement..." : "Demander à Ollama"}
      </button>

      {answer && (
        <p className="mt-6 text-center max-w-xl text-lg border p-4 rounded">
          {answer}
        </p>
        )}
      </div>



    </div>
  );
}
