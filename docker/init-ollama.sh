#!/bin/sh

# Lancer Ollama en arrière-plan
ollama serve &

# Stocker le PID pour pouvoir le killer après
OLLAMA_PID=$!

# Fonction pour tester si le daemon répond
wait_for_ollama() {
  echo "⏳ En attente que Ollama soit prêt..."
  until curl -s http://localhost:11434 > /dev/null; do
    sleep 1
  done
  echo "✅ Ollama daemon prêt."
}

# Appel de la fonction
wait_for_ollama

# Pull le modèle voulu
echo "⬇️ Pull du modèle llama3..."
ollama pull llama3

# Tuer le daemon temporaire
kill $OLLAMA_PID

# Redémarrer proprement en premier plan
echo "🚀 Redémarrage final d'Ollama..."
ollama serve
