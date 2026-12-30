export type ApiResponse<Data> =
  | { success: true; message: string; data: Data }
  | { success: false; message: string };
