// turns the flat list from the backend into a tree: each category gets a "children" list
//we need this file aashan el backend sbeyebaat categories as a flat list, where each one just points to its parent
// w ehna aayzeen shaklohom yekoon tree like and we do this by putting each one inside its parent
export function buildTree(categories) {
  const byId = {}; //making a category table by id and give each category an empty children list
  categories.forEach((c) => {
    byId[c._id] = { ...c, children: [] };
  });

  const roots = [];
  Object.values(byId).forEach((c) => {  // l kol category find its parent law aando put it in the childrens list and if not
    //yeb2a its a top level category el root 
    const parent = c.parentCategory && byId[c.parentCategory];
    if (parent) parent.children.push(c);
    else roots.push(c);
  });

  const sortByName = (list) => {
    list.sort((a, b) => a.name.localeCompare(b.name)); //sort alphabetically and do the same for each level of children
    //hena its calling itself , dah recursion
    list.forEach((c) => sortByName(c.children));
  };
  sortByName(roots);
  return roots;
}

// it does the opposite hena men tree to list
// but remembers how deep each one is (depth). This is used for dropdowns, so options can be indented under their parents.
export function flattenTree(nodes, depth = 0, result = []) {
  nodes.forEach((node) => {
    result.push({ node, depth });
    flattenTree(node.children, depth + 1, result);
  });
  return result;
}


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

//It collects a category plus everything under it. It starts with the category,
// then keeps adding any category whose parent is already in the set, and repeats until nothing new is added. It's used in two places
//Browse filter: picking "GUC" also shows courses in GUC → Engineering.
//The edit form: so you can't move a category under its own child.
//A Set is a list with no duplicates, and .has() checks quickly whether something is in it.