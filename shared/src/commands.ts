// Command definitions for Figma operations

// ============ Frame Commands ============
export interface CreateFrameParams {
  x: number;
  y: number;
  width: number;
  height: number;
  name?: string;
  parent_id?: string;
}

export interface SetAutoLayoutParams {
  node_id: string;
  direction: 'HORIZONTAL' | 'VERTICAL';
  padding?: number;
  gap?: number;
  primary_align?: 'MIN' | 'MAX' | 'CENTER' | 'SPACE_BETWEEN';
  counter_align?: 'MIN' | 'MAX' | 'CENTER';
}

// ============ Shape Commands ============
export interface CreateRectangleParams {
  x: number;
  y: number;
  width: number;
  height: number;
  corner_radius?: number;
  parent_id?: string;
}

export interface CreateEllipseParams {
  x: number;
  y: number;
  width: number;
  height: number;
  parent_id?: string;
}

export interface CreatePolygonParams {
  x: number;
  y: number;
  radius: number;
  sides: number;
  parent_id?: string;
}

export interface CreateStarParams {
  x: number;
  y: number;
  outer_radius: number;
  inner_radius: number;
  points: number;
  parent_id?: string;
}

export interface CreateLineParams {
  x: number;
  y: number;
  length: number;
  rotation?: number;
  stroke_weight?: number;
  parent_id?: string;
}

// ============ Text Commands ============
export interface CreateTextParams {
  x: number;
  y: number;
  content: string;
  font_size?: number;
  font_family?: string;
  font_weight?: string;
  color?: string;
  parent_id?: string;
}

export interface SetTextContentParams {
  node_id: string;
  content: string;
}

export interface SetTextStyleParams {
  node_id: string;
  font_size?: number;
  font_weight?: string;
  color?: string;
  alignment?: 'LEFT' | 'CENTER' | 'RIGHT' | 'JUSTIFIED';
}

// ============ Style Commands ============
export interface SetFillParams {
  node_id: string;
  color: string; // hex color like #FF0000
}

export interface SetStrokeParams {
  node_id: string;
  color: string;
  weight?: number;
  align?: 'CENTER' | 'INSIDE' | 'OUTSIDE';
}

export interface SetCornerRadiusParams {
  node_id: string;
  radius: number;
}

export interface SetOpacityParams {
  node_id: string;
  opacity: number; // 0-1
}

export interface SetEffectsParams {
  node_id: string;
  effects: Array<{
    type: 'DROP_SHADOW' | 'INNER_SHADOW' | 'LAYER_BLUR' | 'BACKGROUND_BLUR';
    color?: string;
    offset?: { x: number; y: number };
    radius?: number;
    spread?: number;
  }>;
}

// ============ Layout Commands ============
export interface ResizeNodeParams {
  node_id: string;
  width: number;
  height: number;
}

export interface MoveNodeParams {
  node_id: string;
  x: number;
  y: number;
}

export interface AppendChildParams {
  parent_id: string;
  child_id: string;
}

export interface RemoveNodeParams {
  node_id: string;
}

// ============ Document Commands ============
export interface GetSelectionParams {}

export interface GetDocumentInfoParams {}

// ============ Command Type Map ============
export type CommandType =
  | 'create_frame'
  | 'create_rectangle'
  | 'create_ellipse'
  | 'create_polygon'
  | 'create_star'
  | 'create_line'
  | 'create_text'
  | 'set_text_content'
  | 'set_text_style'
  | 'set_fill'
  | 'set_stroke'
  | 'set_corner_radius'
  | 'set_opacity'
  | 'set_effects'
  | 'set_auto_layout'
  | 'resize_node'
  | 'move_node'
  | 'append_child'
  | 'remove_node'
  | 'get_selection'
  | 'get_document_info';

export type CommandParams =
  | CreateFrameParams
  | CreateRectangleParams
  | CreateEllipseParams
  | CreatePolygonParams
  | CreateStarParams
  | CreateLineParams
  | CreateTextParams
  | SetTextContentParams
  | SetTextStyleParams
  | SetFillParams
  | SetStrokeParams
  | SetCornerRadiusParams
  | SetOpacityParams
  | SetEffectsParams
  | SetAutoLayoutParams
  | ResizeNodeParams
  | MoveNodeParams
  | AppendChildParams
  | RemoveNodeParams
  | GetSelectionParams
  | GetDocumentInfoParams;
