// turns the flat list from the backend into a tree: each category gets a "children" list
export function buildTree(categories) {
  const byId = {};
  categories.forEach((c) => {
    byId[c._id] = { ...c, children: [] };
  });

  const roots = [];
  Object.values(byId).forEach((c) => {
    const parent = c.parentCategory && byId[c.parentCategory];
    if (parent) parent.children.push(c);
    else roots.push(c);
  });

  const sortByName = (list) => {
    list.sort((a, b) => a.name.localeCompare(b.name));
    list.forEach((c) => sortByName(c.children));
  };
  sortByName(roots);
  return roots;
}

// turns the tree back into a list with a depth number, used for dropdown options
export function flattenTree(nodes, depth = 0, result = []) {
  nodes.forEach((node) => {
    result.push({ node, depth });
    flattenTree(node.children, depth + 1, result);
  });
  return result;
}

// a category's id plus the ids of everything under it
export function getDescendantIds(categories, id) {
  const ids = new Set([id]);
  let added = true;
  while (added) {
    added = false;
    categories.forEach((c) => {
      if (c.parentCategory && ids.has(c.parentCategory) && !ids.has(c._id)) {
        ids.add(c._id);
        added = true;
      }
    });
  }
  return ids;
}