export function createVocab(data) {
  const cache = new Map();
  const ancestors = (type) => {
    if (cache.has(type)) return cache.get(type);
    const set = new Set([type]);
    cache.set(type, set);
    for (const p of data.classes[type]?.p ?? []) for (const a of ancestors(p)) set.add(a);
    return set;
  };
  const isA = (type, parent) => ancestors(type).has(parent);
  const allows = (prop, types) => (data.props[prop]?.d ?? []).some((d) => types.some((t) => isA(t, d)));
  return {
    data, ancestors, isA, allows,
    propertiesFor: (types) => Object.keys(data.props).filter((p) => !data.props[p].s && allows(p, types)).sort(),
    isEnum: (type) => isA(type, 'Enumeration'),
    enumValues: (type) => Object.keys(data.members).filter((m) => data.members[m].some((t) => isA(t, type))).sort(),
    subtypes: (type) => Object.keys(data.classes).filter((c) => isA(c, type) && !data.classes[c].s).sort(),
    isDatatype: (type) => data.datatypes.includes(type),
  };
}
