import { useState, useEffect, useRef } from "react";

/* ================= TYPES ================= */

type NodeType = {
  id: string;
  label: string;
  hasChildren?: boolean;
  children?: NodeType[];
  parentPath?: string[];
};

/* ================= MOCK ASYNC API ================= */

const fakeAPI = async (id: string): Promise<NodeType[]> => {
  await new Promise((r) => setTimeout(r, 600));

  const db: Record<string, NodeType[]> = {
    "1": [
      { id: "2", label: "Maharashtra", hasChildren: true },
      { id: "5", label: "Karnataka", hasChildren: true },
    ],
    "2": [
      { id: "3", label: "Pune" },
      { id: "4", label: "Mumbai" },
    ],
    "5": [{ id: "6", label: "Bangalore" }],
  };

  return db[id] || [];
};

const root: NodeType[] = [
  { id: "1", label: "India", hasChildren: true },
];

/* ================= APP ================= */

export default function App() {
  const [tree, setTree] = useState<NodeType[]>(root);
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState<Set<string>>(new Set());
  const [search, setSearch] = useState("");
  const focusIndex = useRef(0);

  /* ---------- LOAD CHILDREN ---------- */

  const loadChildren = async (node: NodeType) => {
    if (node.children) return;

    setLoading((l) => new Set(l).add(node.id));

    const children = await fakeAPI(node.id);

    const attach = (nodes: NodeType[]): NodeType[] =>
      nodes.map((n) =>
        n.id === node.id
          ? { ...n, children }
          : {
              ...n,
              children: n.children ? attach(n.children) : undefined,
            }
      );

    setTree((prev) => attach(prev));

    setLoading((l) => {
      const copy = new Set(l);
      copy.delete(node.id);
      return copy;
    });
  };

  /* ---------- HELPERS ---------- */

  const getAllIds = (node: NodeType): string[] => {
    let ids = [node.id];
    node.children?.forEach((c) => {
      ids = ids.concat(getAllIds(c));
    });
    return ids;
  };

  const toggleNode = (node: NodeType, checked: boolean) => {
    const newSet = new Set(selected);

    getAllIds(node).forEach((id) =>
      checked ? newSet.add(id) : newSet.delete(id)
    );

    setSelected(newSet);
  };

  /* ---------- SEARCH ---------- */

  const filterTree = (nodes: NodeType[], path: string[] = []): NodeType[] =>
    nodes
      .map((node) => {
        const newPath = [...path, node.label];

        const match = node.label
          .toLowerCase()
          .includes(search.toLowerCase());

        const children = node.children
          ? filterTree(node.children, newPath)
          : [];

        if (match || children.length)
          return {
            ...node,
            parentPath: newPath,
            children,
          };

        return null;
      })
      .filter(Boolean) as NodeType[];

  const visibleTree = search ? filterTree(tree) : tree;

  /* ================= TREE NODE ================= */

  const TreeNode = ({ node, depth = 0 }: any) => {
    const [open, setOpen] = useState(true);
    const checkboxRef = useRef<HTMLInputElement>(null);

    const childIds =
      node.children?.flatMap(getAllIds) || [];

    const checked = selected.has(node.id);

    const someSelected = childIds.some((id) =>
      selected.has(id)
    );

    const allSelected =
      childIds.length > 0 &&
      childIds.every((id) => selected.has(id));

    const indeterminate = someSelected && !allSelected;

    useEffect(() => {
      if (checkboxRef.current)
        checkboxRef.current.indeterminate = indeterminate;
    }, [indeterminate]);

    const handleExpand = async () => {
      setOpen(!open);
      if (!node.children && node.hasChildren)
        await loadChildren(node);
    };

    return (
      <div style={{ marginLeft: depth * 18 }}>
        <div className="node" tabIndex={0}>
          {node.hasChildren && (
            <span className="arrow" onClick={handleExpand}>
              {open ? "▼" : "▶"}
            </span>
          )}

          <input
            ref={checkboxRef}
            type="checkbox"
            checked={checked}
            onChange={(e) =>
              toggleNode(node, e.target.checked)
            }
          />

          <span>{node.label}</span>

          {loading.has(node.id) && <span>⏳</span>}

          {search && node.parentPath && (
            <small className="path">
              {node.parentPath.join(" > ")}
            </small>
          )}
        </div>

        {open &&
          node.children?.map((c: any) => (
            <TreeNode
              key={c.id}
              node={c}
              depth={depth + 1}
            />
          ))}
      </div>
    );
  };

  /* ================= KEYBOARD NAV ================= */

  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === "ArrowDown") focusIndex.current++;
      if (e.key === "ArrowUp") focusIndex.current--;
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  /* ================= UI ================= */

  return (
    <div className="container">
      <h2>🌍 Select Location</h2>

      <input
        className="search"
        placeholder="Search location..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />

      {visibleTree.map((node) => (
        <TreeNode key={node.id} node={node} />
      ))}

      <style>{`
        body{
          background:#0f172a;
          color:white;
        }

        .container{
          width:420px;
          margin:60px auto;
          padding:24px;
          border-radius:14px;
          background:#1e293b;
          font-family:Inter,sans-serif;
          box-shadow:0 10px 30px rgba(0,0,0,0.4);
        }

        .search{
          width:100%;
          padding:8px;
          margin-bottom:14px;
          border-radius:8px;
          border:none;
          outline:none;
        }

        .node{
          display:flex;
          align-items:center;
          gap:8px;
          padding:4px;
        }

        .node:hover{
          background:#33415555;
          border-radius:6px;
        }

        .arrow{
          cursor:pointer;
          width:16px;
        }

        input[type="checkbox"]{
          accent-color:#22c55e;
        }

        .path{
          margin-left:6px;
          opacity:0.6;
          font-size:11px;
        }
      `}</style>
    </div>
  );
}