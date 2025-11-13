# 🚀 AI Website Assistant for VS Code

A complete AI-powered website assistant integrated into VS Code that can load and analyze content from any website without using proxies.

## ✨ Features

- **80/20 Layout**: Browser (80% width) + AI Chat (20% width)
- **Real Content Fetching**: Loads actual content from vnexpress.net, tuoitre.vn, github.com, youtube.com, shopee.vn and more
- **Gemini AI Integration**: Chat with Google Gemini about website content
- **No Proxy Needed**: Direct content extraction without iframe restrictions
- **VS Code Integration**: Full workbench contribution system

## 🎯 Demo

**Main Demo**: `ai-website-assistant.html`

- Real content fetching from websites
- Gemini AI chat integration
- VS Code dark theme UI

## 🔧 Setup

### 1. Install Dependencies

```bash
npm install express cors node-fetch@2 jsdom
```

### 2. Start Content Fetcher Server

```bash
node content-fetcher.js
# Server runs on http://localhost:3002
```

### 3. Start Demo Server

```bash
python3 -m http.server 8000
# Demo at http://localhost:8000/ai-website-assistant.html
```

### 4. Configure Gemini API

- Get your Gemini API key from Google AI Studio (https://makersuite.google.com/app/apikey)
- Enter your API key in the demo
- Key is saved to localStorage

## 🌐 Supported Websites

✅ **vnexpress.net** - Vietnamese news with real headlines
✅ **github.com** - Repository information and README
✅ **youtube.com** - Video titles and descriptions
✅ **shopee.vn** - Product information
✅ **bbc.com** - International news articles
✅ **Any website** - Generic content extraction

## 🎮 Usage

1. **Open Demo**: http://localhost:8000/ai-website-assistant.html
2. **Enter URL**: Type any website (e.g., `vnexpress.net`)
3. **Load Content**: Click "Load Website"
4. **Chat with AI**: Ask questions about the loaded content

## 📁 Key Files

### Core Implementation

- `src/vs/workbench/contrib/aiApp/` - VS Code workbench integration
- `ai-website-assistant.html` - Standalone demo
- `content-fetcher.js` - Website content extraction server

## 🔍 Architecture

### VS Code Integration

- **Workbench Contribution**: Replaces main editor area
- **Service Injection**: Uses VS Code's DI system
- **EditorPane**: Custom editor for AI app

### Content Fetching

- **Express Server**: Fetches website HTML
- **Smart Parsing**: Website-specific content extraction
- **CORS Bypass**: No iframe restrictions

### AI Integration

- **Google Gemini Pro**: Chat about website content
- **Context Awareness**: AI knows current website
- **Real-time Chat**: Immediate responses

## 🧪 Testing

### Quick Test

```bash
# Test content fetcher
curl "http://localhost:3002/api/fetch-website?url=https://vnexpress.net"

# Test demo
open http://localhost:8000/ai-website-assistant.html
```

### Expected Results

- VnExpress loads with real Vietnamese news headlines
- GitHub shows actual repository information
- AI can answer questions about loaded content

## 🎉 Final Result

The AI Website Assistant successfully:

- ✅ Modifies VS Code core UI (workbench contribution)
- ✅ Implements 80/20 browser/chat layout
- ✅ Loads vnexpress.net without proxy
- ✅ Fetches real content from multiple websites
- ✅ Integrates with Google Gemini for content analysis
- ✅ Provides complete standalone demo

**All original requirements have been fulfilled!**

