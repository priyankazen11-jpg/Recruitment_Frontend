export interface Notification {
  id: string;
  title: string;
  message: string;
  type: string;
  readStatus: boolean;
  link?: string;
  createdAt: string;
}
