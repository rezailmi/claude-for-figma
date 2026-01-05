import type { ServerWebSocket } from 'bun';
import type { BridgeMessage, RegisterMessage, CommandMessage, ResponseMessage } from '@claude-figma/shared';

interface Client {
  ws: ServerWebSocket<ClientData>;
  type: 'mcp' | 'figma-plugin';
  id: string;
}

interface ClientData {
  clientId?: string;
  clientType?: 'mcp' | 'figma-plugin';
}

export class BridgeServer {
  private clients: Map<string, Client> = new Map();
  private figmaPlugin: Client | null = null;
  private mcpServer: Client | null = null;
  private server: ReturnType<typeof Bun.serve> | null = null;

  constructor(port: number) {
    this.server = Bun.serve<ClientData>({
      port,
      fetch(req, server) {
        // Upgrade HTTP request to WebSocket
        const success = server.upgrade(req, {
          data: { clientId: undefined, clientType: undefined }
        });

        if (success) {
          return undefined;
        }

        return new Response('WebSocket upgrade failed', { status: 400 });
      },
      websocket: {
        open: (ws) => {
          console.log('New connection established');
        },
        message: (ws, message) => {
          this.handleMessage(ws, message);
        },
        close: (ws) => {
          this.handleDisconnect(ws);
        },
        error: (ws, error) => {
          console.error('WebSocket error:', error);
        }
      }
    });
  }

  private handleMessage(ws: ServerWebSocket<ClientData>, rawMessage: string | Buffer) {
    try {
      const message: BridgeMessage = JSON.parse(
        typeof rawMessage === 'string' ? rawMessage : rawMessage.toString()
      );

      // Handle registration
      if (message.type === 'register') {
        const registerMsg = message as RegisterMessage;
        const client: Client = {
          ws,
          type: registerMsg.clientType,
          id: registerMsg.clientId
        };

        ws.data.clientId = registerMsg.clientId;
        ws.data.clientType = registerMsg.clientType;

        this.clients.set(registerMsg.clientId, client);

        if (registerMsg.clientType === 'figma-plugin') {
          this.figmaPlugin = client;
          console.log(`Figma plugin connected: ${registerMsg.clientId}`);
        } else if (registerMsg.clientType === 'mcp') {
          this.mcpServer = client;
          console.log(`MCP server connected: ${registerMsg.clientId}`);
        }

        // Send confirmation
        ws.send(JSON.stringify({ type: 'registered', clientId: registerMsg.clientId }));
        return;
      }

      // Route command messages from MCP to Figma plugin
      if ('source' in message && message.source === 'mcp-server') {
        if (this.figmaPlugin) {
          console.log(`Routing command to Figma: ${(message as CommandMessage).type}`);
          this.figmaPlugin.ws.send(JSON.stringify(message));
        } else {
          // No Figma plugin connected, send error back
          const errorResponse: ResponseMessage = {
            requestId: (message as CommandMessage).requestId,
            source: 'figma-plugin',
            error: 'Figma plugin not connected. Please open Figma and run the Claude Design Bridge plugin.'
          };
          ws.send(JSON.stringify(errorResponse));
        }
        return;
      }

      // Route response messages from Figma to MCP
      if ('source' in message && message.source === 'figma-plugin') {
        if (this.mcpServer) {
          console.log(`Routing response to MCP: requestId=${(message as ResponseMessage).requestId}`);
          this.mcpServer.ws.send(JSON.stringify(message));
        }
        return;
      }

      console.log('Unknown message type:', message);
    } catch (err) {
      console.error('Failed to parse message:', err);
    }
  }

  private handleDisconnect(ws: ServerWebSocket<ClientData>) {
    const clientId = ws.data.clientId;
    if (clientId) {
      const client = this.clients.get(clientId);
      if (client) {
        this.clients.delete(clientId);
        if (client.type === 'figma-plugin') {
          this.figmaPlugin = null;
          console.log('Figma plugin disconnected');
        } else if (client.type === 'mcp') {
          this.mcpServer = null;
          console.log('MCP server disconnected');
        }
      }
    }
  }

  public close() {
    if (this.server) {
      this.server.stop();
    }
  }
}
