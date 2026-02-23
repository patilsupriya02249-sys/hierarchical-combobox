import { useState } from "react";
import { TreeNodeType } from "../../models/tree.types";

type Props = {
  node: TreeNodeType;
};

export default function TreeNode({ node }: Props) {
  const [expanded, setExpanded] = useState(false);

  const hasChildren = node.children && node.children.length > 0;

  return (
    <div style={{ marginLeft: "20px", fontFamily: "sans-serif" }}>
      
      <div
        style={{
          cursor: hasChildren ? "pointer" : "default",
          userSelect: "none",
          fontSize: "18px",
          padding: "4px",
        }}
        onClick={() => hasChildren && setExpanded(!expanded)}
      >
        {hasChildren ? (expanded ? "▼" : "▶") : "•"} {node.label}
      </div>

      {expanded &&
        node.children?.map((child) => (
          <TreeNode key={child.id} node={child} />
        ))}
    </div>
  );
}