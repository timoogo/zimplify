DOCKER_COMPOSE = docker-compose

build:
	$(DOCKER_COMPOSE) build

up:
	$(DOCKER_COMPOSE) up --build

down:
	$(DOCKER_COMPOSE) down

logs:
	$(DOCKER_COMPOSE) logs -f

migrate:
	$(DOCKER_COMPOSE) exec app npx prisma migrate dev --name init

studio:
	$(DOCKER_COMPOSE) exec app npx prisma studio

shell:
	$(DOCKER_COMPOSE) exec app sh

rebuild-app:
	$(DOCKER_COMPOSE) build app

# Pull LLM dans Ollama container (optionnel si tu veux forcer)
pull-llm:
	$(DOCKER_COMPOSE) exec ollama ollama pull llama3

# Reset volume Ollama (si tu veux forcer re-pull du modèle)
reset-ollama-volume:
	$(DOCKER_COMPOSE) down -v
