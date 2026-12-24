/** Port: when the operator last used the dashboard, shared by its tabs. */
export interface ActivityLog {
  read(): number | null;
  write(at: number): void;
  clear(): void;
}
