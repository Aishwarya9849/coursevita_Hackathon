import React from 'react';
import { Link } from 'react-router-dom';
import { useEvents } from '../contexts/EventContext';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { 
  ChartBarIcon,
  UsersIcon,
  CalendarIcon,
  ArrowTrendingUpIcon,
  StarIcon,
  ArrowRightIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';

export const Analytics: React.FC = () => {
  const { events, getEventsByStatus } = useEvents();

  const upcomingEvents = getEventsByStatus('upcoming');
  const ongoingEvents = getEventsByStatus('ongoing');
  const pastEvents = getEventsByStatus('past');

  const totalRegistrations = events.reduce((sum, event) => sum + event.registrations, 0);
  const totalAttendees = events.reduce((sum, event) => sum + event.attendees, 0);
  const averageAttendanceRate = events.length > 0 
    ? ((totalAttendees / totalRegistrations) * 100).toFixed(1)
    : '0';

  const totalRevenue = events.reduce((sum, event) => {
    const ticketsSold = event.registrations;
    const averagePrice = 1000; // Mock average ticket price
    return sum + (ticketsSold * averagePrice);
  }, 0);

  const averageRating = events.length > 0 ? 4.2 : 0; // Mock average rating

  const stats = [
    {
      name: 'Total Events',
      value: events.length.toString(),
      icon: CalendarIcon,
      color: 'from-blue-600 to-purple-600',
      change: '+12%',
      changeType: 'positive'
    },
    {
      name: 'Total Registrations',
      value: totalRegistrations.toLocaleString(),
      icon: UsersIcon,
      color: 'from-green-600 to-teal-600',
      change: '+8%',
      changeType: 'positive'
    },
    {
      name: 'Average Attendance',
      value: `${averageAttendanceRate}%`,
      icon: ArrowTrendingUpIcon,
      color: 'from-orange-600 to-red-600',
      change: '+5%',
      changeType: 'positive'
    },
    {
      name: 'Total Revenue',
      value: `₹${totalRevenue.toLocaleString()}`,
      icon: ChartBarIcon,
      color: 'from-purple-600 to-pink-600',
      change: '+15%',
      changeType: 'positive'
    }
  ];

  const recentEvents = events
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  if (events.length === 0) {
    return (
      <div className="space-y-6">
        <div className="text-center py-12">
          <ChartBarIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h1 className="text-2xl font-semibold text-gray-900 dark:text-white mb-2">
            No Analytics Data Yet
          </h1>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Create your first event to start tracking analytics and performance metrics.
          </p>
          <Link to="/events/new">
            <Button>
              <CalendarIcon className="h-5 w-5 mr-2" />
              Create Event
            </Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
            Analytics Overview
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Track performance across all your events
          </p>
        </div>
        <div className="mt-4 sm:mt-0">
          <Link to="/events/new">
            <Button>
              <CalendarIcon className="h-5 w-5 mr-2" />
              Create Event
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <Card key={stat.name} variant="glass" className="p-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className={`flex-shrink-0 p-3 rounded-lg bg-gradient-to-r ${stat.color}`}>
                  <stat.icon className="h-6 w-6 text-white" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                    {stat.name}
                  </p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-white">
                    {stat.value}
                  </p>
                </div>
              </div>
              <div className={`text-sm font-medium ${
                stat.changeType === 'positive' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
              }`}>
                {stat.change}
              </div>
            </div>
          </Card>
        ))}
      </div>

      {/* Event Performance Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Event Status Distribution */}
        <Card variant="glass" className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Event Status Distribution
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 rounded-lg bg-green-50 dark:bg-green-900/20">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-green-500 rounded-full mr-3"></div>
                <span className="font-medium text-green-800 dark:text-green-200">Ongoing</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold text-green-800 dark:text-green-200">
                  {ongoingEvents.length}
                </span>
                <span className="text-sm text-green-600 dark:text-green-400">
                  {events.length > 0 ? Math.round((ongoingEvents.length / events.length) * 100) : 0}%
                </span>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-blue-500 rounded-full mr-3"></div>
                <span className="font-medium text-blue-800 dark:text-blue-200">Upcoming</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold text-blue-800 dark:text-blue-200">
                  {upcomingEvents.length}
                </span>
                <span className="text-sm text-blue-600 dark:text-blue-400">
                  {events.length > 0 ? Math.round((upcomingEvents.length / events.length) * 100) : 0}%
                </span>
              </div>
            </div>
            
            <div className="flex items-center justify-between p-3 rounded-lg bg-gray-50 dark:bg-gray-700/20">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-gray-500 rounded-full mr-3"></div>
                <span className="font-medium text-gray-800 dark:text-gray-200">Completed</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="text-xl font-bold text-gray-800 dark:text-gray-200">
                  {pastEvents.length}
                </span>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  {events.length > 0 ? Math.round((pastEvents.length / events.length) * 100) : 0}%
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Performance Metrics */}
        <Card variant="glass" className="p-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            Performance Metrics
          </h3>
          
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">Average Rating</span>
              <div className="flex items-center space-x-2">
                <span className="text-lg font-bold text-gray-900 dark:text-white">
                  {averageRating}
                </span>
                <div className="flex items-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <StarIcon
                      key={star}
                      className={`h-4 w-4 ${
                        star <= Math.floor(averageRating)
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300 dark:text-gray-600'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">Attendance Rate</span>
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                {averageAttendanceRate}%
              </span>
            </div>
            
            <div className="flex items-center justify-between">
              <span className="text-gray-600 dark:text-gray-400">Revenue per Event</span>
              <span className="text-lg font-bold text-gray-900 dark:text-white">
                ₹{events.length > 0 ? Math.round(totalRevenue / events.length).toLocaleString() : 0}
              </span>
            </div>
          </div>
        </Card>
      </div>

      {/* Recent Events with Analytics */}
      <Card variant="glass" className="p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
            Recent Events Performance
          </h3>
          <Link to="/events">
            <Button variant="ghost" size="sm">
              View all events
            </Button>
          </Link>
        </div>
        
        <div className="space-y-4">
          {recentEvents.map((event) => (
            <div
              key={event.id}
              className="flex items-center justify-between p-4 rounded-lg bg-white/50 dark:bg-gray-700/50 hover:bg-white/70 dark:hover:bg-gray-700/70 transition-colors"
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center space-x-3">
                  <h4 className="font-medium text-gray-900 dark:text-white truncate">
                    {event.title}
                  </h4>
                  <span className={`inline-flex px-2 py-1 text-xs font-medium rounded-full ${
                    event.status === 'ongoing' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-300' :
                    event.status === 'upcoming' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300' :
                    'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                  }`}>
                    {event.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400">
                  {format(new Date(event.date), 'MMM dd, yyyy')} • {event.venue}
                </p>
              </div>
              
              <div className="flex items-center space-x-6 text-sm">
                <div className="text-center">
                  <p className="text-gray-600 dark:text-gray-400">Registrations</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {event.registrations}
                  </p>
                </div>
                
                <div className="text-center">
                  <p className="text-gray-600 dark:text-gray-400">Attendance</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {event.attendees}
                  </p>
                </div>
                
                <div className="text-center">
                  <p className="text-gray-600 dark:text-gray-400">Rate</p>
                  <p className="font-medium text-gray-900 dark:text-white">
                    {event.registrations > 0 ? Math.round((event.attendees / event.registrations) * 100) : 0}%
                  </p>
                </div>
                
                <Link to={`/analytics/${event.id}`}>
                  <Button variant="ghost" size="sm">
                    <ChartBarIcon className="h-4 w-4 mr-2" />
                    Analytics
                    <ArrowRightIcon className="h-4 w-4 ml-2" />
                  </Button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Quick Actions */}
      <Card variant="glass" className="p-8 text-center">
        <div className="max-w-md mx-auto">
          <ChartBarIcon className="h-16 w-16 text-blue-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Need More Insights?
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Create more events to unlock advanced analytics, trends, and performance insights.
          </p>
          <div className="flex flex-col sm:flex-row gap-3 justify-center">
            <Link to="/events/new">
              <Button>
                <CalendarIcon className="h-5 w-5 mr-2" />
                Create Event
              </Button>
            </Link>
            <Link to="/events">
              <Button variant="outline">
                Browse Events
              </Button>
            </Link>
          </div>
        </div>
      </Card>
    </div>
  );
};
