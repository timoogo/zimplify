FROM ollama/ollama

RUN apt-get update && apt-get install -y curl

COPY init-ollama.sh /init-ollama.sh

ENTRYPOINT ["/bin/sh", "/init-ollama.sh"]
