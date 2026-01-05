// Claude Design Bridge - Figma Plugin Main Thread
// This code runs in Figma's main thread and has access to the Figma API

// Show the UI (for WebSocket connection)
figma.showUI(__html__, { width: 300, height: 180, themeColors: true });

// Node registry to track created nodes
const nodeRegistry: Map<string, SceneNode> = new Map();

// Message handler from UI (WebSocket commands)
figma.ui.onmessage = async (msg: { requestId: string; type: string; params: any }) => {
  try {
    let result: any;

    switch (msg.type) {
      // Frame commands
      case 'create_frame':
        result = await createFrame(msg.params);
        break;
      case 'set_auto_layout':
        result = await setAutoLayout(msg.params);
        break;

      // Shape commands
      case 'create_rectangle':
        result = await createRectangle(msg.params);
        break;
      case 'create_ellipse':
        result = await createEllipse(msg.params);
        break;
      case 'create_polygon':
        result = await createPolygon(msg.params);
        break;
      case 'create_star':
        result = await createStar(msg.params);
        break;
      case 'create_line':
        result = await createLine(msg.params);
        break;

      // Text commands
      case 'create_text':
        result = await createText(msg.params);
        break;
      case 'set_text_content':
        result = await setTextContent(msg.params);
        break;
      case 'set_text_style':
        result = await setTextStyle(msg.params);
        break;

      // Style commands
      case 'set_fill':
        result = await setFill(msg.params);
        break;
      case 'set_stroke':
        result = await setStroke(msg.params);
        break;
      case 'set_corner_radius':
        result = await setCornerRadius(msg.params);
        break;
      case 'set_opacity':
        result = await setOpacity(msg.params);
        break;
      case 'set_effects':
        result = await setEffects(msg.params);
        break;

      // Layout commands
      case 'resize_node':
        result = await resizeNode(msg.params);
        break;
      case 'move_node':
        result = await moveNode(msg.params);
        break;
      case 'append_child':
        result = await appendChild(msg.params);
        break;
      case 'remove_node':
        result = await removeNode(msg.params);
        break;

      // Document commands
      case 'get_selection':
        result = getSelection();
        break;
      case 'get_document_info':
        result = getDocumentInfo();
        break;

      // Component commands
      case 'list_components':
        result = await listComponents(msg.params);
        break;
      case 'create_instance':
        result = await createInstance(msg.params);
        break;
      case 'set_instance_properties':
        result = await setInstanceProperties(msg.params);
        break;
      case 'swap_instance':
        result = await swapInstance(msg.params);
        break;
      case 'detach_instance':
        result = await detachInstance(msg.params);
        break;

      default:
        throw new Error(`Unknown command: ${msg.type}`);
    }

    // Send result back to UI
    figma.ui.postMessage({
      requestId: msg.requestId,
      result
    });
  } catch (error) {
    figma.ui.postMessage({
      requestId: msg.requestId,
      error: error instanceof Error ? error.message : String(error)
    });
  }
};

// ============ Helper Functions ============

function hexToRgb(hex: string): RGB {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) throw new Error(`Invalid hex color: ${hex}`);
  return {
    r: parseInt(result[1], 16) / 255,
    g: parseInt(result[2], 16) / 255,
    b: parseInt(result[3], 16) / 255
  };
}

async function getNode(nodeId: string): Promise<SceneNode> {
  let node = nodeRegistry.get(nodeId);
  if (!node) {
    node = await figma.getNodeByIdAsync(nodeId) as SceneNode;
  }
  if (!node) {
    throw new Error(`Node not found: ${nodeId}`);
  }
  return node;
}

async function addToParent(node: SceneNode, parentId?: string) {
  if (parentId) {
    const parent = await getNode(parentId);
    if ('appendChild' in parent) {
      (parent as ChildrenMixin).appendChild(node);
    }
  }
}

// ============ Frame Commands ============

async function createFrame(params: {
  x: number;
  y: number;
  width: number;
  height: number;
  name?: string;
  parent_id?: string;
}) {
  const frame = figma.createFrame();
  frame.x = params.x;
  frame.y = params.y;
  frame.resize(params.width, params.height);
  if (params.name) frame.name = params.name;

  await addToParent(frame, params.parent_id);
  nodeRegistry.set(frame.id, frame);

  // Scroll to the created frame
  figma.viewport.scrollAndZoomIntoView([frame]);

  return { id: frame.id, name: frame.name };
}

async function setAutoLayout(params: {
  node_id: string;
  direction: 'HORIZONTAL' | 'VERTICAL';
  padding?: number;
  gap?: number;
  primary_align?: 'MIN' | 'MAX' | 'CENTER' | 'SPACE_BETWEEN';
  counter_align?: 'MIN' | 'MAX' | 'CENTER';
}) {
  const node = await getNode(params.node_id);
  if (node.type !== 'FRAME') {
    throw new Error('Node is not a frame');
  }

  const frame = node as FrameNode;
  frame.layoutMode = params.direction;

  if (params.padding !== undefined) {
    frame.paddingTop = params.padding;
    frame.paddingBottom = params.padding;
    frame.paddingLeft = params.padding;
    frame.paddingRight = params.padding;
  }

  if (params.gap !== undefined) {
    frame.itemSpacing = params.gap;
  }

  if (params.primary_align) {
    frame.primaryAxisAlignItems = params.primary_align;
  }

  if (params.counter_align) {
    frame.counterAxisAlignItems = params.counter_align;
  }

  return { success: true };
}

// ============ Shape Commands ============

async function createRectangle(params: {
  x: number;
  y: number;
  width: number;
  height: number;
  corner_radius?: number;
  parent_id?: string;
}) {
  const rect = figma.createRectangle();
  rect.x = params.x;
  rect.y = params.y;
  rect.resize(params.width, params.height);

  if (params.corner_radius) {
    rect.cornerRadius = params.corner_radius;
  }

  await addToParent(rect, params.parent_id);
  nodeRegistry.set(rect.id, rect);

  return { id: rect.id, name: rect.name };
}

async function createEllipse(params: {
  x: number;
  y: number;
  width: number;
  height: number;
  parent_id?: string;
}) {
  const ellipse = figma.createEllipse();
  ellipse.x = params.x;
  ellipse.y = params.y;
  ellipse.resize(params.width, params.height);

  await addToParent(ellipse, params.parent_id);
  nodeRegistry.set(ellipse.id, ellipse);

  return { id: ellipse.id, name: ellipse.name };
}

async function createPolygon(params: {
  x: number;
  y: number;
  radius: number;
  sides: number;
  parent_id?: string;
}) {
  const polygon = figma.createPolygon();
  polygon.x = params.x;
  polygon.y = params.y;
  polygon.resize(params.radius * 2, params.radius * 2);
  polygon.pointCount = params.sides;

  await addToParent(polygon, params.parent_id);
  nodeRegistry.set(polygon.id, polygon);

  return { id: polygon.id, name: polygon.name };
}

async function createStar(params: {
  x: number;
  y: number;
  outer_radius: number;
  inner_radius: number;
  points: number;
  parent_id?: string;
}) {
  const star = figma.createStar();
  star.x = params.x;
  star.y = params.y;
  star.resize(params.outer_radius * 2, params.outer_radius * 2);
  star.pointCount = params.points;
  star.innerRadius = params.inner_radius / params.outer_radius;

  await addToParent(star, params.parent_id);
  nodeRegistry.set(star.id, star);

  return { id: star.id, name: star.name };
}

async function createLine(params: {
  x: number;
  y: number;
  length: number;
  rotation?: number;
  stroke_weight?: number;
  parent_id?: string;
}) {
  const line = figma.createLine();
  line.x = params.x;
  line.y = params.y;
  line.resize(params.length, 0);

  if (params.rotation) {
    line.rotation = params.rotation;
  }

  if (params.stroke_weight) {
    line.strokeWeight = params.stroke_weight;
  }

  await addToParent(line, params.parent_id);
  nodeRegistry.set(line.id, line);

  return { id: line.id, name: line.name };
}

// ============ Text Commands ============

async function createText(params: {
  x: number;
  y: number;
  content: string;
  font_size?: number;
  font_family?: string;
  font_weight?: string;
  color?: string;
  parent_id?: string;
}) {
  const text = figma.createText();
  text.x = params.x;
  text.y = params.y;

  // Load font before setting characters
  const fontFamily = params.font_family || 'Inter';
  const fontStyle = params.font_weight || 'Regular';
  const fontName: FontName = { family: fontFamily, style: fontStyle };

  await figma.loadFontAsync(fontName);
  text.fontName = fontName;
  text.characters = params.content;

  if (params.font_size) {
    text.fontSize = params.font_size;
  }

  if (params.color) {
    const rgb = hexToRgb(params.color);
    text.fills = [{ type: 'SOLID', color: rgb }];
  }

  await addToParent(text, params.parent_id);
  nodeRegistry.set(text.id, text);

  return { id: text.id, name: text.name };
}

async function setTextContent(params: { node_id: string; content: string }) {
  const node = await getNode(params.node_id);
  if (node.type !== 'TEXT') {
    throw new Error('Node is not a text node');
  }

  const textNode = node as TextNode;
  await figma.loadFontAsync(textNode.fontName as FontName);
  textNode.characters = params.content;

  return { success: true };
}

async function setTextStyle(params: {
  node_id: string;
  font_size?: number;
  font_weight?: string;
  color?: string;
  alignment?: 'LEFT' | 'CENTER' | 'RIGHT' | 'JUSTIFIED';
}) {
  const node = await getNode(params.node_id);
  if (node.type !== 'TEXT') {
    throw new Error('Node is not a text node');
  }

  const textNode = node as TextNode;
  await figma.loadFontAsync(textNode.fontName as FontName);

  if (params.font_size) {
    textNode.fontSize = params.font_size;
  }

  if (params.font_weight) {
    const currentFont = textNode.fontName as FontName;
    const newFont: FontName = { family: currentFont.family, style: params.font_weight };
    await figma.loadFontAsync(newFont);
    textNode.fontName = newFont;
  }

  if (params.color) {
    const rgb = hexToRgb(params.color);
    textNode.fills = [{ type: 'SOLID', color: rgb }];
  }

  if (params.alignment) {
    textNode.textAlignHorizontal = params.alignment;
  }

  return { success: true };
}

// ============ Style Commands ============

async function setFill(params: { node_id: string; color: string }) {
  const node = await getNode(params.node_id);
  if (!('fills' in node)) {
    throw new Error('Node does not support fills');
  }

  const rgb = hexToRgb(params.color);
  (node as GeometryMixin).fills = [{ type: 'SOLID', color: rgb }];

  return { success: true };
}

async function setStroke(params: {
  node_id: string;
  color: string;
  weight?: number;
  align?: 'CENTER' | 'INSIDE' | 'OUTSIDE';
}) {
  const node = await getNode(params.node_id);
  if (!('strokes' in node)) {
    throw new Error('Node does not support strokes');
  }

  const geometryNode = node as GeometryMixin;
  const rgb = hexToRgb(params.color);
  geometryNode.strokes = [{ type: 'SOLID', color: rgb }];

  if (params.weight) {
    geometryNode.strokeWeight = params.weight;
  }

  if (params.align) {
    geometryNode.strokeAlign = params.align;
  }

  return { success: true };
}

async function setCornerRadius(params: { node_id: string; radius: number }) {
  const node = await getNode(params.node_id);
  if (!('cornerRadius' in node)) {
    throw new Error('Node does not support corner radius');
  }

  (node as RectangleNode).cornerRadius = params.radius;

  return { success: true };
}

async function setOpacity(params: { node_id: string; opacity: number }) {
  const node = await getNode(params.node_id);
  if (!('opacity' in node)) {
    throw new Error('Node does not support opacity');
  }

  (node as BlendMixin).opacity = Math.max(0, Math.min(1, params.opacity));

  return { success: true };
}

async function setEffects(params: {
  node_id: string;
  effects: Array<{
    type: 'DROP_SHADOW' | 'INNER_SHADOW' | 'LAYER_BLUR' | 'BACKGROUND_BLUR';
    color?: string;
    offset?: { x: number; y: number };
    radius?: number;
    spread?: number;
  }>;
}) {
  const node = await getNode(params.node_id);
  if (!('effects' in node)) {
    throw new Error('Node does not support effects');
  }

  const figmaEffects: Effect[] = params.effects.map(effect => {
    if (effect.type === 'DROP_SHADOW' || effect.type === 'INNER_SHADOW') {
      const rgb = effect.color ? hexToRgb(effect.color) : { r: 0, g: 0, b: 0 };
      return {
        type: effect.type,
        color: { ...rgb, a: 0.25 },
        offset: effect.offset || { x: 0, y: 4 },
        radius: effect.radius || 4,
        spread: effect.spread || 0,
        visible: true,
        blendMode: 'NORMAL' as BlendMode
      } as DropShadowEffect | InnerShadowEffect;
    } else {
      return {
        type: effect.type,
        radius: effect.radius || 4,
        visible: true
      } as BlurEffect;
    }
  });

  (node as BlendMixin).effects = figmaEffects;

  return { success: true };
}

// ============ Layout Commands ============

async function resizeNode(params: { node_id: string; width: number; height: number }) {
  const node = await getNode(params.node_id);
  if (!('resize' in node)) {
    throw new Error('Node cannot be resized');
  }

  (node as LayoutMixin).resize(params.width, params.height);

  return { success: true };
}

async function moveNode(params: { node_id: string; x: number; y: number }) {
  const node = await getNode(params.node_id);

  node.x = params.x;
  node.y = params.y;

  return { success: true };
}

async function appendChild(params: { parent_id: string; child_id: string }) {
  const parent = await getNode(params.parent_id);
  const child = await getNode(params.child_id);

  if (!('appendChild' in parent)) {
    throw new Error('Parent cannot have children');
  }

  (parent as ChildrenMixin).appendChild(child);

  return { success: true };
}

async function removeNode(params: { node_id: string }) {
  const node = await getNode(params.node_id);
  node.remove();
  nodeRegistry.delete(params.node_id);

  return { success: true };
}

// ============ Document Commands ============

function getSelection() {
  return {
    nodes: figma.currentPage.selection.map(node => ({
      id: node.id,
      name: node.name,
      type: node.type
    }))
  };
}

function getDocumentInfo() {
  return {
    name: figma.root.name,
    currentPage: {
      id: figma.currentPage.id,
      name: figma.currentPage.name
    },
    pages: figma.root.children.map(page => ({
      id: page.id,
      name: page.name
    }))
  };
}

// ============ Component Commands ============

async function listComponents(params: { page_id?: string }) {
  const components: Array<{
    id: string;
    name: string;
    description: string;
    type: 'COMPONENT' | 'COMPONENT_SET';
    width: number;
    height: number;
    page: string;
    variants?: string[];
  }> = [];

  // Determine which pages to search
  const pagesToSearch = params.page_id
    ? [await figma.getNodeByIdAsync(params.page_id) as PageNode].filter(Boolean)
    : figma.root.children;

  for (const page of pagesToSearch) {
    if (page.type !== 'PAGE') continue;

    // Find all components and component sets in the page
    const foundComponents = page.findAll(node =>
      node.type === 'COMPONENT' || node.type === 'COMPONENT_SET'
    );

    for (const comp of foundComponents) {
      if (comp.type === 'COMPONENT') {
        const component = comp as ComponentNode;
        // Skip components that are part of a component set (variants)
        if (component.parent?.type === 'COMPONENT_SET') continue;

        components.push({
          id: component.id,
          name: component.name,
          description: component.description || '',
          type: 'COMPONENT',
          width: component.width,
          height: component.height,
          page: page.name
        });
      } else if (comp.type === 'COMPONENT_SET') {
        const componentSet = comp as ComponentSetNode;
        components.push({
          id: componentSet.id,
          name: componentSet.name,
          description: componentSet.description || '',
          type: 'COMPONENT_SET',
          width: componentSet.width,
          height: componentSet.height,
          page: page.name,
          variants: componentSet.children.map(v => v.name)
        });
      }
    }
  }

  return { components };
}

async function createInstance(params: {
  component_id: string;
  x: number;
  y: number;
  parent_id?: string;
}) {
  const componentNode = await figma.getNodeByIdAsync(params.component_id);

  if (!componentNode) {
    throw new Error(`Component not found: ${params.component_id}`);
  }

  let instance: InstanceNode;

  if (componentNode.type === 'COMPONENT') {
    instance = (componentNode as ComponentNode).createInstance();
  } else if (componentNode.type === 'COMPONENT_SET') {
    // For component sets, create instance of the default variant (first child)
    const componentSet = componentNode as ComponentSetNode;
    const defaultVariant = componentSet.defaultVariant || componentSet.children[0] as ComponentNode;
    instance = defaultVariant.createInstance();
  } else {
    throw new Error(`Node is not a component: ${componentNode.type}`);
  }

  instance.x = params.x;
  instance.y = params.y;

  await addToParent(instance, params.parent_id);
  nodeRegistry.set(instance.id, instance);

  // Scroll to the created instance
  figma.viewport.scrollAndZoomIntoView([instance]);

  return {
    id: instance.id,
    name: instance.name,
    mainComponent: {
      id: instance.mainComponent?.id,
      name: instance.mainComponent?.name
    }
  };
}

async function setInstanceProperties(params: {
  node_id: string;
  properties: Record<string, string | boolean | number>;
}) {
  const node = await getNode(params.node_id);

  if (node.type !== 'INSTANCE') {
    throw new Error('Node is not a component instance');
  }

  const instance = node as InstanceNode;

  // Get component properties
  const componentProperties = instance.componentProperties;

  for (const [propName, propValue] of Object.entries(params.properties)) {
    if (propName in componentProperties) {
      const prop = componentProperties[propName];

      if (prop.type === 'VARIANT') {
        // For variant properties, we need to swap to a different variant
        instance.setProperties({ [propName]: propValue as string });
      } else if (prop.type === 'BOOLEAN') {
        instance.setProperties({ [propName]: propValue as boolean });
      } else if (prop.type === 'TEXT') {
        instance.setProperties({ [propName]: propValue as string });
      } else if (prop.type === 'INSTANCE_SWAP') {
        // For instance swap, propValue should be a component ID
        const swapComponent = await figma.getNodeByIdAsync(propValue as string);
        if (swapComponent && swapComponent.type === 'COMPONENT') {
          instance.setProperties({ [propName]: (swapComponent as ComponentNode).id });
        }
      }
    }
  }

  return {
    success: true,
    properties: instance.componentProperties
  };
}

async function swapInstance(params: {
  node_id: string;
  new_component_id: string;
}) {
  const node = await getNode(params.node_id);

  if (node.type !== 'INSTANCE') {
    throw new Error('Node is not a component instance');
  }

  const instance = node as InstanceNode;
  const newComponent = await figma.getNodeByIdAsync(params.new_component_id);

  if (!newComponent) {
    throw new Error(`Component not found: ${params.new_component_id}`);
  }

  if (newComponent.type === 'COMPONENT') {
    instance.swapComponent(newComponent as ComponentNode);
  } else if (newComponent.type === 'COMPONENT_SET') {
    // Swap to default variant of the component set
    const componentSet = newComponent as ComponentSetNode;
    const defaultVariant = componentSet.defaultVariant || componentSet.children[0] as ComponentNode;
    instance.swapComponent(defaultVariant);
  } else {
    throw new Error(`Node is not a component: ${newComponent.type}`);
  }

  return {
    success: true,
    newMainComponent: {
      id: instance.mainComponent?.id,
      name: instance.mainComponent?.name
    }
  };
}

async function detachInstance(params: { node_id: string }) {
  const node = await getNode(params.node_id);

  if (node.type !== 'INSTANCE') {
    throw new Error('Node is not a component instance');
  }

  const instance = node as InstanceNode;
  const detachedFrame = instance.detachInstance();

  nodeRegistry.set(detachedFrame.id, detachedFrame);
  nodeRegistry.delete(params.node_id);

  return {
    id: detachedFrame.id,
    name: detachedFrame.name,
    type: detachedFrame.type
  };
}
