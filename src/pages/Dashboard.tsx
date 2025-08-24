import React from 'react';
import { Link } from 'react-router-dom';
import { useEvents } from '../contexts/EventContext';
import { useAuth } from '../contexts/AuthContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { 
  CalendarIcon, 
  ChartBarIcon, 
  UsersIcon, 
  PlusIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';

export const Dashboard: React.FC = () => {
  const { events, getEventsByStatus } = useEvents();
  const { user } = useAuth();

  const upcomingEvents = getEventsByStatus('upcoming');
  const ongoingEvents = getEventsByStatus('ongoing');
  const pastEvents = getEventsByStatus('past');

  const totalRegistrations = events.reduce((sum, event) => sum + event.registrations, 0);
  const totalAttendees = events.reduce((sum, event) => sum + event.attendees, 0);
  const averageAttendanceRate = events.length > 0 
    ? ((totalAttendees / totalRegistrations) * 100).toFixed(1)
    : '0';

  const stats = [
    {
      name: 'Total Events',
      value: events.length.toString(),
      icon: CalendarIcon,
      color: 'from-blue-600 to-purple-600',
    },
    {
      name: 'Total Registrations',
      value: totalRegistrations.toLocaleString(),
      icon: UsersIcon,
      color: 'from-green-600 to-teal-600',
    },
    {
      name: 'Average Attendance',
      value: `${averageAttendanceRate}%`,
      icon: ArrowTrendingUpIcon,
      color: 'from-orange-600 to-red-600',
    },
    {
      name: 'Success Rate',
      value: events.length > 0 ? '94%' : '0%',
      icon: CheckCircleIcon,
      color: 'from-purple-600 to-pink-600',
    },
  ];

  const recentEvents = events
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Welcome back, {user?.name}!
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Here's what's happening with your events today.
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link to="/events/new">
            <Button>
              <PlusIcon className="h-5 w-5 mr-2" />
              Create Event
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.name} variant="glass" className="p-6">
            <div className="flex items-center">
              <div className={`flex-shrink-0 p-3 rounded-lg bg-gradient-to-r ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4 flex-1">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  {stat.name}
                </p>
                <p className="text-2xl font-bold text-gray-900 dark:text-white">
                  {stat.value}
                </p>
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Event Status Overview */}
        <Card variant="glass" className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Event Status Overview
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
              <div className="flex items-center">
                <ClockIcon className="h-5 w-5 text-green-600 dark:text-green-400 mr-3" />
                <span className="font-medium text-green-800 dark:text-green-200">Ongoing</span>
              </div>
              <span className="text-xl font-bold text-green-800 dark:text-green-200">
                {ongoingEvents.length}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <div className="flex items-center">
                <CalendarIcon className="h-5 w-5 text-blue-600 dark:text-blue-400 mr-3" />
                <span className="font-medium text-blue-800 dark:text-blue-200">Upcoming</span>
              </div>
              <span className="text-xl font-bold text-blue-800 dark:text-blue-200">
                {upcomingEvents.length}
              </span>
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/20">
              <div className="flex items-center">
                <CheckCircleIcon className="h-5 w-5 text-gray-600 dark:text-gray-400 mr-3" />
                <span className="font-medium text-gray-800 dark:text-gray-200">Completed</span>
              </div>
              <span className="text-xl font-bold text-gray-800 dark:text-gray-200">
                {pastEvents.length}
              </span>
            </div>
          </div>
        </Card>

        {/* Recent Events */}
        <Card variant="glass" className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              Recent Events
            </h3>
            <Link to="/events">
              <Button variant="ghost" size="sm">
                View all
              </Button>
            </Link>
          </div>
          
          {recentEvents.length === 0 ? (
            <div className="text-center py-8">
              <CalendarIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-600 dark:text-gray-400 mb-4">No events yet</p>
              <Link to="/events/new">
                <Button size="sm">Create your first event</Button>
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentEvents.map((event) => (
                <div
                  key={event.id}
                  className="flex items-center justify-between p-3 rounded-lg bg-white/50 dark:bg-gray-700/50 hover:bg-white/70 dark:hover:bg-gray-700/70 transition-colors"
                >
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-gray-900 dark:text-white truncate">
                      {event.title}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {format(new Date(event.date), 'MMM dd, yyyy')} • {event.venue}
                    </p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                      event.status === 'ongoing' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300' :
                      event.status === 'upcoming' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300' :
                      'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                    }`}>
                      {event.status}
                    </span>
                    <Link to={`/analytics/${event.id}`}>
                      <Button variant="ghost" size="sm">
                        <ChartBarIcon className="h-4 w-4" />
                      </Button>
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Quick Actions */}
      {events.length === 0 && (
        <Card variant="glass" className="p-8 text-center">
          <div className="max-w-md mx-auto">
            <CalendarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Ready to get started?
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Create your first event and start tracking registrations, managing attendees, and analyzing performance.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Link to="/events/new">
                <Button>
                  <PlusIcon className="h-5 w-5 mr-2" />
                  Create Event
                </Button>
              </Link>
              <Link to="/events">
                <Button variant="outline">
                  Browse Examples
                </Button>
              </Link>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};