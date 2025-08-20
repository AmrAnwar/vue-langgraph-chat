export interface ChatMessage {
  role: 'user' | 'assistant'
  content: string
  timestamp: Date
}

export interface LangGraphStreamChunk {
  event: string
  data?: {
    messages?: Array<{
      content: string
      type: 'human' | 'ai'
      id: string
      name?: string | null
      additional_kwargs?: Record<string, any>
      response_metadata?: Record<string, any>
      example?: boolean
    }>
  }
  metadata?: Record<string, any>
  run?: {
    status: string
    [key: string]: any
  }
}

export interface LangGraphClient {
  assistants: {
    search: (params: { metadata: null; offset: number; limit: number }) => Promise<any[]>
  }
  threads: {
    create: () => Promise<{ thread_id: string }>
  }
  runs: {
    stream: (threadId: string, assistantId: string, payload: any) => AsyncIterable<LangGraphStreamChunk>
  }
}
