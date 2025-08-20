export interface ToolCall {
  name: string
  args: Record<string, any>
  id: string
  type: string
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'tool'
  content: string
  timestamp: Date
  tool_calls?: ToolCall[]
  name?: string
  tool_call_id?: string
  status?: string
}

export interface LangGraphStreamChunk {
  event: string
  data?: {
    messages?: Array<{
      content: string
      type: 'human' | 'ai' | 'tool'
      id: string
      name?: string | null
      additional_kwargs?: Record<string, any>
      response_metadata?: Record<string, any>
      example?: boolean
      tool_calls?: ToolCall[]
      tool_call_id?: string
      status?: string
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
