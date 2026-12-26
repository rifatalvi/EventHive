export interface ICreateEventPayload {
  title: string;
  description: string;
  category: string;
  date: string;
  location: string;
  total_seats: number;
  price: number;
}

export interface IUpdateEventPayload {
  title?: string | undefined;
  description?: string | undefined;
  category?: string | undefined;
  date?: string | undefined;
  location?: string | undefined;
  total_seats?: number | undefined;
  price?: number | undefined;
}

export interface IEvent {
  id: number;
  title: string;
  description: string;
  category: string;
  date: Date;
  location: string;
  total_seats: number;
  available_seats: number;
  price: string;
  organizer_id: number;
  created_at: Date;
  updated_at: Date;
}

export interface IEventOrganizer {
  id: number;
  name: string;
  email: string;
}

export interface IEventWithOrganizer extends IEvent {
  organizer: IEventOrganizer;
}
