# Node App-Logic Service

NestJS + TypeScript + Prisma service for managing students, teachers, personas, lessons, and assessments. Integrates with AI Gateway for OCR/embeddings/search and OpenAI for persona-driven LLM generation.

## Features

- **Student & Teacher Management**: CRUD operations with PostgreSQL storage
- **Persona-Driven Lessons**: Generate personalized lessons using teacher personas
- **AI Integration**: OCR, embeddings, semantic search via AI Gateway
- **LLM Generation**: OpenAI GPT-4o-mini for adaptive content
- **Progress Tracking**: Lesson history and student progress
- **JWT Authentication**: Secure API endpoints
- **Structured Logging**: Winston-based logging with timestamps

## Architecture

```
node-app-logic (Port 5100)
├── Student/Teacher/Persona Management
├── Lesson Generation (LLM)
└── AI Gateway Client
    ↓
AI Gateway (Port 5000)
    ↓
AI Core (Port 8000)
```

## Tech Stack

- **Framework**: NestJS 10
- **Language**: TypeScript
- **Database**: PostgreSQL (via Prisma ORM)
- **AI**: OpenAI GPT-4o-mini
- **Auth**: JWT (Passport)
- **Logging**: Winston

## Setup

### Prerequisites

- Node.js 18+
- PostgreSQL database
- AI Gateway service running (port 5000)
- OpenAI API key

### Installation

1. **Install dependencies**

```bash
cd node-app-logic
npm install
```

2. **Configure environment**

```bash
cp .env.example .env
```

Edit `.env`:

```env
PORT=5100
NODE_ENV=development

DATABASE_URL=postgresql://user:password@localhost:5432/edu_ai

AI_GATEWAY_URL=http://localhost:5000

OPENAI_API_KEY=your_openai_key_here
LLM_MODEL=gpt-4o-mini

JWT_SECRET=supersecret_change_in_production
JWT_EXPIRATION=7d

LOG_LEVEL=debug
```

3. **Setup database**

```bash
npx prisma generate
npx prisma migrate dev --name init
```

4. **Create logs directory**

```bash
mkdir logs
```

5. **Start the service**

```bash
npm run start:dev
```

The service will be available at: http://localhost:5100

## Database Schema

### Students
- Profile: name, email, grade, school
- Learning preferences: learningLevel, preferredTone
- Authentication: hashed password

### Teachers
- Profile: name, email, subject
- Teaching style: style, tone, language
- Authentication: hashed password

### LessonLog
- Links student + teacher
- Stores: topic, content, prompt, duration
- Tracks LLM model used

### Persona
- Custom teaching personas
- Traits and examples in JSON

### Assessment
- Student work evaluation
- Scores and feedback

## API Endpoints

### Student Management

**Create Student**
```bash
curl -X POST http://localhost:5100/api/student \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Thabo Mkhize",
    "email": "thabo@school.co.za",
    "grade": "Grade10",
    "school": "GreenfieldHigh",
    "learningLevel": "visual",
    "preferredTone": "encouraging"
  }'
```

**Get All Students**
```bash
curl http://localhost:5100/api/student
```

**Get Student by ID**
```bash
curl http://localhost:5100/api/student/{studentId}
```

**Update Student**
```bash
curl -X PUT http://localhost:5100/api/student/{studentId} \
  -H "Content-Type: application/json" \
  -d '{
    "learningLevel": "kinesthetic"
  }'
```

**Get Student Progress**
```bash
curl http://localhost:5100/api/student/{studentId}/progress
```

### Teacher Management

**Create Teacher**
```bash
curl -X POST http://localhost:5100/api/teacher \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Mr. Dlamini",
    "email": "dlamini@school.co.za",
    "subject": "Mathematics",
    "style": "Socratic",
    "tone": "encouraging",
    "language": "English"
  }'
```

**Get All Teachers**
```bash
curl http://localhost:5100/api/teacher
```

### Lesson Generation

**Generate Personalized Lesson**
```bash
curl -X POST http://localhost:5100/api/lesson/generate \
  -H "Content-Type: application/json" \
  -d '{
    "studentId": "student-uuid",
    "teacherId": "teacher-uuid",
    "topic": "Pythagorean Theorem",
    "goal": "Understand the theorem and apply it to real-world problems"
  }'
```

Response:
```json
{
  "success": true,
  "lessonLog": {
    "id": "lesson-uuid",
    "studentId": "student-uuid",
    "teacherId": "teacher-uuid",
    "topic": "Pythagorean Theorem",
    "content": "Hello Thabo! Let's explore the Pythagorean Theorem...",
    "duration": 2345,
    "createdAt": "2025-10-17T10:30:00.000Z"
  },
  "content": "Hello Thabo! Let's explore...",
  "duration": "2345ms"
}
```

**Get Lesson History**
```bash
# All lessons
curl http://localhost:5100/api/lesson/history

# By student
curl "http://localhost:5100/api/lesson/history?studentId=student-uuid"

# By teacher
curl "http://localhost:5100/api/lesson/history?teacherId=teacher-uuid"
```

### Persona Management

**Create Persona**
```bash
curl -X POST http://localhost:5100/api/persona \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Enthusiastic Science Teacher",
    "type": "teacher",
    "description": "An energetic educator who loves making science fun",
    "traits": {
      "style": "hands-on",
      "tone": "enthusiastic",
      "specialties": ["experiments", "real-world applications"]
    }
  }'
```

**Test Persona**
```bash
curl -X POST http://localhost:5100/api/persona/{personaId}/test \
  -H "Content-Type: application/json" \
  -d '{
    "testPrompt": "Explain photosynthesis to a Grade 8 student"
  }'
```

## Lesson Generation Flow

1. **Request received** with studentId, teacherId, topic
2. **Fetch profiles** from database
3. **Build persona-driven prompt** using PromptBuilder:
   - Teacher's style, tone, subject
   - Student's grade, learning level, preferences
   - Topic and goal
4. **Call OpenAI LLM** with personalized prompt
5. **Save LessonLog** with content and metadata
6. **Return response** with generated content

## Prompt Building

The `PromptBuilder` service creates personalized prompts:

```typescript
// Example prompt generated:
"You are Mr. Dlamini, a Socratic Mathematics teacher with an encouraging tone.

You're tutoring Thabo Mkhize, a Grade10 student from GreenfieldHigh who learns
best through visual methods and prefers encouraging communication.

Your goal: Understand the theorem and apply it to real-world problems

Topic: Pythagorean Theorem

Please provide a clear, engaging explanation suitable for this learner.
Include examples and encourage understanding."
```

## AI Gateway Integration

The service integrates with AI Gateway for:

- **OCR**: Extract text from images/PDFs
- **Embeddings**: Store lesson content as vectors
- **Search**: Find relevant lessons by semantic search

Example: Embed a lesson after generation

```typescript
// Automatically triggered after lesson generation
await aiGatewayClient.callEmbed({
  school: student.school,
  grade: student.grade,
  teacher: teacher.name,
  text: lessonContent,
  metadata: {
    topic: 'Pythagorean Theorem',
    studentId: student.id
  }
});
```

## Development

### File Structure

```
node-app-logic/
├── src/
│   ├── main.ts                      # Entry point
│   ├── app.module.ts                # Root module
│   ├── config/
│   │   └── env.config.ts           # Environment validation
│   ├── services/
│   │   ├── logger.ts               # Winston logger
│   │   ├── jwt.service.ts          # JWT auth
│   │   ├── aiGatewayClient.ts      # AI Gateway client
│   │   ├── llmService.ts           # OpenAI integration
│   │   └── promptBuilder.ts        # Prompt generation
│   ├── middleware/
│   │   └── auth.guard.ts           # JWT guard
│   └── modules/
│       ├── student/                # Student CRUD
│       ├── teacher/                # Teacher CRUD
│       ├── lesson/                 # Lesson generation
│       └── persona/                # Persona management
├── prisma/
│   └── schema.prisma               # Database schema
└── logs/                           # Application logs
```

### Adding New Module

1. Generate module: `nest generate module feature`
2. Create service, controller, DTOs
3. Add to `app.module.ts`
4. Define Prisma model if needed

### Database Commands

```bash
# Generate Prisma client
npx prisma generate

# Create migration
npx prisma migrate dev --name migration_name

# View database
npx prisma studio

# Reset database
npx prisma migrate reset
```

## Testing

### Create Test Data

```bash
# Create a student
STUDENT_ID=$(curl -X POST http://localhost:5100/api/student \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Student","email":"test@test.com","grade":"Grade10","school":"TestSchool","learningLevel":"visual"}' \
  | jq -r '.id')

# Create a teacher
TEACHER_ID=$(curl -X POST http://localhost:5100/api/teacher \
  -H "Content-Type: application/json" \
  -d '{"name":"Test Teacher","subject":"Math","style":"Socratic","tone":"friendly"}' \
  | jq -r '.id')

# Generate a lesson
curl -X POST http://localhost:5100/api/lesson/generate \
  -H "Content-Type: application/json" \
  -d "{\"studentId\":\"$STUDENT_ID\",\"teacherId\":\"$TEACHER_ID\",\"topic\":\"Algebra Basics\"}"
```

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `PORT` | Server port | 5100 |
| `NODE_ENV` | Environment | development |
| `DATABASE_URL` | PostgreSQL connection | required |
| `AI_GATEWAY_URL` | AI Gateway base URL | http://localhost:5000 |
| `OPENAI_API_KEY` | OpenAI API key | required |
| `LLM_MODEL` | OpenAI model | gpt-4o-mini |
| `JWT_SECRET` | JWT signing secret | required |
| `JWT_EXPIRATION` | Token expiration | 7d |
| `LOG_LEVEL` | Logging level | debug |

## Logging

Logs are written to:
- Console (colorized in development)
- `logs/combined.log` (all logs)
- `logs/error.log` (errors only)

Log format:
```json
{
  "timestamp": "2025-10-17 10:30:00",
  "level": "info",
  "message": "LLM call completed in 2345ms",
  "service": "app-logic",
  "context": "LlmService"
}
```

## Production Deployment

### Build for Production

```bash
npm run build
npm run start:prod
```

### Environment Setup

```env
NODE_ENV=production
DATABASE_URL=postgresql://prod_user:password@db-host:5432/edu_ai_prod
JWT_SECRET=<strong-random-secret>
LOG_LEVEL=info
```

### Docker Deployment

Create `Dockerfile`:

```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
RUN npx prisma generate
RUN npm run build
EXPOSE 5100
CMD ["npm", "run", "start:prod"]
```

## Troubleshooting

### Database Connection Issues
- Verify `DATABASE_URL` format
- Check PostgreSQL is running: `psql -U user -d edu_ai`
- Run migrations: `npx prisma migrate deploy`

### OpenAI API Errors
- Verify `OPENAI_API_KEY` is valid
- Check API quota/limits
- Review error logs in `logs/error.log`

### AI Gateway Connection Fails
- Ensure AI Gateway is running on port 5000
- Check `AI_GATEWAY_URL` in `.env`
- Test gateway health: `curl http://localhost:5000/api/health`

## Complete Implementation

See `IMPLEMENTATION_GUIDE.md` for complete code for all modules and services.

## License

MIT License

## Version

1.0.0 (2025-10-17)
