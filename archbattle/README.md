# ⚔ ArchBattle — AI Architecture Battle Arena

> Two AI architects. One use case. Three brutal rounds. You are the BOSS.

ArchBattle is a real-time AI-powered platform where two AI personas — **NOVA** and **REX** —
debate the best technology stack for any system you throw at them. A third AI — **AXIOM** —
judges the debate and declares a winner. You, as the **BOSS**, can interrupt at any time
and cross-question either architect.

---

## 🎯 What Is This?

Most architecture decisions happen in boring meetings with no real debate.
ArchBattle turns system design into a live, entertaining, educational experience.

- Enter any use case — "Build WhatsApp", "Design Uber", "Build Netflix"
- Watch NOVA and REX propose completely different architectures
- See live Mermaid.js architecture diagrams generated in real time
- Interrupt the battle as BOSS and ask anything
- Watch AXIOM score both architects on Scalability, Cost, Simplicity, Correctness
- Share the battle link — anyone can spectate live

---

## 🤖 AI Personas

| Persona | Role | Personality |
|---|---|---|
| **NOVA** | Cloud Native Architect | Aggressive, data-driven, loves Kubernetes and Kafka |
| **REX** | Pragmatic Architect | Blunt, sarcastic, loves PostgreSQL and boring tech |
| **AXIOM** | The Judge | Cold, precise, scores on pure technical merit |
| **BOSS** | You | Can interrupt any round and cross-question either architect |

---

## ✨ Features

- **AI Architecture Debate** — NOVA vs REX argue over tech stacks for 3 rounds
- **Live Mermaid Diagrams** — Architecture diagrams generated and updated each round
- **BOSS Mode** — Cross-question either architect mid-battle
- **AXIOM Verdict** — Scored on Scalability, Cost, Simplicity, Correctness
- **Live Spectator Mode** — Share a link and watch the battle live with others
- **Rage Meter** — AI architects get progressively more aggressive each round
- **Community Voting** — Vote for who you think won after the verdict
- **Battle History** — All past battles publicly browsable and Google-indexed
- **SEO-Friendly URLs** — Every battle gets a unique shareable public link

---

## 🛠 Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| Spring Boot 3.5.x | REST API and WebSocket server |
| JDK 21 | Java runtime |
| PostgreSQL 16 | Primary database |
| Spring Data JPA | Database ORM |
| Spring WebSocket + STOMP | Live spectator broadcasting |
| Groq API (llama-3.3-70b) | AI debate generation |
| Maven | Build tool |

### Frontend
| Technology | Purpose |
|---|---|
| HTML + CSS + JavaScript | No framework — pure vanilla |
| Mermaid.js | Architecture diagram rendering |
| SockJS + STOMP.js | WebSocket client |
| Google Fonts (Inter) | Typography |

---

## 🚀 Getting Started

### Prerequisites

- JDK 21
- Maven 3.9.x
- PostgreSQL 16
- Groq API key (free at console.groq.com)

### Setup

**1. Clone the repository**
```bash
git clone https://github.com/Kunal_Rao/archbattle.git
cd archbattle
```

**2. Create PostgreSQL database**
```sql
CREATE DATABASE archbattle;
```

**3. Configure application properties**

Open `src/main/resources/application.properties` and update:
```properties
spring.datasource.password=YOUR_POSTGRES_PASSWORD
groq.api.key=YOUR_GROQ_API_KEY
```

**4. Build and run**
```bash
mvn clean install -DskipTests
mvn spring-boot:run
```

**5. Open in browser**
http://localhost:8080

---

## 🎮 How To Use

1. Enter a system to build on the home page — e.g. "Build WhatsApp for 100M users"
2. Click **Start Battle**
3. Click **Start Round 1** — NOVA and REX will propose their architectures
4. Watch the diagrams appear in real time
5. Ask questions as BOSS using the chat box at the bottom
6. Click **Start Round 2** and **Start Round 3** for more debate
7. Click **Request AXIOM Verdict** after Round 3
8. Vote for your favourite architect on the verdict page
9. Share the battle link with friends

---

## 📁 Project Structure

archbattle/

├── src/main/java/com/archbattle/

│   ├── config/          # WebSocket, CORS, Groq HTTP client

│   ├── controller/      # REST endpoints

│   ├── service/         # Business logic + AI personas

│   ├── model/           # JPA entities

│   ├── repository/      # Database queries

│   ├── dto/             # Request and response objects

│   ├── websocket/       # Live spectator broadcasting

│   ├── enums/           # Shared constants

│   └── exception/       # Global error handling

└── src/main/resources/

├── static/          # HTML, CSS, JavaScript

└── db/schema.sql    # Database schema

---

## 🌐 Deployment

This project is deployed on **Railway.app**.

Live URL: [https://archbattle.up.railway.app](https://archbattle.up.railway.app)

---

## 📊 Database Schema

| Table | Purpose |
|---|---|
| `battles` | Battle sessions with slug, status, winner |
| `battle_messages` | Every message from NOVA, REX, AXIOM, BOSS |
| `architecture_diagrams` | Mermaid diagrams per round per architect |
| `boss_questions` | BOSS questions and AI answers |
| `votes` | Community votes per battle |
| `spectator_sessions` | Active spectator tracking |
| `round_timers` | Round timing metadata |

---

## 🔑 Environment Variables

| Variable | Description |
|---|---|
| `spring.datasource.url` | PostgreSQL connection URL |
| `spring.datasource.username` | PostgreSQL username |
| `spring.datasource.password` | PostgreSQL password |
| `groq.api.key` | Groq API key |

---

## 📝 License

MIT License — feel free to use, modify, and deploy.

---

## 👨‍💻 Author

Built with Spring Boot, Groq AI, and a love for architecture debates.

> "The best architecture is the one that wins the argument."