import TreeNode from "./TreeNode";
import { treeData } from "../../data/treeData";

export default function Tree() {
  return (
    <div>
      {treeData.map((node) => (
        <TreeNode key={node.id} node={node} />
      ))}
    </div>
  );
}