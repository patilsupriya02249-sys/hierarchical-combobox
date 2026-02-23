import { TreeNodeType } from "../models/tree.types";

export const treeData: TreeNodeType[] = [
  {
    id: "1",
    label: "India",
    children: [
      {
        id: "2",
        label: "Maharashtra",
        children: [
          { id: "3", label: "Pune" },
          { id: "4", label: "Mumbai" },
        ],
      },
      {
        id: "5",
        label: "Karnataka",
        children: [{ id: "6", label: "Bangalore" }],
      },
    ],
  },
];