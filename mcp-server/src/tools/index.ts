// MCP Tool definitions for Figma design operations
import type { Tool } from '@modelcontextprotocol/sdk/types.js';
import type { WebSocketClient } from '../websocket/client.js';

// Tool handler type
type ToolHandler = (
  wsClient: WebSocketClient,
  params: Record<string, unknown>
) => Promise<unknown>;

// ============ Tool Definitions ============

export const tools: Tool[] = [
  // Frame tools
  {
    name: 'create_frame',
    description: 'Create a new frame (container) in Figma. Frames are used to group and organize design elements.',
    inputSchema: {
      type: 'object',
      properties: {
        x: { type: 'number', description: 'X position on canvas' },
        y: { type: 'number', description: 'Y position on canvas' },
        width: { type: 'number', description: 'Frame width in pixels' },
        height: { type: 'number', description: 'Frame height in pixels' },
        name: { type: 'string', description: 'Optional name for the frame' },
        parent_id: { type: 'string', description: 'Optional parent node ID to nest inside' }
      },
      required: ['x', 'y', 'width', 'height']
    }
  },
  {
    name: 'set_auto_layout',
    description: 'Configure auto-layout (flexbox-like) on a frame for responsive design',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the frame to configure' },
        direction: { type: 'string', enum: ['HORIZONTAL', 'VERTICAL'], description: 'Layout direction' },
        padding: { type: 'number', description: 'Padding on all sides in pixels' },
        gap: { type: 'number', description: 'Gap between child elements in pixels' },
        primary_align: { type: 'string', enum: ['MIN', 'MAX', 'CENTER', 'SPACE_BETWEEN'], description: 'Primary axis alignment' },
        counter_align: { type: 'string', enum: ['MIN', 'MAX', 'CENTER'], description: 'Counter axis alignment' }
      },
      required: ['node_id', 'direction']
    }
  },

  // Shape tools
  {
    name: 'create_rectangle',
    description: 'Create a rectangle shape',
    inputSchema: {
      type: 'object',
      properties: {
        x: { type: 'number', description: 'X position' },
        y: { type: 'number', description: 'Y position' },
        width: { type: 'number', description: 'Width in pixels' },
        height: { type: 'number', description: 'Height in pixels' },
        corner_radius: { type: 'number', description: 'Corner radius for rounded corners' },
        parent_id: { type: 'string', description: 'Optional parent node ID' }
      },
      required: ['x', 'y', 'width', 'height']
    }
  },
  {
    name: 'create_ellipse',
    description: 'Create an ellipse or circle shape',
    inputSchema: {
      type: 'object',
      properties: {
        x: { type: 'number', description: 'X position' },
        y: { type: 'number', description: 'Y position' },
        width: { type: 'number', description: 'Width in pixels' },
        height: { type: 'number', description: 'Height in pixels (same as width for circle)' },
        parent_id: { type: 'string', description: 'Optional parent node ID' }
      },
      required: ['x', 'y', 'width', 'height']
    }
  },
  {
    name: 'create_polygon',
    description: 'Create a polygon shape (triangle, pentagon, hexagon, etc.)',
    inputSchema: {
      type: 'object',
      properties: {
        x: { type: 'number', description: 'X position' },
        y: { type: 'number', description: 'Y position' },
        radius: { type: 'number', description: 'Radius of the polygon' },
        sides: { type: 'number', description: 'Number of sides (3 for triangle, 5 for pentagon, etc.)' },
        parent_id: { type: 'string', description: 'Optional parent node ID' }
      },
      required: ['x', 'y', 'radius', 'sides']
    }
  },
  {
    name: 'create_star',
    description: 'Create a star shape',
    inputSchema: {
      type: 'object',
      properties: {
        x: { type: 'number', description: 'X position' },
        y: { type: 'number', description: 'Y position' },
        outer_radius: { type: 'number', description: 'Outer radius (tip of points)' },
        inner_radius: { type: 'number', description: 'Inner radius (between points)' },
        points: { type: 'number', description: 'Number of points' },
        parent_id: { type: 'string', description: 'Optional parent node ID' }
      },
      required: ['x', 'y', 'outer_radius', 'inner_radius', 'points']
    }
  },
  {
    name: 'create_line',
    description: 'Create a line',
    inputSchema: {
      type: 'object',
      properties: {
        x: { type: 'number', description: 'X position of start point' },
        y: { type: 'number', description: 'Y position of start point' },
        length: { type: 'number', description: 'Length of the line' },
        rotation: { type: 'number', description: 'Rotation in degrees' },
        stroke_weight: { type: 'number', description: 'Line thickness' },
        parent_id: { type: 'string', description: 'Optional parent node ID' }
      },
      required: ['x', 'y', 'length']
    }
  },

  // Text tools
  {
    name: 'create_text',
    description: 'Create a text element',
    inputSchema: {
      type: 'object',
      properties: {
        x: { type: 'number', description: 'X position' },
        y: { type: 'number', description: 'Y position' },
        content: { type: 'string', description: 'Text content to display' },
        font_size: { type: 'number', description: 'Font size in pixels (default: 12)' },
        font_family: { type: 'string', description: 'Font family (default: Inter)' },
        font_weight: { type: 'string', description: 'Font weight (e.g., Regular, Bold, Medium)' },
        color: { type: 'string', description: 'Text color in hex format (e.g., #000000)' },
        parent_id: { type: 'string', description: 'Optional parent node ID' }
      },
      required: ['x', 'y', 'content']
    }
  },
  {
    name: 'set_text_content',
    description: 'Update the text content of an existing text node',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the text node' },
        content: { type: 'string', description: 'New text content' }
      },
      required: ['node_id', 'content']
    }
  },
  {
    name: 'set_text_style',
    description: 'Update the style of an existing text node',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the text node' },
        font_size: { type: 'number', description: 'Font size in pixels' },
        font_weight: { type: 'string', description: 'Font weight' },
        color: { type: 'string', description: 'Text color in hex format' },
        alignment: { type: 'string', enum: ['LEFT', 'CENTER', 'RIGHT', 'JUSTIFIED'], description: 'Text alignment' }
      },
      required: ['node_id']
    }
  },

  // Style tools
  {
    name: 'set_fill',
    description: 'Set the fill color of a node',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the node' },
        color: { type: 'string', description: 'Color in hex format (e.g., #FF0000 for red)' }
      },
      required: ['node_id', 'color']
    }
  },
  {
    name: 'set_stroke',
    description: 'Set the stroke (border) of a node',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the node' },
        color: { type: 'string', description: 'Stroke color in hex format' },
        weight: { type: 'number', description: 'Stroke weight in pixels' },
        align: { type: 'string', enum: ['CENTER', 'INSIDE', 'OUTSIDE'], description: 'Stroke alignment' }
      },
      required: ['node_id', 'color']
    }
  },
  {
    name: 'set_corner_radius',
    description: 'Set the corner radius of a node (for rounded corners)',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the node' },
        radius: { type: 'number', description: 'Corner radius in pixels' }
      },
      required: ['node_id', 'radius']
    }
  },
  {
    name: 'set_opacity',
    description: 'Set the opacity of a node',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the node' },
        opacity: { type: 'number', description: 'Opacity value from 0 (transparent) to 1 (opaque)' }
      },
      required: ['node_id', 'opacity']
    }
  },
  {
    name: 'set_effects',
    description: 'Add effects like shadows or blur to a node',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the node' },
        effects: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              type: { type: 'string', enum: ['DROP_SHADOW', 'INNER_SHADOW', 'LAYER_BLUR', 'BACKGROUND_BLUR'] },
              color: { type: 'string', description: 'Effect color in hex (for shadows)' },
              offset: {
                type: 'object',
                properties: {
                  x: { type: 'number' },
                  y: { type: 'number' }
                }
              },
              radius: { type: 'number', description: 'Blur radius' },
              spread: { type: 'number', description: 'Shadow spread' }
            },
            required: ['type']
          },
          description: 'Array of effects to apply'
        }
      },
      required: ['node_id', 'effects']
    }
  },

  // Layout tools
  {
    name: 'resize_node',
    description: 'Resize a node to new dimensions',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the node' },
        width: { type: 'number', description: 'New width in pixels' },
        height: { type: 'number', description: 'New height in pixels' }
      },
      required: ['node_id', 'width', 'height']
    }
  },
  {
    name: 'move_node',
    description: 'Move a node to a new position',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the node' },
        x: { type: 'number', description: 'New X position' },
        y: { type: 'number', description: 'New Y position' }
      },
      required: ['node_id', 'x', 'y']
    }
  },
  {
    name: 'append_child',
    description: 'Add a node as a child of another node (move into a frame)',
    inputSchema: {
      type: 'object',
      properties: {
        parent_id: { type: 'string', description: 'ID of the parent node' },
        child_id: { type: 'string', description: 'ID of the child node to add' }
      },
      required: ['parent_id', 'child_id']
    }
  },
  {
    name: 'remove_node',
    description: 'Delete a node from the document',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the node to delete' }
      },
      required: ['node_id']
    }
  },

  // Document tools
  {
    name: 'get_selection',
    description: 'Get information about currently selected nodes in Figma',
    inputSchema: {
      type: 'object',
      properties: {},
      required: []
    }
  },
  {
    name: 'get_document_info',
    description: 'Get information about the current Figma document',
    inputSchema: {
      type: 'object',
      properties: {},
      required: []
    }
  },

  // Component tools
  {
    name: 'list_components',
    description: 'List all local components available in the current Figma file. Returns component IDs, names, and descriptions that can be used with create_instance.',
    inputSchema: {
      type: 'object',
      properties: {
        page_id: { type: 'string', description: 'Optional page ID to search in. If not provided, searches all pages.' }
      },
      required: []
    }
  },
  {
    name: 'create_instance',
    description: 'Create an instance of an existing component. Use list_components first to get available component IDs.',
    inputSchema: {
      type: 'object',
      properties: {
        component_id: { type: 'string', description: 'ID of the component to instantiate' },
        x: { type: 'number', description: 'X position on canvas' },
        y: { type: 'number', description: 'Y position on canvas' },
        parent_id: { type: 'string', description: 'Optional parent node ID to nest the instance inside' }
      },
      required: ['component_id', 'x', 'y']
    }
  },
  {
    name: 'set_instance_properties',
    description: 'Set properties on a component instance (for component variants or exposed properties)',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the instance node' },
        properties: {
          type: 'object',
          description: 'Key-value pairs of property names and values to set',
          additionalProperties: true
        }
      },
      required: ['node_id', 'properties']
    }
  },
  {
    name: 'swap_instance',
    description: 'Swap a component instance to a different component',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the instance node to swap' },
        new_component_id: { type: 'string', description: 'ID of the new component to swap to' }
      },
      required: ['node_id', 'new_component_id']
    }
  },
  {
    name: 'detach_instance',
    description: 'Detach a component instance, converting it to a regular frame',
    inputSchema: {
      type: 'object',
      properties: {
        node_id: { type: 'string', description: 'ID of the instance node to detach' }
      },
      required: ['node_id']
    }
  }
];

// ============ Tool Handlers ============

export const toolHandlers: Record<string, ToolHandler> = {
  // Frame tools
  create_frame: async (ws, params) => ws.sendCommand('create_frame', params),
  set_auto_layout: async (ws, params) => ws.sendCommand('set_auto_layout', params),

  // Shape tools
  create_rectangle: async (ws, params) => ws.sendCommand('create_rectangle', params),
  create_ellipse: async (ws, params) => ws.sendCommand('create_ellipse', params),
  create_polygon: async (ws, params) => ws.sendCommand('create_polygon', params),
  create_star: async (ws, params) => ws.sendCommand('create_star', params),
  create_line: async (ws, params) => ws.sendCommand('create_line', params),

  // Text tools
  create_text: async (ws, params) => ws.sendCommand('create_text', params),
  set_text_content: async (ws, params) => ws.sendCommand('set_text_content', params),
  set_text_style: async (ws, params) => ws.sendCommand('set_text_style', params),

  // Style tools
  set_fill: async (ws, params) => ws.sendCommand('set_fill', params),
  set_stroke: async (ws, params) => ws.sendCommand('set_stroke', params),
  set_corner_radius: async (ws, params) => ws.sendCommand('set_corner_radius', params),
  set_opacity: async (ws, params) => ws.sendCommand('set_opacity', params),
  set_effects: async (ws, params) => ws.sendCommand('set_effects', params),

  // Layout tools
  resize_node: async (ws, params) => ws.sendCommand('resize_node', params),
  move_node: async (ws, params) => ws.sendCommand('move_node', params),
  append_child: async (ws, params) => ws.sendCommand('append_child', params),
  remove_node: async (ws, params) => ws.sendCommand('remove_node', params),

  // Document tools
  get_selection: async (ws, params) => ws.sendCommand('get_selection', params),
  get_document_info: async (ws, params) => ws.sendCommand('get_document_info', params),

  // Component tools
  list_components: async (ws, params) => ws.sendCommand('list_components', params),
  create_instance: async (ws, params) => ws.sendCommand('create_instance', params),
  set_instance_properties: async (ws, params) => ws.sendCommand('set_instance_properties', params),
  swap_instance: async (ws, params) => ws.sendCommand('swap_instance', params),
  detach_instance: async (ws, params) => ws.sendCommand('detach_instance', params)
};
