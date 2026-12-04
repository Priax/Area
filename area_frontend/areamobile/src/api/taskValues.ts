export type TaskValues = {
  title: string;
  name: string;
  params: [string, string][];
};

const META_KEYS = ['Action', 'Reaction', 'actionName'];

export function parseTaskValues(raw: string): TaskValues {
  let values: Record<string, unknown> = {};
  try {
    const parsed = JSON.parse(raw);
    if (parsed && typeof parsed === 'object') {
      values = parsed;
    }
  } catch {}
  const text = (v: unknown) => (v === undefined || v === null ? '' : String(v));
  return {
    title: text(values.Action ?? values.Reaction),
    name: text(values.actionName),
    params: Object.entries(values)
      .filter(([key]) => !META_KEYS.includes(key))
      .map(([key, value]) => [key, text(value)]),
  };
}
