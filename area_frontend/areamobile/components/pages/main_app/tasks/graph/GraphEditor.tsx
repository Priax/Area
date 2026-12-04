import {useEffect, useRef, useState} from 'react';
import {
  ScrollView,
  StyleSheet,
  View,
  type LayoutChangeEvent,
} from 'react-native';
import {Button, Modal, Portal, Text} from 'react-native-paper';
import {useTranslation} from 'react-i18next';
import {
  GestureDetector,
  useCompetingGestures,
  usePanGesture,
  usePinchGesture,
  useSimultaneousGestures,
  useTapGesture,
} from 'react-native-gesture-handler';
import Animated, {
  cancelAnimation,
  Easing,
  interpolateColor,
  ReduceMotion,
  useAnimatedProps,
  useAnimatedStyle,
  useSharedValue,
  withRepeat,
  withSpring,
  withTiming,
  ZoomIn,
  ZoomOut,
  type SharedValue,
} from 'react-native-reanimated';
import {scheduleOnRN} from 'react-native-worklets';
import Svg, {Path} from 'react-native-svg';
import {MaterialDesignIcons} from '@react-native-vector-icons/material-design-icons/static';
import LogoServices from '@/components/icons/logo_services';
import {FlashMessage} from '@/src/components/motion';
import {colors} from '@/src/theme';
import {
  SelectedTemplateCard,
  TemplatePicker,
  withValue,
  type Template,
} from '../templates';
import {
  canConnect,
  chainLayout,
  clampScale,
  edgeMiddle,
  edgePath,
  graphProblem,
  NODE_HEIGHT,
  NODE_WIDTH,
  nodeAt,
  orderedReactions,
  zoomAround,
  type GraphEdge,
  type GraphNode,
  type NodeKind,
  type Point,
} from './model';

const CANVAS_SIZE = 3000;
const SYSTEM = ReduceMotion.System;
const KIND_COLOR: Record<NodeKind, string> = {
  action: colors.primary,
  reaction: colors.success,
};

type Positions = SharedValue<Record<string, Point>>;
type LinkDrag = SharedValue<{from: Point; pointer: Point} | null>;

let counter = 0;
const newId = () => `n${Date.now().toString(36)}${counter++}`;

const AnimatedPath = Animated.createAnimatedComponent(Path);

function EdgeLine({
  edge,
  positions,
  dash,
  tx,
  ty,
  scale,
}: {
  edge: GraphEdge;
  positions: Positions;
  dash: SharedValue<number>;
  tx: SharedValue<number>;
  ty: SharedValue<number>;
  scale: SharedValue<number>;
}) {
  const animatedProps = useAnimatedProps(() => {
    const from = positions.value[edge.from];
    const to = positions.value[edge.to];
    const view = {x: tx.value, y: ty.value, scale: scale.value};
    return {
      d: from && to ? edgePath(from, to, view) : '',
      strokeDashoffset: dash.value,
      strokeWidth: 3 * scale.value,
    };
  });
  return (
    <AnimatedPath
      animatedProps={animatedProps}
      stroke={colors.primary}
      strokeDasharray="10 8"
      fill="none"
    />
  );
}

function LinkPreview({
  drag,
  tx,
  ty,
  scale,
}: {
  drag: LinkDrag;
  tx: SharedValue<number>;
  ty: SharedValue<number>;
  scale: SharedValue<number>;
}) {
  const animatedProps = useAnimatedProps(() => {
    const current = drag.value;
    const view = {x: tx.value, y: ty.value, scale: scale.value};
    const target = current && {
      x: current.pointer.x,
      y: current.pointer.y - NODE_HEIGHT / 2,
    };
    return {
      d: current && target ? edgePath(current.from, target, view) : '',
      strokeWidth: 3 * scale.value,
    };
  });
  return (
    <AnimatedPath
      animatedProps={animatedProps}
      stroke={colors.accent}
      strokeLinecap="round"
      fill="none"
    />
  );
}

function EdgeRemoveButton({
  edge,
  positions,
  onRemove,
}: {
  edge: GraphEdge;
  positions: Positions;
  onRemove: (id: string) => void;
}) {
  const style = useAnimatedStyle(() => {
    const from = positions.value[edge.from];
    const to = positions.value[edge.to];
    if (!from || !to) {
      return {opacity: 0};
    }
    const middle = edgeMiddle(from, to);
    return {
      opacity: 1,
      transform: [{translateX: middle.x - 14}, {translateY: middle.y - 14}],
    };
  });
  const tap = useTapGesture({
    runOnJS: true,
    onActivate: () => onRemove(edge.id),
  });
  return (
    <GestureDetector gesture={tap}>
      <Animated.View style={[styles.edgeButton, style]}>
        <Animated.View
          entering={ZoomIn.reduceMotion(SYSTEM)}
          exiting={ZoomOut.reduceMotion(SYSTEM)}
          style={styles.edgeButtonInner}>
          <MaterialDesignIcons name="close" size={16} color="white" />
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

type NodeViewProps = {
  node: GraphNode;
  positions: Positions;
  scale: SharedValue<number>;
  linkDrag: LinkDrag;
  highlight: boolean;
  onTap: (id: string) => void;
  onLinkStart: (id: string) => void;
  onLinkDrop: (id: string, point: Point | null) => void;
};

function NodeView({
  node,
  positions,
  scale,
  linkDrag,
  highlight,
  onTap,
  onLinkStart,
  onLinkDrop,
}: NodeViewProps) {
  const {t} = useTranslation();
  const start = useSharedValue<Point>({x: 0, y: 0});
  const lifted = useSharedValue(0);
  const pulse = useSharedValue(0);

  useEffect(() => {
    pulse.value = highlight
      ? withRepeat(withTiming(1, {duration: 600}), -1, true, undefined, SYSTEM)
      : withTiming(0, {duration: 200});
  }, [highlight, pulse]);

  const pan = usePanGesture({
    minDistance: 8,
    onActivate: () => {
      'worklet';
      start.value = positions.value[node.id] ?? {x: 0, y: 0};
      lifted.value = withSpring(1, {reduceMotion: SYSTEM});
    },
    onUpdate: event => {
      'worklet';
      const max = CANVAS_SIZE - NODE_WIDTH;
      positions.value = {
        ...positions.value,
        [node.id]: {
          x: Math.min(
            max,
            Math.max(0, start.value.x + event.translationX / scale.value),
          ),
          y: Math.min(
            max,
            Math.max(0, start.value.y + event.translationY / scale.value),
          ),
        },
      };
    },
    onFinalize: () => {
      'worklet';
      lifted.value = withSpring(0, {reduceMotion: SYSTEM});
    },
  });
  const link = usePanGesture({
    activateAfterLongPress: 350,
    onActivate: event => {
      'worklet';
      const origin = positions.value[node.id] ?? {x: 0, y: 0};
      const pointer = {x: origin.x + event.x, y: origin.y + event.y};
      start.value = pointer;
      linkDrag.value = {from: origin, pointer};
      lifted.value = withSpring(1, {reduceMotion: SYSTEM});
      scheduleOnRN(onLinkStart, node.id);
    },
    onUpdate: event => {
      'worklet';
      const current = linkDrag.value;
      if (current) {
        linkDrag.value = {
          from: current.from,
          pointer: {
            x: start.value.x + event.translationX / scale.value,
            y: start.value.y + event.translationY / scale.value,
          },
        };
      }
    },
    onDeactivate: event => {
      'worklet';
      const pointer = event.canceled ? null : (linkDrag.value?.pointer ?? null);
      scheduleOnRN(onLinkDrop, node.id, pointer);
    },
    onFinalize: () => {
      'worklet';
      linkDrag.value = null;
      lifted.value = withSpring(0, {reduceMotion: SYSTEM});
    },
  });
  const tap = useTapGesture({runOnJS: true, onActivate: () => onTap(node.id)});
  const gesture = useCompetingGestures(link, pan, tap);

  const positionStyle = useAnimatedStyle(() => {
    const point = positions.value[node.id] ?? {x: 0, y: 0};
    return {
      zIndex: lifted.value > 0 ? 10 : 1,
      elevation: 2 + lifted.value * 8,
      transform: [
        {translateX: point.x},
        {translateY: point.y},
        {scale: 1 + lifted.value * 0.05},
      ],
    };
  });
  const borderStyle = useAnimatedStyle(() => ({
    borderColor: interpolateColor(
      pulse.value,
      [0, 1],
      [KIND_COLOR[node.kind], colors.accent],
    ),
  }));

  return (
    <GestureDetector gesture={gesture}>
      <Animated.View style={[styles.nodePosition, positionStyle]}>
        <Animated.View
          entering={ZoomIn.springify().reduceMotion(SYSTEM)}
          exiting={ZoomOut.duration(150).reduceMotion(SYSTEM)}
          style={[styles.node, borderStyle]}>
          <Text
            style={[styles.kind, {color: KIND_COLOR[node.kind]}]}
            variant="labelSmall">
            {node.kind === 'action' ? t('Action') : t('Reaction')}
          </Text>
          {node.template ? (
            <View style={styles.nodeBody}>
              <LogoServices serviceName={node.template.service} size={28} />
              <Text numberOfLines={2} style={styles.nodeTitle}>
                {node.template.title}
              </Text>
            </View>
          ) : (
            <Text style={styles.placeholder}>{t('TapToChoose')}</Text>
          )}
        </Animated.View>
      </Animated.View>
    </GestureDetector>
  );
}

type Props = {
  templates: {actions: Template[]; reactions: Template[]};
  initial: {action: Template | null; reactions: Template[]};
  disabled: boolean;
  onSubmit: (action: Template, reactions: Template[]) => void;
  onChange?: (action: Template | null, reactions: Template[]) => void;
};

export default function GraphEditor({
  templates,
  initial,
  disabled,
  onSubmit,
  onChange,
}: Props) {
  const {t} = useTranslation();
  const [layout] = useState(() =>
    chainLayout(initial.action, initial.reactions),
  );
  const [nodes, setNodes] = useState<GraphNode[]>(layout.nodes);
  const [edges, setEdges] = useState<GraphEdge[]>(layout.edges);
  const [linkDragging, setLinkDragging] = useState(false);
  const [editing, setEditing] = useState<string | null>(null);
  const [picking, setPicking] = useState(false);
  const [linkFrom, setLinkFrom] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const size = useRef({width: 0, height: 0});

  const positions = useSharedValue<Record<string, Point>>(layout.positions);
  const linkDrag = useSharedValue<{from: Point; pointer: Point} | null>(null);

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;
  useEffect(() => {
    const action = nodes.find(node => node.kind === 'action');
    const linked = orderedReactions(nodes, edges)
      .map(node => node.template)
      .filter((template): template is Template => template !== null);
    onChangeRef.current?.(action?.template ?? null, linked);
  }, [nodes, edges]);
  const tx = useSharedValue(0);
  const ty = useSharedValue(0);
  const scale = useSharedValue(1);
  const dash = useSharedValue(0);

  useEffect(() => {
    dash.value = withRepeat(
      withTiming(-18, {duration: 700, easing: Easing.linear}),
      -1,
      false,
      undefined,
      SYSTEM,
    );
    return () => cancelAnimation(dash);
  }, [dash]);

  const canvasPan = usePanGesture({
    minDistance: 10,
    onUpdate: event => {
      'worklet';
      tx.value += event.changeX;
      ty.value += event.changeY;
    },
  });
  const pinch = usePinchGesture({
    onUpdate: event => {
      'worklet';
      const next = clampScale(scale.value * event.scaleChange);
      const moved = zoomAround(
        {x: event.focalX, y: event.focalY},
        {x: tx.value, y: ty.value},
        scale.value,
        next,
      );
      tx.value = moved.x;
      ty.value = moved.y;
      scale.value = next;
    },
  });
  const canvasGesture = useSimultaneousGestures(canvasPan, pinch);

  const contentStyle = useAnimatedStyle(() => ({
    transform: [
      {translateX: tx.value},
      {translateY: ty.value},
      {scale: scale.value},
    ],
  }));

  const tapRef = useRef<(id: string) => void>(() => {});
  tapRef.current = (id: string) => {
    if (linkFrom) {
      connect(linkFrom, id);
      setLinkFrom(null);
      return;
    }
    setEditing(id);
  };
  const onTap = (id: string) => tapRef.current(id);

  function connect(from: string, to: string) {
    if (canConnect(nodes, edges, from, to)) {
      setEdges(old => [...old, {id: newId(), from, to}]);
    } else {
      setNotice(t('LinkImpossible'));
    }
  }
  const linkStartRef = useRef<(id: string) => void>(() => {});
  linkStartRef.current = (id: string) => {
    setLinkFrom(id);
    setLinkDragging(true);
  };
  const linkDropRef = useRef<(id: string, point: Point | null) => void>(
    () => {},
  );
  linkDropRef.current = (id: string, point: Point | null) => {
    setLinkFrom(null);
    setLinkDragging(false);
    const target = point && nodeAt(positions.value, point, id);
    if (target) {
      connect(id, target);
    }
  };
  const onLinkStart = (id: string) => linkStartRef.current(id);
  const onLinkDrop = (id: string, point: Point | null) =>
    linkDropRef.current(id, point);

  function addNode(kind: NodeKind) {
    const id = newId();
    const {width, height} = size.current;
    const offset = (nodes.length % 5) * 24;
    const center = {
      x: (width / 2 - tx.value) / scale.value - NODE_WIDTH / 2 + offset,
      y: (height / 2 - ty.value) / scale.value - NODE_HEIGHT / 2 + offset,
    };
    positions.value = {
      ...positions.value,
      [id]: {x: Math.max(0, center.x), y: Math.max(0, center.y)},
    };
    setNodes(old => [...old, {id, kind, template: null}]);
    setEditing(id);
  }

  function removeNode(id: string) {
    const rest = {...positions.value};
    delete rest[id];
    positions.value = rest;
    setNodes(old => old.filter(node => node.id !== id));
    setEdges(old => old.filter(edge => edge.from !== id && edge.to !== id));
    setEditing(null);
  }

  function setTemplate(id: string, template: Template | null) {
    setNodes(old =>
      old.map(node => (node.id === id ? {...node, template} : node)),
    );
  }

  function recenter() {
    const config = {duration: 300, reduceMotion: SYSTEM};
    tx.value = withTiming(0, config);
    ty.value = withTiming(0, config);
    scale.value = withTiming(1, config);
  }

  function submit() {
    const problem = graphProblem(nodes, edges);
    const action = nodes.find(node => node.kind === 'action');
    if (problem || !action?.template) {
      setNotice(t(`Graph${problem ?? 'NoAction'}`));
      return;
    }
    const reactions = orderedReactions(nodes, edges).map(
      node => node.template as Template,
    );
    onSubmit(action.template, reactions);
  }

  const editingNode = nodes.find(node => node.id === editing) ?? null;
  const hasAction = nodes.some(node => node.kind === 'action');

  return (
    <View style={styles.root}>
      <GestureDetector gesture={canvasGesture}>
        <View
          style={styles.canvas}
          onLayout={(event: LayoutChangeEvent) => {
            size.current = event.nativeEvent.layout;
          }}>
          <Svg style={StyleSheet.absoluteFill}>
            {edges.map(edge => (
              <EdgeLine
                key={edge.id}
                edge={edge}
                positions={positions}
                dash={dash}
                tx={tx}
                ty={ty}
                scale={scale}
              />
            ))}
            <LinkPreview drag={linkDrag} tx={tx} ty={ty} scale={scale} />
          </Svg>
          <Animated.View
            style={[styles.content, contentStyle]}
            pointerEvents="box-none">
            {nodes.map(node => (
              <NodeView
                key={node.id}
                node={node}
                positions={positions}
                scale={scale}
                linkDrag={linkDrag}
                onLinkStart={onLinkStart}
                onLinkDrop={onLinkDrop}
                highlight={
                  linkFrom !== null &&
                  canConnect(nodes, edges, linkFrom, node.id)
                }
                onTap={onTap}
              />
            ))}
            {edges.map(edge => (
              <EdgeRemoveButton
                key={edge.id}
                edge={edge}
                positions={positions}
                onRemove={id =>
                  setEdges(old => old.filter(item => item.id !== id))
                }
              />
            ))}
          </Animated.View>
        </View>
      </GestureDetector>

      <View style={styles.overlayTop} pointerEvents="box-none">
        {linkFrom ? (
          <Animated.View
            entering={ZoomIn.reduceMotion(SYSTEM)}
            style={styles.hint}>
            <Text style={styles.hintText}>
              {t(linkDragging ? 'LinkDropHint' : 'LinkHint')}
            </Text>
            {!linkDragging && (
              <Button compact onPress={() => setLinkFrom(null)}>
                {t('Cancel')}
              </Button>
            )}
          </Animated.View>
        ) : (
          <Text style={styles.help}>{t('GraphHelp')}</Text>
        )}
        <FlashMessage
          message={notice}
          onHide={() => setNotice(null)}
          style={styles.hint}
        />
      </View>

      <View style={styles.toolbar}>
        <Button
          compact
          icon="plus"
          disabled={hasAction}
          onPress={() => addNode('action')}>
          {t('Action')}
        </Button>
        <Button compact icon="plus" onPress={() => addNode('reaction')}>
          {t('Reaction')}
        </Button>
        <Button compact icon="fit-to-screen-outline" onPress={recenter}>
          {t('Recenter')}
        </Button>
        <Button compact mode="contained" disabled={disabled} onPress={submit}>
          {t('Save')}
        </Button>
      </View>

      <Portal>
        <Modal
          visible={editingNode !== null && !picking}
          onDismiss={() => setEditing(null)}
          contentContainerStyle={styles.modal}>
          {editingNode && (
            <ScrollView contentContainerStyle={styles.modalContent}>
              {editingNode.template ? (
                <SelectedTemplateCard
                  template={editingNode.template}
                  onRemove={() => setTemplate(editingNode.id, null)}
                  onChangeValue={(index, text) =>
                    setTemplate(
                      editingNode.id,
                      editingNode.template &&
                        withValue(editingNode.template, index, text),
                    )
                  }
                />
              ) : (
                <Button
                  mode="contained"
                  icon="format-list-bulleted"
                  onPress={() => setPicking(true)}>
                  {t('ChooseTemplate')}
                </Button>
              )}
              <Button
                icon="vector-polyline"
                onPress={() => {
                  setLinkFrom(editingNode.id);
                  setEditing(null);
                }}>
                {t('LinkToReaction')}
              </Button>
              <Button
                icon="delete"
                textColor={colors.danger}
                onPress={() => removeNode(editingNode.id)}>
                {t('DeleteNode')}
              </Button>
            </ScrollView>
          )}
        </Modal>
        <TemplatePicker
          title={editingNode?.kind === 'action' ? t('Actions') : t('Reactions')}
          visible={picking}
          templates={
            editingNode?.kind === 'action'
              ? templates.actions
              : templates.reactions
          }
          onDismiss={() => setPicking(false)}
          onPick={template =>
            editingNode && setTemplate(editingNode.id, template)
          }
        />
      </Portal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  canvas: {
    flex: 1,
    overflow: 'hidden',
    backgroundColor: '#E4E1EE',
  },
  content: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: CANVAS_SIZE,
    height: CANVAS_SIZE,
    transformOrigin: 'left top',
  },
  nodePosition: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: NODE_WIDTH,
    height: NODE_HEIGHT,
    borderRadius: 18,
    backgroundColor: 'white',
  },
  node: {
    flex: 1,
    borderWidth: 3,
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  kind: {
    fontWeight: 'bold',
    textTransform: 'uppercase',
  },
  nodeBody: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
  },
  nodeTitle: {
    flexShrink: 1,
  },
  placeholder: {
    color: colors.muted,
    marginTop: 8,
  },
  edgeButton: {
    position: 'absolute',
    left: 0,
    top: 0,
    width: 28,
    height: 28,
  },
  edgeButtonInner: {
    flex: 1,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.danger,
  },
  overlayTop: {
    position: 'absolute',
    top: 8,
    left: 8,
    right: 8,
    alignItems: 'center',
    gap: 6,
  },
  help: {
    color: colors.muted,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    backgroundColor: 'white',
    elevation: 3,
  },
  hintText: {
    flexShrink: 1,
  },
  toolbar: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-around',
    paddingVertical: 8,
    backgroundColor: 'white',
  },
  modal: {
    backgroundColor: 'white',
    margin: 20,
    padding: 12,
    borderRadius: 12,
    maxHeight: '80%',
  },
  modalContent: {
    alignItems: 'center',
    gap: 8,
  },
});
