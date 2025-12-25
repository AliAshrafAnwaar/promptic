# Promptic ✨

Transform your rough website ideas into detailed, actionable prompts ready to use with any AI coding assistant.

![Promptic Screenshot](docs/screenshot.png)

## Overview

Promptic is a web application that helps users turn vague website ideas into comprehensive, build-ready prompts. Simply describe your website concept in a few words, select an AI model, and get back a detailed specification you can paste directly into tools like Cursor, GitHub Copilot, or any AI coding assistant.

## Features

- **AI-Powered Enhancement**: Leverages multiple AI providers (OpenAI, Anthropic, Google, DeepSeek) to improve prompts
- **Model Selection**: Choose from various AI models based on your preference
- **Beautiful UI**: Modern, dark-themed interface built with shadcn/ui and Tailwind CSS
- **Copy to Clipboard**: One-click copy of improved prompts
- **Responsive Design**: Works seamlessly on desktop and mobile devices

## Tech Stack

- **Backend**: Laravel 12 with PHP 8.2+
- **Frontend**: React 18 with Inertia.js
- **UI Components**: shadcn/ui
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Database**: MySQL/SQLite

## Installation

### Prerequisites

- PHP 8.2 or higher
- Composer
- Node.js 18+ and npm
- MySQL or SQLite

### Setup Steps

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/promptic.git
   cd promptic
   ```

2. **Install PHP dependencies**
   ```bash
   composer install
   ```

3. **Install Node.js dependencies**
   ```bash
   npm install
   ```

4. **Environment setup**
   ```bash
   cp .env.example .env
   php artisan key:generate
   ```

5. **Configure database (PostgreSQL)**
   
   Edit `.env` file with your database credentials:
   ```env
   DB_CONNECTION=pgsql
   DB_HOST=127.0.0.1
   DB_PORT=5432
   DB_DATABASE=promptic
   DB_USERNAME=postgres
   DB_PASSWORD=your_postgres_password
   ```

   If you're still setting up your DB, keep sessions/cache off the database:
   ```env
   SESSION_DRIVER=file
   CACHE_STORE=file
   QUEUE_CONNECTION=sync
   ```

6. **Configure AI API Keys**
   
   Add your AI provider API keys to `.env`:
   ```env
   OPENAI_API_KEY=your-openai-key
   ANTHROPIC_API_KEY=your-anthropic-key
   GOOGLE_API_KEY=your-google-key
   DEEPSEEK_API_KEY=your-deepseek-key
   ```

7. **Run migrations and seed database**
   ```bash
   php artisan migrate --seed
   ```

8. **Build frontend assets**
   ```bash
   npm run build
   ```

9. **Start the development server**
   ```bash
   php artisan serve
   ```

   Visit `http://localhost:8000` in your browser.

### Development Mode

For development with hot reloading:

```bash
# Terminal 1: Start Laravel server
php artisan serve

# Terminal 2: Start Vite dev server
npm run dev
```

## Project Structure

```
promptic/
├── app/
│   ├── Http/Controllers/Api/
│   │   └── PromptController.php    # API endpoints
│   ├── Models/
│   │   ├── AiProvider.php          # AI provider model
│   │   ├── AiModel.php             # AI model configuration
│   │   └── PromptImprovement.php   # Prompt history
│   └── Services/
│       └── AiService.php           # AI API integration
├── database/
│   ├── migrations/                 # Database schema
│   └── seeders/
│       └── AiProviderSeeder.php    # Default AI providers/models
├── resources/js/
│   ├── components/ui/              # shadcn/ui components
│   └── Pages/
│       └── Welcome.jsx             # Main landing page
└── routes/
    └── api.php                     # API routes
```

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/models` | Get available AI models |
| POST | `/api/improve-prompt` | Submit prompt for improvement |

### Improve Prompt Request

```json
{
  "prompt": "I want a portfolio site for a photographer",
  "model_id": 5
}
```

### Response

```json
{
  "success": true,
  "data": {
    "id": 1,
    "original_prompt": "I want a portfolio site for a photographer",
    "improved_prompt": "Build a professional photography portfolio website...",
    "model": {
      "id": 5,
      "name": "Claude 3.5 Haiku",
      "provider": "Anthropic"
    }
  }
}
```

## Supported AI Models

| Provider | Models |
|----------|--------|
| OpenAI | GPT-4o, GPT-4o Mini, GPT-4 Turbo |
| Anthropic | Claude 3.5 Sonnet, Claude 3.5 Haiku (default), Claude 3 Opus |
| Google | Gemini 2.0 Flash, Gemini 1.5 Pro, Gemini 1.5 Flash |
| DeepSeek | DeepSeek Chat, DeepSeek Reasoner |

## How It Works

1. **User Input**: User enters a rough website idea in the textarea
2. **Model Selection**: User optionally selects an AI model (defaults to Claude 3.5 Haiku)
3. **API Request**: Frontend sends the prompt to `/api/improve-prompt`
4. **AI Processing**: Backend sends the prompt to the selected AI provider with a specialized system prompt
5. **Response**: AI returns a detailed, structured prompt specification
6. **Display**: User sees the improved prompt and can copy it to clipboard

## System Prompt

The AI is instructed to:
- Clarify the website's purpose
- Define target audience
- Specify key features
- Suggest appropriate tech stack
- Describe visual style and UI approach
- Structure main pages/sections
- Include technical requirements (performance, responsiveness, accessibility)

## License

This project is open-sourced software licensed under the [MIT license](https://opensource.org/licenses/MIT).

## Contributing

Contributions are welcome! Please feel free to submit a Pull Request.
