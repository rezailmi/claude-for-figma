#!/usr/bin/env bun
// Claude Figma Design MCP Server
// Enables Claude to create designs in Figma via MCP protocol

import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ListToolsRequestSchema,
  ListPromptsRequestSchema,
  GetPromptRequestSchema
} from '@modelcontextprotocol/sdk/types.js';
import { WebSocketClient } from './websocket/client.js';
import { tools, toolHandlers } from './tools/index.js';

const BRIDGE_URL = process.env.FIGMA_BRIDGE_URL || 'ws://localhost:3001';

// Figma UI Creation Guidelines - How to approach building UIs in Figma
const FIGMA_UI_GUIDELINES = `
# Figma UI Creation - Auto-Layout First Approach

When creating UIs in Figma, ALWAYS use auto-layout to build structured, responsive components.

## Core Workflow
1. Build from inside-out: Text → Input Fields → Form Groups → Sections → Screen
2. Every container should be a frame with auto-layout
3. Use set_auto_layout() immediately after create_frame()
4. Use append_child() to nest elements in their parent containers

## Auto-Layout Settings
- Direction: VERTICAL (column) or HORIZONTAL (row)
- Primary Axis: MIN (start), CENTER, MAX (end), SPACE_BETWEEN
- Counter Axis: MIN, CENTER, MAX
- Gap: spacing between children (8-24px typical)
- Padding: internal spacing (12-32px typical)

## Common Patterns
| Component | Direction | Primary | Counter | Gap | Padding |
|-----------|-----------|---------|---------|-----|---------|
| Screen | VERTICAL | MIN | CENTER | 24 | 32 |
| Header | VERTICAL | MIN | CENTER | 16 | 0 |
| Form | VERTICAL | MIN | MIN | 16 | 0 |
| Input | HORIZONTAL | MIN | CENTER | 8 | 16 |
| Button | HORIZONTAL | CENTER | CENTER | 8 | 16 |

## Step-by-Step Process
1. Create main screen frame → set_auto_layout(VERTICAL)
2. Create section frames (Header, Form, Footer) → set_auto_layout on each
3. Create component frames (inputs, buttons) → set_auto_layout on each
4. Add text/shapes inside component frames
5. Use append_child() to build the hierarchy

## Design Tokens
- Spacing: 4, 8, 12, 16, 24, 32px
- Radius: 4 (subtle), 8 (default), 12 (rounded), 9999 (pill)
- Colors: #FFFFFF (bg), #F3F4F6 (input bg), #1A1A1A (text), #6B7280 (secondary), #2563EB (primary)

## Device Sizes
- iPhone 14/15: 393 x 852
- iPhone Pro Max: 430 x 932
- iPad: 834 x 1194

## Example: Login Screen Structure
\`\`\`
Screen (VERTICAL, padding: 32, gap: 24, counter: CENTER)
├── Header (VERTICAL, gap: 16, counter: CENTER)
│   ├── Logo
│   ├── Title
│   └── Subtitle
├── Form (VERTICAL, gap: 16)
│   ├── Email Input (HORIZONTAL, padding: 16)
│   ├── Password Input (HORIZONTAL, padding: 16)
│   ├── Forgot Link
│   └── Button (HORIZONTAL, padding: 16, primary: CENTER)
└── Footer (center)
\`\`\`

ALWAYS use this auto-layout approach for maintainable, responsive designs.
`;

// Create WebSocket client to bridge
const wsClient = new WebSocketClient(BRIDGE_URL);

// Define available prompts
const prompts = [
  {
    name: 'design-ui',
    description: 'Create a UI design in Figma using auto-layout best practices. Use this prompt before designing any screen or component.',
    arguments: [
      {
        name: 'screen_type',
        description: 'Type of screen to design (e.g., login, signup, dashboard, settings, profile)',
        required: true
      },
      {
        name: 'device',
        description: 'Target device: iphone, iphone-pro-max, ipad, desktop (default: iphone)',
        required: false
      }
    ]
  },
  {
    name: 'figma-ui-guidelines',
    description: 'Get the complete Figma UI creation guidelines including auto-layout patterns, design tokens, and best practices for building UIs.'
  }
];

// Create MCP Server with prompts and UI creation guidelines
const server = new Server(
  {
    name: 'figma-design-mcp',
    version: '1.0.0'
  },
  {
    capabilities: {
      tools: {},
      prompts: {}
    },
    instructions: FIGMA_UI_GUIDELINES
  }
);

// List available tools
server.setRequestHandler(ListToolsRequestSchema, async () => {
  return { tools };
});

// List available prompts
server.setRequestHandler(ListPromptsRequestSchema, async () => {
  return { prompts };
});

// Get specific prompt
server.setRequestHandler(GetPromptRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  const deviceSizes: Record<string, { width: number; height: number }> = {
    'iphone': { width: 393, height: 852 },
    'iphone-pro-max': { width: 430, height: 932 },
    'ipad': { width: 834, height: 1194 },
    'desktop': { width: 1440, height: 900 }
  };

  if (name === 'design-ui') {
    const screenType = args?.screen_type || 'screen';
    const device = (args?.device as string) || 'iphone';
    const size = deviceSizes[device] || deviceSizes['iphone'];

    return {
      description: `Design a ${screenType} screen for ${device}`,
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: `Create a ${screenType} screen in Figma for ${device} (${size.width}x${size.height}px).

IMPORTANT: Follow these auto-layout guidelines:

## Required Workflow
1. Create the main screen frame (${size.width}x${size.height})
2. IMMEDIATELY call set_auto_layout() on the frame
3. Build sections (Header, Content, Footer) as separate frames with auto-layout
4. Build components (inputs, buttons) as frames with auto-layout
5. Use append_child() to nest elements in containers
6. Use parent_id parameter when creating text/shapes inside frames

## Auto-Layout Settings Reference
| Component | Direction | Primary | Counter | Gap | Padding |
|-----------|-----------|---------|---------|-----|---------|
| Screen | VERTICAL | MIN | CENTER | 24 | 32 |
| Header | VERTICAL | MIN | CENTER | 16 | 0 |
| Form | VERTICAL | MIN | MIN | 16 | 0 |
| Input | HORIZONTAL | MIN | CENTER | 8 | 16 |
| Button | HORIZONTAL | CENTER | CENTER | 8 | 16 |

## Design Tokens
- Colors: #FFFFFF (bg), #F3F4F6 (input), #1A1A1A (text), #6B7280 (secondary), #2563EB (primary)
- Spacing: 8, 12, 16, 24, 32px
- Radius: 8 (inputs), 12 (buttons)

## Critical Rules
- NEVER use absolute positioning inside auto-layout frames
- ALWAYS call set_auto_layout() immediately after create_frame()
- ALWAYS use append_child() to build hierarchy
- NAME all layers descriptively

Now create the ${screenType} screen following these guidelines.`
          }
        }
      ]
    };
  }

  if (name === 'figma-ui-guidelines') {
    return {
      description: 'Complete Figma UI creation guidelines and auto-layout patterns',
      messages: [
        {
          role: 'user',
          content: {
            type: 'text',
            text: FIGMA_UI_GUIDELINES
          }
        }
      ]
    };
  }

  throw new Error(`Unknown prompt: ${name}`);
});

// Handle tool calls
server.setRequestHandler(CallToolRequestSchema, async (request) => {
  const { name, arguments: args } = request.params;

  // Try to connect if not connected
  if (!wsClient.isConnected) {
    try {
      await wsClient.connect();
      console.error('[MCP] Connected to Figma bridge');
    } catch (error) {
      return {
        isError: true,
        content: [
          {
            type: 'text',
            text: `Error: Not connected to Figma bridge. Please ensure:
1. WebSocket bridge is running: cd websocket-bridge && bun run dev
2. Figma plugin is open and connected

Run these commands to start:
  cd /Users/rezailmi/Documents/GitHub/claude-for-figma
  bun run dev:bridge`
          }
        ]
      };
    }
  }

  try {
    // Get the handler for this tool
    const handler = toolHandlers[name];
    if (!handler) {
      throw new Error(`Unknown tool: ${name}`);
    }

    // Validate and send command to Figma
    const result = await handler(wsClient, args as Record<string, unknown>);

    return {
      content: [
        {
          type: 'text',
          text: JSON.stringify(result, null, 2)
        }
      ]
    };
  } catch (error) {
    return {
      isError: true,
      content: [
        {
          type: 'text',
          text: `Error: ${error instanceof Error ? error.message : String(error)}`
        }
      ]
    };
  }
});

// Start server
async function main() {
  // Connect to WebSocket bridge
  try {
    await wsClient.connect();
    console.error('[MCP] Connected to Figma bridge');
  } catch (error) {
    console.error('[MCP] Warning: Could not connect to bridge. Will retry when tools are called.');
  }

  // Start MCP server with stdio transport
  const transport = new StdioServerTransport();
  await server.connect(transport);
  console.error('[MCP] Figma Design MCP Server running');
}

main().catch((error) => {
  console.error('[MCP] Fatal error:', error);
  process.exit(1);
});
