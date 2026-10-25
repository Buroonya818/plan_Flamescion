export interface Entry { data: unknown; etag: string }
export interface WriteResult { modified: boolean; etag?: string }
export interface Repository {
  read(key: string): Promise<Entry | null>
  // null = create only; a string = atomic compare-and-swap. Never blindly overwrite.
  write(key: string, data: unknown, expected: string | null): Promise<WriteResult>
  delete(key: string): Promise<void>
}
