# mtg-tradutor

Tradutor e gerador de cartas de Magic: The Gathering em português. Crie proxies customizadas com tradução automática e exporte em PDF.

## Requisitos

- Docker
- Docker Compose

## Como rodar

```bash
# Clone o repositório
git clone https://github.com/jcustodio125/mtg-tradutor.git
cd mtg-tradutor

# Configure as variáveis de ambiente
cp backend/.env.example backend/.env

# Suba os containers
docker-compose up -d --build
```

Acesse:
- Frontend: http://localhost
- Backend: http://localhost:3000

## Comandos úteis

```bash
# Ver logs
docker-compose logs -f

# Parar containers
docker-compose down

# Rebuild
docker-compose up -d --build
```

## Estrutura

```
mtg-tradutor/
├── backend/          # API Node.js + Express
├── frontend/         # React + Vite
├── Fonts/            # Fontes do MTG
└── docker-compose.yml
```
