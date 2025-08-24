import React, { createContext, useContext, useState } from 'react';
import { format, isAfter, isBefore, parseISO } from 'date-fns';

export interface Event {
  id: string;
  title: string;
  description: string;
  date: string;
  venue: string;
  ticketsAvailable: number;
  registrationFormUrl: string;
  feedbackFormUrl: string;
  category: string;
  registrations: number;
  attendees: number;
  createdAt: string;
  status: 'upcoming' | 'ongoing' | 'past';
}

interface EventContextType {
  events: Event[];
  createEvent: (event: Omit<Event, 'id' | 'createdAt' | 'registrations' | 'attendees' | 'status'>) => void;
  updateEvent: (id: string, event: Partial<Event>) => void;
  deleteEvent: (id: string) => void;
  getEventById: (id: string) => Event | undefined;
  getEventsByStatus: (status: 'upcoming' | 'ongoing' | 'past') => Event[];
}

const EventContext = createContext<EventContextType | undefined>(undefined);

export const useEvents = () => {
  const context = useContext(EventContext);
  if (!context) {
    throw new Error('useEvents must be used within an EventProvider');
  }
  return context;
};

const getEventStatus = (eventDate: string): 'upcoming' | 'ongoing' | 'past' => {
  const now = new Date();
  const eventDateTime = parseISO(eventDate);
  const eventEndTime = new Date(eventDateTime.getTime() + 4 * 60 * 60 * 1000); // Assuming 4-hour events

  if (isBefore(now, eventDateTime)) {
    return 'upcoming';
  } else if (isAfter(now, eventDateTime) && isBefore(now, eventEndTime)) {
    return 'ongoing';
  } else {
    return 'past';
  }
};

export const EventProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [events, setEvents] = useState<Event[]>([]);

  const createEvent = (eventData: Omit<Event, 'id' | 'createdAt' | 'registrations' | 'attendees' | 'status'>) => {
    const newEvent: Event = {
      ...eventData,
      id: Date.now().toString(),
      createdAt: new Date().toISOString(),
      registrations: Math.floor(Math.random() * 100) + 10,
      attendees: Math.floor(Math.random() * 80) + 5,
      status: getEventStatus(eventData.date),
    };

    setEvents(prev => [...prev, newEvent]);
  };

  const updateEvent = (id: string, eventData: Partial<Event>) => {
    setEvents(prev => 
      prev.map(event => 
        event.id === id 
          ? { 
              ...event, 
              ...eventData, 
              status: eventData.date ? getEventStatus(eventData.date) : event.status 
            }
          : event
      )
    );
  };

  const deleteEvent = (id: string) => {
    setEvents(prev => prev.filter(event => event.id !== id));
  };

  const getEventById = (id: string): Event | undefined => {
    return events.find(event => event.id === id);
  };

  const getEventsByStatus = (status: 'upcoming' | 'ongoing' | 'past'): Event[] => {
    return events
      .filter(event => event.status === status)
      .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  };

  return (
    <EventContext.Provider 
      value={{ 
        events, 
        createEvent, 
        updateEvent, 
        deleteEvent, 
        getEventById, 
        getEventsByStatus 
      }}
    >
      {children}
    </EventContext.Provider>
  );
};