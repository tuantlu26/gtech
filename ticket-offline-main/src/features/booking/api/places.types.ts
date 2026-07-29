export interface Place {
  id: number;
  parentId: number | null;
  type: string;
  name: string;
  tags: string;
  level: number;
  code: string;
}
