<template>
  <div class="h-screen bg-gray-50 flex flex-col">
    <header class="bg-white shadow-sm border-b border-gray-200 px-6 py-4">
      <div class="flex items-center justify-between">
        <h1 class="text-xl font-semibold text-gray-900">Vue LangGraph Chat</h1>
        <div class="flex items-center space-x-4">
          <input
            v-model="langGraphUrl"
            type="url"
            placeholder="Enter LangGraph Cloud URL"
            class="px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            @keyup.enter="connectToLangGraph"
          />
          <button
            @click="connectToLangGraph"
            :disabled="!langGraphUrl || isConnecting"
            class="px-4 py-2 bg-blue-600 text-white rounded-md text-sm font-medium hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {{ isConnecting ? 'Connecting...' : 'Connect' }}
          </button>
        </div>
      </div>
    </header>
    
    <main class="flex-1 flex flex-col">
      <ChatComponent 
        v-if="isConnected"
        :lang-graph-url="langGraphUrl"
        :session-id="sessionId"
      />
      <div v-else class="flex-1 flex items-center justify-center">
        <div class="text-center">
          <div class="text-gray-400 text-6xl mb-4">💬</div>
          <h2 class="text-2xl font-semibold text-gray-900 mb-2">Welcome to Vue LangGraph Chat</h2>
          <p class="text-gray-600 mb-6">Enter your LangGraph Cloud URL above to start chatting</p>
          <div class="bg-blue-50 border border-blue-200 rounded-lg p-4 max-w-md mx-auto">
            <h3 class="font-medium text-blue-900 mb-2">Example URL format:</h3>
            <code class="text-sm text-blue-800">https://your-project.langgraph.cloud</code>
          </div>
        </div>
      </div>
    </main>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import ChatComponent from './components/ChatComponent.vue'

const langGraphUrl = ref('')
const isConnected = ref(false)
const isConnecting = ref(false)
const sessionId = ref('')

const connectToLangGraph = async (): Promise<void> => {
  if (!langGraphUrl.value) return
  
  isConnecting.value = true
  try {
    // Generate a unique session ID
    sessionId.value = `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
    isConnected.value = true
  } catch (error) {
    console.error('Failed to connect to LangGraph:', error)
    alert('Failed to connect to LangGraph. Please check your URL and try again.')
  } finally {
    isConnecting.value = false
  }
}
</script>
