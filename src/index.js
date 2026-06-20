export class WaitMapCycleError extends Error {
  constructor(cyclePath) {
    super(`waitmap cycle detected: ${cyclePath.join(' -> ')}`);
    this.name = 'WaitMapCycleError';
    this.cyclePath = cyclePath;
  }
}

export function createStarterConfig(name = 'starter-app') {
  return {
    framework: 'waitmap: Explicit waiting-relationship micro-framework',
    name,
    plugins: [],
    examples: ['basic-app'],
  };
}

export function createWaitMap(definition = {}) {
  const nodes = new Map();
  const entries = Array.isArray(definition.nodes)
    ? definition.nodes
    : Object.entries(definition.nodes || {}).map(([id, value]) => ({ id, ...value }));

  for (const entry of entries) {
    const id = normalizeNodeId(entry.id || entry.name);
    if (nodes.has(id)) {
      throw new Error(`duplicate waitmap node: ${id}`);
    }
    nodes.set(id, {
      id,
      waitFor: toIdList(entry.waitFor),
      run: typeof entry.run === 'function' ? entry.run : async () => entry.value ?? id,
    });
  }

  return { name: definition.name || 'waitmap', nodes };
}

export function validateWaitMap(waitMap) {
  const map = ensureWaitMap(waitMap);
  const nodeIds = new Set(map.nodes.keys());
  const trace = [];

  for (const node of map.nodes.values()) {
    for (const dependency of node.waitFor) {
      if (!nodeIds.has(dependency)) {
        throw new Error(`node ${node.id} waits for unknown node: ${dependency}`);
      }
      trace.push(`${node.id} blocked by ${dependency}`);
    }
  }

  const cyclePath = findCycle(map);
  if (cyclePath) {
    throw new WaitMapCycleError(cyclePath);
  }

  return {
    ok: true,
    nodeCount: map.nodes.size,
    trace,
  };
}

export async function runWaitMap(waitMap, options = {}) {
  const map = ensureWaitMap(waitMap);
  const validation = validateWaitMap(map);
  const completed = new Map();
  const pending = new Set(map.nodes.keys());
  const trace = [`validate ok: ${validation.nodeCount} nodes`];
  let wave = 0;

  while (pending.size > 0) {
    const ready = [...pending].filter((id) =>
      map.nodes.get(id).waitFor.every((dependency) => completed.has(dependency))
    );

    if (ready.length === 0) {
      throw new Error(`waitmap stalled with pending nodes: ${[...pending].join(', ')}`);
    }

    wave += 1;
    trace.push(`wave ${wave} ready: ${ready.join(', ')}`);

    const results = await Promise.all(
      ready.map(async (id) => {
        const node = map.nodes.get(id);
        trace.push(`start ${id}`);
        const result = await node.run({
          id,
          completed: Object.fromEntries(completed),
          signal: options.signal,
        });
        trace.push(`complete ${id}`);
        return [id, result];
      })
    );

    for (const [id, result] of results) {
      pending.delete(id);
      completed.set(id, result);
    }
  }

  return {
    name: map.name,
    results: Object.fromEntries(completed),
    trace,
  };
}

function ensureWaitMap(value) {
  if (!value || !(value.nodes instanceof Map)) {
    return createWaitMap(value);
  }
  return value;
}

function normalizeNodeId(value) {
  const id = String(value || '').trim();
  if (!id) {
    throw new Error('waitmap node id must be non-empty');
  }
  return id;
}

function toIdList(value) {
  if (value == null) return [];
  const items = Array.isArray(value) ? value : [value];
  return items.map(normalizeNodeId);
}

function findCycle(waitMap) {
  const visiting = new Set();
  const visited = new Set();
  const stack = [];

  function visit(id) {
    if (visiting.has(id)) {
      const start = stack.indexOf(id);
      return [...stack.slice(start), id];
    }
    if (visited.has(id)) return null;

    visiting.add(id);
    stack.push(id);
    for (const dependency of waitMap.nodes.get(id).waitFor) {
      const cycle = visit(dependency);
      if (cycle) return cycle;
    }
    stack.pop();
    visiting.delete(id);
    visited.add(id);
    return null;
  }

  for (const id of waitMap.nodes.keys()) {
    const cycle = visit(id);
    if (cycle) return cycle;
  }
  return null;
}
