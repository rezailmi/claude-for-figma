// Message protocol between MCP Server, WebSocket Bridge, and Figma Plugin

export interface BaseMessage {
  requestId: string;
  source: 'mcp-server' | 'figma-plugin';
}

export interface CommandMessage extends BaseMessage {
  type: string;
  params: Record<string, unknown>;
}

export interface ResponseMessage extends BaseMessage {
  result?: unknown;
  error?: string;
}

export interface RegisterMessage {
  type: 'register';
  clientType: 'mcp' | 'figma-plugin';
  clientId: string;
}

export type BridgeMessage = CommandMessage | ResponseMessage | RegisterMessage;

// Result types from Figma operations
export interface NodeResult {
  id: string;
  name: string;
}

export interface SuccessResult {
  success: true;
}

export type FigmaResult = NodeResult | SuccessResult | unknown;
