import { useState } from 'react';

//hena ba ehna benersem el tree

function CategoryTree({ nodes, selectedId, onSelect, renderExtra, startOpen = true }) { //it takes el tree and draws one Treenode per category
  return (
    <ul className="tree">
      {nodes.map((node) => (
        <TreeNode
          key={node._id}
          node={node}
          selectedId={selectedId} //which row to highlight
          onSelect={onSelect} //what happens when a name is clicked dih haga kol page decides 
          renderExtra={renderExtra}
          startOpen={startOpen}
        />
      ))}
    </ul>
  );
}

function TreeNode({ node, selectedId, onSelect, renderExtra, startOpen }) { //dah keda one row
  const [open, setOpen] = useState(startOpen);
  const hasChildren = node.children.length > 0;

  return ( //kol row aando ts  own open memory so you can open one branch mengher ma teftah the otehrs
    <li>
      <div className={`tree-row ${selectedId === node._id ? 'selected' : ''}`}>
        <button type="button" className="link-btn tree-toggle" onClick={() => setOpen(!open)} disabled={!hasChildren}> 
          {hasChildren ? (open ? '▾' : '▸') : '•'} 
        </button>
        <button type="button" className="link-btn tree-name" onClick={() => onSelect?.(node._id)}>
          {node.name}
        </button>
        {renderExtra && renderExtra(node)}
      </div>

      {hasChildren && open && ( // part el recursion law el row has children and is open  it draws another CategoryTree gowa nafso l el children
      // thats how it supports ay depth possible (System ,University,Faculty,Major,Year) mengher ma nekteb code l mol level
        <CategoryTree
          nodes={node.children}
          selectedId={selectedId}
          onSelect={onSelect}
          renderExtra={renderExtra}
          startOpen={startOpen}
        />
      )}
    </li>
  );
}

export default CategoryTree;