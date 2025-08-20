# Vue.js LangGraph Chat

A modern Vue.js chat component for communicating with LangGraph Cloud, inspired by assistant-ui but built with Vue 3 and Tailwind CSS.
<div style="display: flex; gap: 20px; justify-content: center;">
  <img src="docs/intro.png" alt="Introduction Screen" style="max-width: 45%; height: auto;">
  <img src="docs/chat.png" alt="Chat Interface" style="max-width: 45%; height: auto;">
</div>

## Features

- 🎨 **Modern UI**: Clean, responsive design with Tailwind CSS
- 💬 **Real-time Chat**: Send and receive messages with LangGraph Cloud
- 🔗 **Easy Connection**: Simply enter your LangGraph Cloud URL to connect
- 📱 **Responsive**: Works on desktop and mobile devices
- ⚡ **Fast**: Built with Vue 3 and Vite for optimal performance
- 🎯 **Session Management**: Automatic session handling for conversations

## Prerequisites

- Node.js (version 16 or higher)
- A LangGraph Cloud project URL

## Installation

1. Clone or download this project
2. Install dependencies:
   ```bash
   npm install
   ```

## Development

Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:3000`

## Usage

1. **Connect to LangGraph Cloud**:
   - Enter your LangGraph Cloud URL in the input field at the top
   - Example: `https://your-project.langgraph.cloud`
   - Click "Connect" or press Enter

2. **Start Chatting**:
   - Once connected, you can start sending messages
   - Press Enter to send a message
   - Press Shift+Enter for a new line
   - Messages are sent to your LangGraph Cloud instance

3. **Features**:
   - Real-time message display
   - Loading indicators
   - Message timestamps
   - Basic markdown formatting (bold, italic, code)
   - Auto-scroll to latest messages
   - Responsive design

## Building for Production

Build the application for production:
```bash
npm run build
```

Preview the production build:
```bash
npm run preview
```

## Project Structure

```
src/
├── components/
│   └── ChatComponent.vue    # Main chat interface
├── App.vue                  # Root application component
├── main.js                  # Application entry point
└── style.css               # Global styles and Tailwind imports
```

## Configuration

The application uses the `@langchain/langgraph-sdk` package to communicate with LangGraph Cloud. The client is automatically configured with:

- Your provided LangGraph Cloud URL
- A unique session ID for each connection
- Standard message format compatible with LangGraph

## Customization

### Styling
The application uses Tailwind CSS for styling. You can customize the appearance by modifying:
- `tailwind.config.js` for theme configuration
- `src/style.css` for global styles
- Component-specific classes in the Vue components

### LangGraph Integration
The chat component is designed to work with standard LangGraph Cloud endpoints. If you need to customize the integration:

1. Modify the `ChatComponent.vue` file
2. Update the `sendMessage` function to match your specific LangGraph configuration
3. Adjust the message format if needed

## Troubleshooting

### Connection Issues
- Ensure your LangGraph Cloud URL is correct
- Check that your LangGraph project is running and accessible
- Verify CORS settings if accessing from a different domain

### Build Issues
- Make sure all dependencies are installed: `npm install`
- Clear node_modules and reinstall if needed: `rm -rf node_modules && npm install`

## Dependencies

- **Vue 3**: Modern reactive framework
- **Vite**: Fast build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **@langchain/langgraph-sdk**: LangGraph Cloud client
- **Axios**: HTTP client for API requests

## License

This project is open source and available under the MIT License.
