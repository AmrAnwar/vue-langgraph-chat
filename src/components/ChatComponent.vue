<template>
  <div class="flex-1 flex flex-col h-full">
    <!-- Messages Container -->
    <div class="flex-1 overflow-y-auto p-4 space-y-4" ref="messagesContainer">
      <div
        v-for="(message, index) in messages"
        :key="index"
        :class="[
          'flex',
          message.role === 'user' ? 'justify-end' : 'justify-start',
        ]"
      >
        <div
          :class="[
            'max-w-xs lg:max-w-md px-4 py-2 rounded-lg',
            message.role === 'user'
              ? 'bg-blue-600 text-white'
              : 'bg-white text-gray-900 border border-gray-200',
          ]"
        >
          <div class="text-sm">
            <div
              v-if="message.role === 'assistant'"
              class="font-medium text-gray-700 mb-1"
            >
              Assistant
            </div>
            <div
              v-if="message.role === 'tool'"
              class="font-medium text-gray-700 mb-1"
            >
              Tool: {{ message.name }}
            </div>
            <div v-html="formatMessage(message.content)"></div>
            
            <!-- Display tool calls -->
            <div v-if="message.tool_calls && message.tool_calls.length > 0" class="mt-2">
              <div class="text-xs text-gray-500 mb-1">Tool Calls:</div>
              <div v-for="toolCall in message.tool_calls" :key="toolCall.id" class="bg-gray-50 p-2 rounded text-xs">
                <div class="font-medium">{{ toolCall.name }}</div>
                <div class="text-gray-600">Args: {{ JSON.stringify(toolCall.args, null, 2) }}</div>
              </div>
            </div>
          </div>
          <div class="text-xs opacity-70 mt-1">
            {{ formatTime(message.timestamp) }}
          </div>
        </div>
      </div>

      <!-- Loading indicator -->
      <div v-if="isLoading" class="flex justify-start">
        <div
          class="bg-white text-gray-900 border border-gray-200 rounded-lg px-4 py-2"
        >
          <div class="flex items-center space-x-2">
            <div
              class="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"
            ></div>
            <span class="text-sm">Assistant is thinking...</span>
          </div>
        </div>
      </div>
    </div>

    <!-- Input Area -->
    <div class="border-t border-gray-200 bg-white p-4">
      <div class="flex space-x-4">
        <div class="flex-1">
          <textarea
            v-model="inputMessage"
            @keydown.enter.prevent="handleEnterKey"
            placeholder="Type your message..."
            class="w-full px-3 py-2 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            rows="1"
            ref="messageInput"
          ></textarea>
        </div>
        <button
          @click="sendMessage"
          :disabled="!inputMessage.trim() || isLoading"
          class="px-6 py-2 bg-blue-600 text-white rounded-md font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Send
        </button>
      </div>

      <!-- Connection Status -->
      <div class="mt-2 text-xs text-gray-500">
        Connected to: {{ langGraphUrl }} | Thread:
        {{ threadId || "Not created" }}
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, nextTick, watch } from "vue";
import { Client } from "@langchain/langgraph-sdk";
import type { ChatMessage, LangGraphClient } from "../types/chat";

// Component name for debugging
defineOptions({
  name: 'ChatComponent'
});

interface Props {
  langGraphUrl: string;
  sessionId: string;
}

const props = defineProps<Props>();

const messages = ref<ChatMessage[]>([]);
const inputMessage = ref("");
const isLoading = ref(false);
const messagesContainer = ref<HTMLElement | null>(null);
const messageInput = ref<HTMLTextAreaElement | null>(null);
const langGraphClient = ref<LangGraphClient | null>(null);
const threadId = ref("");
const assistantId = ref("");
const processedMessageIds = ref(new Set<string>());

// Initialize LangGraph client
const initializeClient = async (): Promise<void> => {
  try {
    console.log("Initializing LangGraph client with URL:", props.langGraphUrl);

    // Create client with custom API URL if provided
    if (props.langGraphUrl) {
      langGraphClient.value = new Client({
        apiUrl: props.langGraphUrl,
        defaultHeaders: {
          Authorization: "Bearer eyJhbGciOiJIUzM4NCJ9.eyJhdWQiOiJcL2FwaVwvdjFcL2F1dGhlbnRpY2F0aW9uIiwic3ViIjoidXNlcjU2QGxvY2FsaG9zdCIsImFwaV9rZXkiOiIzN2l2SmZqNjRCOXN1eUZsU3Y3RjE0d05iMm5majU1NHE5bHBodHU2IiwiZXNjLnVzZXIiOjU2LCJlc2Mub3JnIjo0NCwiZXNjLm9yZ05hbWUiOiJlbW5pZnk1NTUiLCJpc3MiOiJzcGMtZnJvbnRlbmQwMDFAc3BjLWZyb250ZW5kIiwiZXhwIjoxNzU2MzI5ODg0LCJpYXQiOjE3NTU3MjUwODQsImVzYy5yb2xlcyI6WzFdfQ.KaaXmcjl12RzPx0Z056eEX7DM0DqQGRNo5XA8hFt9uQsXXsfLGinmWt9rkZPLkF2",
        },
      });
      console.log("Using custom API URL:", props.langGraphUrl);
    } else {
      langGraphClient.value = new Client() as LangGraphClient;
      console.log("Using default localhost URL");
    }

    // Use the "agent" assistant directly
    assistantId.value = "investigator_only";
    console.log("Using agent:", assistantId.value);

    // Create a new thread
    const thread = await langGraphClient.value.threads.create();
    threadId.value = thread.thread_id;
    console.log("Created thread:", threadId.value);
  } catch (error) {
    console.error("Failed to initialize LangGraph client:", error);
    // Add error message to chat
    messages.value.push({
      role: "assistant",
      content:
        "Failed to connect to LangGraph. Please check your URL and try again.",
      timestamp: new Date(),
    });
  }
};

// Send message to LangGraph
const sendMessage = async () => {
  if (!inputMessage.value.trim() || isLoading.value) return;

        const userMessage: ChatMessage = {
        role: "user",
        content: inputMessage.value.trim(),
        timestamp: new Date(),
      };

  messages.value.push(userMessage);
  const currentMessage = inputMessage.value.trim();
  inputMessage.value = "";
  isLoading.value = true;

  try {
    if (!langGraphClient.value || !threadId.value || !assistantId.value) {
      throw new Error("LangGraph client not properly initialized");
    }

    // Prepare messages for LangGraph
    const langGraphMessages = [{ role: "human", content: currentMessage }];

    // Start a streaming run
    const streamResponse = langGraphClient.value.runs.stream(
      threadId.value,
      assistantId.value,
      {
        config: {
          configurable: {
            thread_id: threadId.value,
            auth_token: "eyJhbGciOiJIUzM4NCJ9.eyJhdWQiOiJcL2FwaVwvdjFcL2F1dGhlbnRpY2F0aW9uIiwic3ViIjoidXNlcjU2QGxvY2FsaG9zdCIsImFwaV9rZXkiOiIzN2l2SmZqNjRCOXN1eUZsU3Y3RjE0d05iMm5majU1NHE5bHBodHU2IiwiZXNjLnVzZXIiOjU2LCJlc2Mub3JnIjo0NCwiZXNjLm9yZ05hbWUiOiJlbW5pZnk1NTUiLCJpc3MiOiJzcGMtZnJvbnRlbmQwMDFAc3BjLWZyb250ZW5kIiwiZXhwIjoxNzU2MzI5ODg0LCJpYXQiOjE3NTU3MjUwODQsImVzYy5yb2xlcyI6WzFdfQ.KaaXmcjl12RzPx0Z056eEX7DM0DqQGRNo5XA8hFt9uQsXXsfLGinmWt9rkZPLkF2",
            api_host: "https://api-staging.dev.emnify.io",
          },
        },
        input: { messages: langGraphMessages },
      }
    );

    // No placeholder needed - we'll create messages as they come

    // Process the stream
    for await (const chunk of streamResponse) {
      if (chunk.event === "values" && chunk.data && chunk.data.messages) {
        const streamMessages = chunk.data.messages;
        
        // Only process new messages that haven't been seen before
        for (const message of streamMessages) {
          if (processedMessageIds.value.has(message.id)) {
            continue; // Skip already processed messages
          }
          
          processedMessageIds.value.add(message.id);
          
          if (message.type === "ai") {
            // Create a new assistant message for each AI response
            const assistantMessage: ChatMessage = {
              role: "assistant",
              content: message.content || "",
              timestamp: new Date(),
              tool_calls: message.tool_calls || undefined
            };
            messages.value.push(assistantMessage);
          } else if (message.type === "tool") {
            // Add tool response as a separate message
            const toolMessage: ChatMessage = {
              role: "tool",
              content: message.content,
              timestamp: new Date(),
              name: message.name || undefined,
              tool_call_id: message.tool_call_id,
              status: message.status
            };
            messages.value.push(toolMessage);
          }
        }
      }
    }

            // No need to check for empty content since we create messages as they come
  } catch (error) {
    console.error("Error sending message:", error);

    const errorMessage: ChatMessage = {
      role: "assistant",
      content: `Error: ${
        error instanceof Error ? error.message : "Failed to get response from LangGraph"
      }`,
      timestamp: new Date(),
    };
    messages.value.push(errorMessage);
  } finally {
    isLoading.value = false;
    await nextTick();
    scrollToBottom();
  }
};

// Handle Enter key (send on Enter, new line on Shift+Enter)
const handleEnterKey = (event: KeyboardEvent): void => {
  if (event.shiftKey) {
    return;
  }
  sendMessage();
};

// Scroll to bottom of messages
const scrollToBottom = (): void => {
  if (messagesContainer.value) {
    messagesContainer.value.scrollTop = messagesContainer.value.scrollHeight;
  }
};

// Format message content (basic markdown-like formatting)
const formatMessage = (content: string): string => {
  if (!content) return "";

  return content
    .replace(/\n/g, "<br>")
    .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
    .replace(/\*(.*?)\*/g, "<em>$1</em>")
    .replace(/`(.*?)`/g, '<code class="bg-gray-100 px-1 rounded">$1</code>');
};

// Format timestamp
const formatTime = (timestamp: Date): string => {
  return new Date(timestamp).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

// Auto-resize textarea
const resizeTextarea = (): void => {
  if (messageInput.value) {
    messageInput.value.style.height = "auto";
    messageInput.value.style.height = messageInput.value.scrollHeight + "px";
  }
};

// Watch for input changes to resize textarea
watch(inputMessage, resizeTextarea);

// Watch for new messages to scroll to bottom
watch(
  messages,
  () => {
    nextTick(() => {
      scrollToBottom();
    });
  },
  { deep: true }
);

onMounted(() => {
  initializeClient();
  scrollToBottom();
});
</script>
