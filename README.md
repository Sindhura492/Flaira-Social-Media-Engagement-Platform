# FLAIRA

**Your Full-Service Social Media & Marketing Partner**

FLAIRA is an AI-powered social media content creation and management platform that leverages proprietary AI technology to help you create, manage, and optimize your social media presence across multiple platforms. The platform features intelligent multi-agent orchestration, RAG (Retrieval Augmented Generation) capabilities, voice matching, and comprehensive analytics.

![FLAIRA](https://img.shields.io/badge/FLAIRA-AI%20Social%20Media-blue)
![Python](https://img.shields.io/badge/Python-3.8%2B-blue)
![Next.js](https://img.shields.io/badge/Next.js-14.2-black)
![FastAPI](https://img.shields.io/badge/FastAPI-0.115-green)

## 🎯 Overview

FLAIRA is a comprehensive full-stack application that combines the power of AI agents, LangGraph orchestration, and vector databases to deliver intelligent social media content generation and management. It helps users create authentic, platform-optimized content, engage with audiences, manage campaigns, and track performance—all powered by AI.

### Key Capabilities

- **AI Content Creation**: Generate high-quality social media posts using multi-agent AI system
- **Content Refinement**: Enhance existing drafts with AI-powered improvements
- **Campaign Management**: Create and manage multi-post campaigns with consistent brand voice
- **Smart Engagement**: Generate authentic comments and responses
- **Voice Matching**: Find the perfect voices to represent your brand authentically
- **Analytics & Tracking**: Monitor performance with comprehensive analytics
- **RAG-Based Learning**: Automatically learn from your past content to maintain brand voice
- **Automation**: Schedule and automate content creation and posting

## 🚀 Features

### 1. AI Content Creation
- Multi-agent orchestration (Style, Draft, Optimize, Hashtag agents)
- Platform-specific character limits and formatting
- 15+ tone options (professional, casual, witty, inspirational, etc.)
- Real-time agent progress tracking via WebSocket
- Automatic style learning from your past content
- Smart hashtag generation optimized per platform

### 2. Content Refinement
- 7 improvement goals (shorten, expand, simplify, formalize, casual, engaging, viral)
- Platform-specific optimization
- Style-aware refinement using your voice
- Character count optimization
- Engagement-focused enhancements

### 3. Campaign Management
- Multi-post campaign creation
- Topic-based content generation
- Consistent brand voice across posts
- Campaign scheduling and automation
- Performance tracking per campaign
- Voice matching for authentic representation

### 4. Smart Engagement Tools
- Context-aware comment generation
- Multiple response options for incoming comments
- Tone-matched engagement (authentic, supportive, engaging)
- Platform-optimized response strategies
- Style-aware comment generation

### 5. Intelligent Voice Matching
- Voice profile analysis and scoring
- Brand-voice alignment matching
- Campaign-specific voice recommendations
- Audience fit analysis
- Match reasoning and explanations

### 6. Analytics & Insights
- Post performance metrics tracking
- Campaign-level analytics
- Platform-specific insights
- Engagement trend analysis
- ROI tracking

### 7. RAG (Retrieval Augmented Generation)
- Automatic ingestion of your content
- Vector-based similarity search
- Style extraction and learning
- Continuous improvement from feedback

## 🏗️ Tech Stack

### Backend
- **Framework**: FastAPI 0.115.0
- **Language**: Python 3.8+
- **AI/ML**:
  - OpenAI API (GPT-4o-mini, text-embedding-3-small)
  - LangChain 0.3.3
  - LangGraph 0.2.24
- **Database**: Supabase (PostgreSQL with pgvector extension)
- **Task Scheduling**: APScheduler 3.10.4
- **HTTP Client**: httpx 0.27.2
- **Web Scraping**: BeautifulSoup4
- **Validation**: Pydantic 2.9.1

### Frontend
- **Framework**: Next.js 14.2.5
- **Language**: TypeScript 5.6.3
- **UI Library**: React 18.3.1
- **Styling**: Tailwind CSS 3.4.13
- **State Management**: TanStack Query 5.59.16
- **UI Components**: Radix UI
- **Build Tool**: Next.js built-in

### Infrastructure
- **Database**: Supabase (PostgreSQL + pgvector)
- **Authentication**: Custom JWT-based auth with Supabase
- **Vector Store**: pgvector for embeddings
- **WebSocket**: FastAPI WebSocket for real-time updates

## 📋 Prerequisites

Before you begin, ensure you have the following installed:

- **Python 3.8+** ([Download](https://www.python.org/downloads/))
- **Node.js 18+** and npm ([Download](https://nodejs.org/))
- **Supabase Account** ([Sign up](https://supabase.com/))
- **OpenAI API Key** ([Get one](https://platform.openai.com/api-keys))
- **PostgreSQL** (or use Supabase's managed PostgreSQL)

## 🔧 Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd WINE
```

### 2. Backend Setup

```bash
cd backend

# Create a virtual environment (recommended)
python -m venv venv

# Activate virtual environment
# On macOS/Linux:
source venv/bin/activate
# On Windows:
# venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt
```

### 3. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install
```

## ⚙️ Configuration

### Environment Variables

Create a `.env` file in the `backend/` directory with the following variables:

```env
# OpenAI Configuration
OPENAI_API_KEY=your_openai_api_key_here
LLM_MODEL=gpt-4o-mini
EMBEDDING_MODEL=text-embedding-3-small

# Supabase Configuration
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your_service_role_key
SUPABASE_ANON_KEY=your_anon_key

# Backend API Key
BACKEND_API_KEY=your_backend_api_key_here

# Optional: Social Media API Keys (for future integrations)
NEWS_API_KEY=your_news_api_key_optional
INSTAGRAM_ACCESS_TOKEN=your_instagram_token_optional
LINKEDIN_ACCESS_TOKEN=your_linkedin_token_optional
TWITTER_BEARER_TOKEN=your_twitter_token_optional
```

### Supabase Setup

1. **Create a Supabase Project**
   - Go to [Supabase Dashboard](https://app.supabase.com/)
   - Create a new project
   - Note down your project URL and API keys

2. **Run Database Schema**
   - Open the SQL Editor in Supabase Dashboard
   - Copy and paste the contents of `backend/db/schema.sql`
   - Execute the SQL script to create all required tables and functions

3. **Enable pgvector Extension**
   - The schema automatically enables pgvector if available
   - If you encounter issues, manually run: `CREATE EXTENSION IF NOT EXISTS vector;`

4. **Configure Vector Index** (Optional but recommended)
   ```sql
   SET maintenance_work_mem = '128MB';
   CREATE INDEX IF NOT EXISTS idx_user_styles_embedding 
   ON user_styles USING ivfflat (embedding vector_cosine_ops) 
   WITH (lists = 10);
   ```

## 🗄️ Database Schema

The application uses the following main tables:

- **users**: User authentication and profile data
- **sessions**: Session management for authentication
- **user_styles**: Vector embeddings of user content for RAG
- **drafts**: Saved content drafts
- **campaigns**: Campaign definitions and metadata
- **campaign_posts**: Individual posts within campaigns
- **automation_jobs**: Scheduled automation tasks
- **automation_logs**: Automation execution logs
- **post_metrics**: Performance metrics for posts

For the complete schema, see `backend/db/schema.sql`.

## 🚀 Running the Application

### Development Mode

1. **Start the Backend Server**

```bash
cd backend

# Make sure virtual environment is activated
source venv/bin/activate  # On macOS/Linux
# or
venv\Scripts\activate  # On Windows

# Run the FastAPI server
uvicorn backend.app.main:app --reload --host 0.0.0.0 --port 8000
```

The API will be available at `http://localhost:8000`
- API Documentation: `http://localhost:8000/docs`
- Alternative docs: `http://localhost:8000/redoc`

2. **Start the Frontend Server**

```bash
cd frontend

# Run the Next.js development server
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Production Build

1. **Build Frontend**

```bash
cd frontend
npm run build
npm start
```

2. **Run Backend (Production)**

```bash
cd backend
uvicorn backend.app.main:app --host 0.0.0.0 --port 8000 --workers 4
```

## 📁 Project Structure

```
WINE/
├── backend/
│   ├── agents/              # AI agents for content generation
│   │   ├── draft_agent.py   # Draft generation agent
│   │   ├── engagement_agent.py  # Engagement content agent
│   │   ├── optimize_agent.py    # Content optimization agent
│   │   ├── style_agent.py       # Style extraction and matching
│   │   └── voice_matcher.py     # Voice matching agent
│   ├── analytics/           # Analytics and metrics
│   │   ├── metrics_extractor.py
│   │   ├── results_tracker.py
│   │   └── url_parser.py
│   ├── app/                 # Main FastAPI application
│   │   ├── main.py          # FastAPI app entry point
│   │   ├── config.py        # Configuration management
│   │   ├── graph.py         # LangGraph orchestration
│   │   ├── rag.py           # RAG utilities
│   │   ├── schemas.py       # Pydantic schemas
│   │   └── routes/          # API route handlers
│   │       ├── api.py
│   │       ├── auth.py
│   │       ├── analytics.py
│   │       ├── campaigns.py
│   │       ├── content.py
│   │       ├── engagement.py
│   │       ├── matching.py
│   │       └── rag_auto.py
│   ├── campaigns/           # Campaign management
│   │   └── manager.py
│   ├── db/                  # Database utilities
│   │   ├── auth.py          # Authentication helpers
│   │   ├── drafts.py        # Draft management
│   │   ├── supabase.py      # Supabase client
│   │   └── schema.sql       # Database schema
│   ├── jobs/                # Background jobs
│   │   ├── automation.py    # Automation tasks
│   │   ├── scheduler.py     # Job scheduler
│   │   └── rag_scheduler.py # RAG update scheduler
│   ├── rag/                 # RAG implementation
│   │   ├── auto_ingest.py   # Automatic content ingestion
│   │   ├── embeddings.py    # Embedding generation
│   │   ├── learners.py      # Style learning
│   │   ├── load_docs.py     # Document loading
│   │   └── vector_store.py  # Vector store operations
│   ├── routes/              # Legacy routes (being migrated)
│   └── requirements.txt     # Python dependencies
│
└── frontend/
    ├── app/                 # Next.js app directory
    │   ├── page.tsx         # Home page
    │   ├── layout.tsx       # Root layout
    │   ├── create/          # Content creation page
    │   ├── improve/         # Content improvement page
    │   ├── campaigns/       # Campaign management page
    │   ├── engagement/      # Engagement tools page
    │   ├── matching/        # Voice matching page
    │   ├── analytics/       # Analytics dashboard
    │   ├── automation/      # Automation settings
    │   ├── library/         # Content library
    │   ├── styles/          # Style management
    │   ├── login/           # Login page
    │   └── signup/          # Signup page
    ├── components/          # React components
    │   ├── ui/              # Reusable UI components
    │   ├── engagement/      # Engagement components
    │   └── matching/        # Voice matching components
    ├── contexts/            # React contexts
    │   └── AuthContext.tsx  # Authentication context
    ├── lib/                 # Utility libraries
    │   ├── api/             # API client functions
    │   ├── hooks.ts         # Custom React hooks
    │   ├── request.ts       # HTTP request utilities
    │   ├── types.ts         # TypeScript types
    │   ├── utils.ts         # General utilities
    │   └── ws.ts            # WebSocket client
    └── package.json         # Node.js dependencies
```

## 🔌 API Endpoints

### Authentication
- `POST /api/auth/signup` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout
- `GET /api/auth/me` - Get current user

### Content Creation
- `POST /api/content/generate` - Generate new content
- `GET /api/content/drafts` - Get user drafts
- `POST /api/content/drafts` - Save draft
- `PUT /api/content/drafts/{id}` - Update draft
- `DELETE /api/content/drafts/{id}` - Delete draft

### Content Improvement
- `POST /api/improve` - Improve existing content
- `POST /api/improve/batch` - Improve multiple drafts

### Campaigns
- `GET /api/campaigns` - List campaigns
- `POST /api/campaigns` - Create campaign
- `GET /api/campaigns/{id}` - Get campaign details
- `PUT /api/campaigns/{id}` - Update campaign
- `DELETE /api/campaigns/{id}` - Delete campaign
- `POST /api/campaigns/{id}/generate` - Generate campaign posts

### Engagement
- `POST /api/engagement/comments` - Generate comments
- `POST /api/engagement/responses` - Generate responses

### Voice Matching
- `POST /api/matching/match` - Match voices to brand
- `GET /api/matching/profiles` - Get voice profiles

### Analytics
- `GET /api/analytics/posts` - Get post metrics
- `GET /api/analytics/campaigns/{id}` - Get campaign analytics
- `POST /api/analytics/track` - Track post URL

### RAG
- `POST /api/rag/ingest` - Ingest content for RAG
- `GET /api/rag/styles` - Get learned styles
- `POST /api/rag/auto-ingest` - Auto-ingest URLs

### Automation
- `GET /api/automation/jobs` - List automation jobs
- `POST /api/automation/jobs` - Create automation job
- `DELETE /api/automation/jobs/{id}` - Delete automation job

### WebSocket
- `WS /ws/agent-status` - Real-time agent progress updates

For detailed API documentation, visit `http://localhost:8000/docs` when the backend is running.

## 🤖 AI Agents Architecture

FLAIRA uses a multi-agent system orchestrated with LangGraph:

1. **Style Agent**: Retrieves and matches user's writing style from RAG
2. **Draft Agent**: Generates initial content based on topic and style
3. **Optimize Agent**: Refines content for platform-specific requirements
4. **Engagement Agent**: Creates comments and responses
5. **Voice Matcher**: Analyzes and matches voice profiles

The agents work together in a state graph that ensures coherent, high-quality output.

## 🔄 RAG (Retrieval Augmented Generation)

FLAIRA's RAG system:

- Automatically ingests your past content
- Generates embeddings using OpenAI's embedding models
- Stores embeddings in Supabase with pgvector
- Retrieves similar content to maintain brand voice
- Continuously learns from new content

To ingest content manually:
```bash
POST /api/rag/ingest
{
  "user_id": "user-id",
  "content": "your content here",
  "source": "manual"
}
```

## 📊 Analytics

The analytics system tracks:
- Post performance metrics (likes, shares, comments, views)
- Campaign-level aggregations
- Platform-specific insights
- Engagement trends over time

Add a post URL to track:
```bash
POST /api/analytics/track
{
  "post_url": "https://linkedin.com/posts/...",
  "campaign_id": "optional-campaign-id"
}
```

## 🧪 Development

### Running Tests

```bash
# Backend tests (when implemented)
cd backend
pytest

# Frontend tests (when implemented)
cd frontend
npm test
```

### Code Style

- **Backend**: Follow PEP 8 Python style guide
- **Frontend**: ESLint configuration included

### Adding New Features

1. Create feature branch: `git checkout -b feature/amazing-feature`
2. Make your changes
3. Commit: `git commit -m 'Add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. Open a Pull Request

## 🐛 Troubleshooting

### Common Issues

1. **Vector Extension Error**
   - Ensure pgvector extension is enabled in Supabase
   - Run: `CREATE EXTENSION IF NOT EXISTS vector;`

2. **OpenAI API Errors**
   - Verify your API key is correct
   - Check your OpenAI account has sufficient credits
   - Ensure rate limits are not exceeded

3. **Database Connection Issues**
   - Verify Supabase credentials in `.env`
   - Check network connectivity
   - Ensure database is accessible

4. **Frontend Build Errors**
   - Clear `node_modules` and reinstall: `rm -rf node_modules && npm install`
   - Clear Next.js cache: `rm -rf .next`

5. **Port Already in Use**
   - Change port in backend: `uvicorn backend.app.main:app --port 8001`
   - Change port in frontend: `npm run dev -- -p 3001`

## 🔒 Security Considerations

- **API Keys**: Never commit `.env` files to version control
- **Authentication**: JWT tokens are used for session management
- **CORS**: Configure CORS properly for production
- **Rate Limiting**: Implement rate limiting for production use
- **Input Validation**: All inputs are validated using Pydantic schemas

## 📝 License

[Add your license information here]

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📧 Support

For support, email [your-email] or open an issue in the repository.

## 🗺️ Roadmap

- [ ] Enhanced analytics dashboard
- [ ] Multi-language support
- [ ] Additional social media platform integrations
- [ ] Mobile app
- [ ] Advanced scheduling features
- [ ] Team collaboration features
- [ ] A/B testing for content

## 🙏 Acknowledgments

- OpenAI for GPT models and embeddings
- LangChain and LangGraph for agent orchestration
- Supabase for database and authentication infrastructure
- Next.js and React communities

---

**Made with ❤️ by the FLAIRA**

