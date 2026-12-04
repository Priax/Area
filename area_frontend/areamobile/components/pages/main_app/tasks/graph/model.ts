import type {Template} from '../templates';

export type NodeKind = 'action' | 'reaction';

export type GraphNode = {
  id: string;
  kind: NodeKind;
  template: Template | null;
};

export type GraphEdge = {
  id: string;
  from: string;
  to: string;
};

export type Point = {x: number; y: number};

export const NODE_WIDTH = 190;
export const NODE_HEIGHT = 76;
export const MIN_SCALE = 0.4;
export const MAX_SCALE = 2.5;

export function canConnect(
  nodes: GraphNode[],
  edges: GraphEdge[],
  from: string,
  to: string,
) {
  const target = nodes.find(node => node.id === to);
  if (from === to || !target || target.kind !== 'reaction') {
    return false;
  }
  if (edges.some(edge => edge.from === from && edge.to === to)) {
    return false;
  }
  const seen = new Set<string>();
  const stack = [to];
  while (stack.length > 0) {
    const current = stack.pop()!;
    if (current === from) {
      return false;
    }
    if (!seen.has(current)) {
      seen.add(current);
      edges
        .filter(edge => edge.from === current)
        .forEach(edge => stack.push(edge.to));
    }
  }
  return true;
}

export function orderedReactions(
  nodes: GraphNode[],
  edges: GraphEdge[],
): GraphNode[] {
  const action = nodes.find(node => node.kind === 'action');
  if (!action) {
    return [];
  }
  const result: GraphNode[] = [];
  const visited = new Set<string>();
  const visit = (id: string) => {
    if (visited.has(id)) {
      return;
    }
    visited.add(id);
    for (const edge of edges.filter(e => e.from === id)) {
      const reaction = nodes.find(
        node => node.id === edge.to && node.kind === 'reaction',
      );
      if (reaction && !visited.has(reaction.id)) {
        result.push(reaction);
        visit(reaction.id);
      }
    }
  };
  visit(action.id);
  return result;
}

export type GraphProblem = 'NoAction' | 'EmptyNode' | 'NoLinkedReaction';

export function graphProblem(
  nodes: GraphNode[],
  edges: GraphEdge[],
): GraphProblem | null {
  const action = nodes.find(node => node.kind === 'action');
  if (!action?.template) {
    return 'NoAction';
  }
  const reactions = orderedReactions(nodes, edges);
  if (reactions.length === 0) {
    return 'NoLinkedReaction';
  }
  if (reactions.some(node => !node.template)) {
    return 'EmptyNode';
  }
  return null;
}

export type View = {x: number; y: number; scale: number};
const IDENTITY: View = {x: 0, y: 0, scale: 1};

export function edgePath(
  from: Point,
  to: Point,
  view: View = IDENTITY,
): string {
  'worklet';
  const x1 = from.x + NODE_WIDTH;
  const y1 = from.y + NODE_HEIGHT / 2;
  const x2 = to.x;
  const y2 = to.y + NODE_HEIGHT / 2;
  const bend = Math.max(40, Math.abs(x2 - x1) / 2);
  const px = (x: number) => x * view.scale + view.x;
  const py = (y: number) => y * view.scale + view.y;
  return `M ${px(x1)} ${py(y1)} C ${px(x1 + bend)} ${py(y1)}, ${px(x2 - bend)} ${py(y2)}, ${px(x2)} ${py(y2)}`;
}

export function edgeMiddle(from: Point, to: Point): Point {
  'worklet';
  return {
    x: (from.x + NODE_WIDTH + to.x) / 2,
    y: (from.y + to.y) / 2 + NODE_HEIGHT / 2,
  };
}

export function zoomAround(
  focal: Point,
  translate: Point,
  scale: number,
  nextScale: number,
): Point {
  'worklet';
  const ratio = nextScale / scale;
  return {
    x: focal.x - (focal.x - translate.x) * ratio,
    y: focal.y - (focal.y - translate.y) * ratio,
  };
}

export function clampScale(scale: number): number {
  'worklet';
  return Math.min(MAX_SCALE, Math.max(MIN_SCALE, scale));
}

export function nodeAt(
  positions: Record<string, Point>,
  point: Point,
  exclude?: string,
): string | null {
  const ids = Object.keys(positions).reverse();
  for (const id of ids) {
    const p = positions[id];
    if (
      id !== exclude &&
      point.x >= p.x &&
      point.x <= p.x + NODE_WIDTH &&
      point.y >= p.y &&
      point.y <= p.y + NODE_HEIGHT
    ) {
      return id;
    }
  }
  return null;
}

export type GraphLayout = {
  nodes: GraphNode[];
  edges: GraphEdge[];
  positions: Record<string, Point>;
};

export function chainLayout(
  action: Template | null,
  reactions: Template[],
): GraphLayout {
  const nodes: GraphNode[] = [
    {id: 'action', kind: 'action', template: action},
    ...reactions.map((template, i) => ({
      id: `r${i}`,
      kind: 'reaction' as const,
      template,
    })),
  ];
  const positions: Record<string, Point> = {};
  nodes.forEach((node, i) => {
    positions[node.id] = {
      x: 12 + (i % 2) * (NODE_WIDTH + 10),
      y: 120 + i * (NODE_HEIGHT + 50),
    };
  });
  const edges = nodes.slice(1).map((node, i) => ({
    id: `e${i}`,
    from: nodes[i].id,
    to: node.id,
  }));
  return {nodes, edges, positions};
}
