import { useState } from 'react';

function CategoryTree({ nodes, selectedId, onSelect, renderExtra }) {
  return (
    <ul className="tree">
      {nodes.map((node) => (
        <TreeNode key={node._id} node={node} selectedId={selectedId} onSelect={onSelect} renderExtra={renderExtra} />
      ))}
    </ul>
  );
}

function TreeNode({ node, selectedId, onSelect, renderExtra }) {
  const [open, setOpen] = useState(true);
  const hasChildren = node.children.length > 0;

  return (
    <li>
      <div className={`tree-row ${selectedId === node._id ? 'selected' : ''}`}>
        <button type="button" className="link-btn tree-toggle" onClick={() => setOpen(!open)} disabled={!hasChildren}>
          {hasChildren ? (open ? '▾' : '▸') : '•'}
        </button>
        <button type="button" className="link-btn tree-name" onClick={() => onSelect?.(node._id)}>
          {node.name}
        </button>
        <span className="badge">{node.type}</span>
        {renderExtra && renderExtra(node)}
      </div>

      {hasChildren && open && (
        <CategoryTree nodes={node.children} selectedId={selectedId} onSelect={onSelect} renderExtra={renderExtra} />
      )}
    </li>
  );
}

export default CategoryTree;