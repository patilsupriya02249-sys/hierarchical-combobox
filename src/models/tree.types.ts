export type TreeNode={
    id:string;
    label:string;
    parentId?:string;
    hasChildren?:boolean;
    children?:TreeNode[];
}