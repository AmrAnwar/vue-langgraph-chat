export interface ToolCall {
  name: string
  args: Record<string, any>
  id: string
  type: string
}

export interface ToolResponse {
  content: string
  name: string
  tool_call_id?: string
  status?: string
}

export interface ChatMessage {
  role: 'user' | 'assistant' | 'tool'
  content: string
  timestamp: Date
  tool_calls?: ToolCall[]
  tool_responses?: ToolResponse[]
  name?: string
  tool_call_id?: string
  status?: string
  id?: string
}