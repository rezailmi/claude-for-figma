// WebSocket client to connect MCP Server to Bridge
import type { CommandMessage, ResponseMessage } from '@claude-figma/shared';

interface PendingRequest {
  resolve: (value: unknown) => void;
  reject: (error: Error) => void;
  timeout: ReturnType<typeof setTimeout>;
}

export class WebSocketClient {
  private ws: WebSocket | null = null;
  private pendingRequests: Map<string, PendingRequest> = new Map();
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private isConnecting = false;
  private clientId = `mcp-server-${Date.now()}`;

  constructor(private url: string) {}

  async connect(): Promise<void> {
    if (this.isConnecting) return;
    this.isConnecting = true;

    return new Promise((resolve, reject) => {
      try {
        this.ws = new WebSocket(this.url);

        this.ws.onopen = () => {
          console.error('[MCP] Connected to WebSocket bridge');
          this.reconnectAttempts = 0;
          this.isConnecting = false;

          // Register as MCP server client
          this.ws?.send(JSON.stringify({
            type: 'register',
            clientType: 'mcp',
            clientId: this.clientId
          }));

          resolve();
        };

        this.ws.onmessage = (event) => {
          try {
            const message = JSON.parse(event.data.toString());

            // Handle registration confirmation
            if (message.type === 'registered') {
              console.error('[MCP] Registered with bridge:', message.clientId);
              return;
            }

            // Handle response from Figma plugin
            const pending = this.pendingRequests.get(message.requestId);
            if (pending) {
              clearTimeout(pending.timeout);
              this.pendingRequests.delete(message.requestId);

              if (message.error) {
                pending.reject(new Error(message.error));
              } else {
                pending.resolve(message.result);
              }
            }
          } catch (err) {
            console.error('[MCP] Failed to parse message:', err);
          }
        };

        this.ws.onclose = () => {
          console.error('[MCP] WebSocket connection closed');
          this.ws = null;
          this.isConnecting = false;
          this.handleReconnect();
        };

        this.ws.onerror = (error) => {
          console.error('[MCP] WebSocket error:', error);
          this.isConnecting = false;
          reject(error);
        };
      } catch (error) {
        this.isConnecting = false;
        reject(error);
      }
    });
  }

  private handleReconnect() {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++;
      const delay = 2000 * this.reconnectAttempts;
      console.error(`[MCP] Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
      setTimeout(() => this.connect().catch(console.error), delay);
    }
  }

  async sendCommand(type: string, params: Record<string, unknown>): Promise<unknown> {
    if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
      throw new Error('WebSocket not connected. Is the bridge server running?');
    }

    const requestId = crypto.randomUUID();

    return new Promise((resolve, reject) => {
      const timeout = setTimeout(() => {
        this.pendingRequests.delete(requestId);
        reject(new Error('Request timeout. Is Figma plugin running?'));
      }, 30000);

      this.pendingRequests.set(requestId, { resolve, reject, timeout });

      const message: CommandMessage = {
        requestId,
        source: 'mcp-server',
        type,
        params
      };

      this.ws!.send(JSON.stringify(message));
    });
  }

  get isConnected(): boolean {
    return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
  }

  close() {
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
  }
}
