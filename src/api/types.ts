export interface TripData {
  id?: number;
  user_id: number;
  title: string;
  destination: string;
  description: string;
  price: number;
  date: string;
  image?: string; 
}

export type Role = { id: number; name: string };

export type User = {
  id: number;
  name: string;
  email: string;
  username: string;
  roles?: Role[];
};
