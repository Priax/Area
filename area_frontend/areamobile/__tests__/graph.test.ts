import {
  canConnect,
  clampScale,
  graphProblem,
  orderedReactions,
  zoomAround,
  type GraphEdge,
  type GraphNode,
  edgePath,
  nodeAt,
  chainLayout,
  NODE_WIDTH,
} from '@/components/pages/main_app/tasks/graph/model';

const template = {title: 't', service: 'S', values: [], variables: []};
const node = (
  id: string,
  kind: GraphNode['kind'],
  filled = true,
): GraphNode => ({
  id,
  kind,
  template: filled ? template : null,
});
const edge = (from: string, to: string): GraphEdge => ({
  id: `${from}-${to}`,
  from,
  to,
});

describe('graphe de tâche', () => {
  const nodes = [
    node('a', 'action'),
    node('r1', 'reaction'),
    node('r2', 'reaction'),
  ];

  it('ordonne les réactions en suivant les liens depuis l’action', () => {
    const edges = [edge('a', 'r2'), edge('r2', 'r1')];
    expect(orderedReactions(nodes, edges).map(n => n.id)).toEqual(['r2', 'r1']);
  });

  it('ignore les réactions qui ne sont pas reliées', () => {
    expect(orderedReactions(nodes, [edge('a', 'r1')]).map(n => n.id)).toEqual([
      'r1',
    ]);
  });

  it('refuse les liens vers soi, vers l’action, en double ou en boucle', () => {
    const edges = [edge('a', 'r1'), edge('r1', 'r2')];
    expect(canConnect(nodes, edges, 'r1', 'r1')).toBe(false);
    expect(canConnect(nodes, edges, 'r1', 'a')).toBe(false);
    expect(canConnect(nodes, edges, 'a', 'r1')).toBe(false);
    expect(canConnect(nodes, edges, 'r2', 'r1')).toBe(false);
    expect(canConnect(nodes, edges, 'a', 'r2')).toBe(true);
  });

  it('signale ce qui empêche d’enregistrer', () => {
    expect(graphProblem([node('a', 'action', false)], [])).toBe('NoAction');
    expect(graphProblem(nodes, [])).toBe('NoLinkedReaction');
    expect(
      graphProblem(
        [node('a', 'action'), node('r', 'reaction', false)],
        [edge('a', 'r')],
      ),
    ).toBe('EmptyNode');
    expect(graphProblem(nodes, [edge('a', 'r1')])).toBeNull();
  });

  it('zoome autour du point pincé et borne l’échelle', () => {
    expect(zoomAround({x: 100, y: 100}, {x: 0, y: 0}, 1, 2)).toEqual({
      x: -100,
      y: -100,
    });
    expect(clampScale(10)).toBe(2.5);
    expect(clampScale(0.01)).toBe(0.4);
  });
});

it('edgePath applique la vue du canevas aux points de la courbe', () => {
  const from = {x: 0, y: 0};
  const to = {x: 400, y: 100};
  const plain = edgePath(from, to);
  const moved = edgePath(from, to, {x: 10, y: 20, scale: 2});
  const numbers = (path: string) => path.match(/-?\d+(\.\d+)?/g)!.map(Number);
  const expected = numbers(plain).map((value, i) =>
    i % 2 === 0 ? value * 2 + 10 : value * 2 + 20,
  );
  expect(numbers(moved)).toEqual(expected);
});

it('nodeAt trouve le nœud sous le doigt, sauf celui de départ', () => {
  const positions = {a: {x: 0, y: 0}, b: {x: 300, y: 0}};
  expect(nodeAt(positions, {x: 310, y: 10})).toBe('b');
  expect(nodeAt(positions, {x: NODE_WIDTH + 50, y: 10})).toBeNull();
  expect(nodeAt(positions, {x: 10, y: 10}, 'a')).toBeNull();
});

it('chainLayout relie action et réactions dans leur ordre', () => {
  const r1 = {...template, title: 'r1'};
  const r2 = {...template, title: 'r2'};
  const layout = chainLayout(template, [r1, r2]);
  expect(
    orderedReactions(layout.nodes, layout.edges).map(n => n.template),
  ).toEqual([r1, r2]);
  expect(graphProblem(layout.nodes, layout.edges)).toBeNull();
  expect(Object.keys(layout.positions)).toHaveLength(3);
  expect(layout.positions.r0.x).toBeGreaterThan(
    layout.positions.action.x + NODE_WIDTH,
  );
});
