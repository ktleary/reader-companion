# Reading Companion

A TUI (Terminal User Interface) reading companion with AI chat integration, built with Ink and Claude.

## Features

✅ **Phase 1: Basic TUI** (Complete)
- Split-pane layout (document viewer + chat)
- Text file loading with automatic chunking
- Page navigation (`/next`, `/prev`, `/page N`)
- Command system

✅ **Phase 2: LLM Integration** (Complete)
- Anthropic Claude integration
- Streaming responses
- Document context in prompts
- Token usage tracking

🚧 **Phase 3: Document Navigation** (Planned)
- PDF parsing support
- Enhanced search functionality

🚧 **Phase 4: Persistence** (Planned)
- SQLite session storage
- Save/resume reading sessions

🚧 **Phase 5: Advanced Features** (Planned)
- Export conversations to markdown
- Multi-format document support

## Installation

```bash
npm install
```

## Setup

1. Create a `.env` file from the example:
```bash
cp .env.example .env
```

2. Add your Anthropic API key to `.env`:
```
ANTHROPIC_API_KEY=your_actual_api_key_here
```

Get your API key from: https://console.anthropic.com/settings/keys

## Usage

### Development mode:
```bash
npm run dev sample.txt
```

### Build and run:
```bash
npm run build
npm start sample.txt
```

## Commands

- `/page <n>` - Jump to page n
- `/next` - Move to next page
- `/prev` - Move to previous page
- `/help` - Show all commands
- `/quit` - Exit (or press ESC)

## How to Use

1. Open a text file with the application
2. Read the current page in the left pane
3. Chat with the AI about the content in the right pane
4. Navigate through pages using commands
5. The AI has context of your current page and the full document

## Architecture

```
reading-companion/
├── src/
│   ├── components/       # UI components (Ink/React)
│   ├── services/         # Business logic
│   ├── storage/          # Database (future)
│   ├── types/            # TypeScript types
│   └── utils/            # Utilities
├── package.json
└── tsconfig.json
```

## Technologies

- **Ink** - React for CLI interfaces
- **Anthropic SDK** - Claude AI integration
- **TypeScript** - Type safety
- **Better-sqlite3** - Local database (planned)
- **pdf-parse** - PDF support (planned)

## License

MIT
