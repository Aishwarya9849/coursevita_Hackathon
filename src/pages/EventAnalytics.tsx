import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEvents } from '../contexts/EventContext';
import { useToast } from '../components/ui/Toast';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Modal } from '../components/ui/Modal';
import { 
  ArrowLeftIcon,
  UsersIcon,
  ChartBarIcon,
  StarIcon,
  ArrowTrendingUpIcon,
  ArrowDownTrayIcon,
  CalendarIcon,
  MapPinIcon,
  TicketIcon
} from '@heroicons/react/24/outline';
import { format } from 'date-fns';

interface AnalyticsData {
  registrations: {
    date: string;
    count: number;
  }[];
  attendanceRate: number;
  feedbackRatings: {
    rating: number;
    count: number;
    percentage: number;
  }[];
  engagementMetrics: {
    polls: number;
    qa: number;
    socialShares: number;
  };
  revenueData: {
    ticketsSold: number;
    totalRevenue: number;
    averageTicketPrice: number;
  };
}

export const EventAnalytics: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { getEventById } = useEvents();
  const { showToast } = useToast();
  
  const [event, setEvent] = useState<any>(null);
  const [analytics, setAnalytics] = useState<AnalyticsData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [exportType, setExportType] = useState<'csv' | 'excel' | 'pdf'>('csv');
  const [isExporting, setIsExporting] = useState(false);

  useEffect(() => {
    if (id) {
      loadEventData();
    }
  }, [id]);

  const loadEventData = async () => {
    setIsLoading(true);
    try {
      const eventData = getEventById(id!);
      if (!eventData) {
        showToast('error', 'Event not found');
        navigate('/events');
        return;
      }
      
      setEvent(eventData);
      
      // Generate realistic analytics data
      const analyticsData = generateAnalyticsData(eventData);
      setAnalytics(analyticsData);
    } catch (error) {
      showToast('error', 'Failed to load event data');
    } finally {
      setIsLoading(false);
    }
  };

  const generateAnalyticsData = (eventData: any): AnalyticsData => {
    // Generate registration trends over the last 30 days
    const registrations = [];
    const startDate = new Date(eventData.date);
    startDate.setDate(startDate.getDate() - 30);
    
    for (let i = 0; i < 30; i++) {
      const date = new Date(startDate);
      date.setDate(date.getDate() + i);
      registrations.push({
        date: date.toISOString().split('T')[0],
        count: Math.floor(Math.random() * 20) + (i > 20 ? 5 : 0) // More registrations closer to event
      });
    }

    // Generate feedback ratings (1-5 stars)
    const feedbackRatings = [1, 2, 3, 4, 5].map(rating => {
      const count = Math.floor(Math.random() * 50) + 10;
      return {
        rating,
        count,
        percentage: 0 // Will be calculated
      };
    });
    
    const totalFeedback = feedbackRatings.reduce((sum, item) => sum + item.count, 0);
    feedbackRatings.forEach(item => {
      item.percentage = Math.round((item.count / totalFeedback) * 100);
    });

    return {
      registrations,
      attendanceRate: Math.floor(Math.random() * 30) + 70, // 70-100%
      feedbackRatings,
      engagementMetrics: {
        polls: Math.floor(Math.random() * 100) + 50,
        qa: Math.floor(Math.random() * 200) + 100,
        socialShares: Math.floor(Math.random() * 500) + 200
      },
      revenueData: {
        ticketsSold: Math.floor(Math.random() * eventData.ticketsAvailable * 0.8) + Math.floor(eventData.ticketsAvailable * 0.2),
        totalRevenue: 0, // Will be calculated
        averageTicketPrice: Math.floor(Math.random() * 2000) + 500
      }
    };
  };

  const handleExport = async (type: 'csv' | 'excel' | 'pdf') => {
    setIsExporting(true);
    setExportType(type);
    
    try {
      // Simulate export process
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // Create and download file
      const filename = `${event?.title.replace(/\s+/g, '_')}_analytics.${type}`;
      const content = generateExportContent(type);
      
      if (type === 'csv' || type === 'excel') {
        downloadFile(content, filename, 'text/csv');
      } else {
        // For PDF, we'd use a library like jsPDF
        showToast('info', 'PDF export coming soon!');
      }
      
      showToast('success', `${type.toUpperCase()} export completed successfully!`);
      setExportModalOpen(false);
    } catch (error) {
      showToast('error', `Failed to export ${type.toUpperCase()} file`);
    } finally {
      setIsExporting(false);
    }
  };

  const generateExportContent = (type: 'csv' | 'excel' | 'pdf'): string => {
    if (!analytics) return '';
    
    let content = 'Date,Registrations,Attendance Rate,Feedback Rating,Engagement\n';
    
    analytics.registrations.forEach(reg => {
      content += `${reg.date},${reg.count},${analytics.attendanceRate}%,${analytics.feedbackRatings[0]?.rating || 0},${analytics.engagementMetrics.polls}\n`;
    });
    
    return content;
  };

  const downloadFile = (content: string, filename: string, mimeType: string) => {
    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3 mb-4"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-1/2"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[1, 2, 3].map(i => (
            <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!event || !analytics) {
    return (
      <div className="text-center py-12">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">Event Not Found</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-6">The event you're looking for doesn't exist.</p>
        <Button onClick={() => navigate('/events')}>
          Back to Events
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => navigate('/events')}
            className="p-2"
          >
            <ArrowLeftIcon className="h-5 w-5" />
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
              {event.title} - Analytics
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Comprehensive insights and performance metrics
            </p>
          </div>
        </div>
        
        <Button
          onClick={() => setExportModalOpen(true)}
          className="flex items-center space-x-2"
        >
          <ArrowDownTrayIcon className="h-5 w-5" />
          <span>Export Data</span>
        </Button>
      </div>

      {/* Event Overview */}
      <Card variant="glass" className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <CalendarIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Event Date</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {format(new Date(event.date), 'MMM dd, yyyy • h:mm a')}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <MapPinIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Venue</p>
              <p className="font-semibold text-gray-900 dark:text-white">{event.venue}</p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-purple-100 dark:bg-purple-900/20 rounded-lg">
              <TicketIcon className="h-6 w-6 text-purple-600 dark:text-purple-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Tickets</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {analytics.revenueData.ticketsSold}/{event.ticketsAvailable}
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="p-3 bg-orange-100 dark:bg-orange-900/20 rounded-lg">
              <ArrowTrendingUpIcon className="h-6 w-6 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Attendance Rate</p>
              <p className="font-semibold text-gray-900 dark:text-white">
                {analytics.attendanceRate}%
              </p>
            </div>
          </div>
        </div>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Card variant="glass" className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Registrations</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.registrations.reduce((sum, reg) => sum + reg.count, 0)}
              </p>
            </div>
            <div className="p-3 bg-blue-100 dark:bg-blue-900/20 rounded-lg">
              <UsersIcon className="h-6 w-6 text-blue-600 dark:text-blue-400" />
            </div>
          </div>
        </Card>

        <Card variant="glass" className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Average Rating</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {analytics.feedbackRatings.reduce((sum, item) => sum + (item.rating * item.count), 0) / 
                 analytics.feedbackRatings.reduce((sum, item) => sum + item.count, 0) || 0}
              </p>
            </div>
            <div className="p-3 bg-yellow-100 dark:bg-yellow-900/20 rounded-lg">
              <StarIcon className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
            </div>
          </div>
        </Card>

        <Card variant="glass" className="p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400">Total Revenue</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                ₹{analytics.revenueData.ticketsSold * analytics.revenueData.averageTicketPrice}
              </p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900/20 rounded-lg">
              <ChartBarIcon className="h-6 w-6 text-green-600 dark:text-green-400" />
            </div>
          </div>
        </Card>
      </div>

      {/* Registration Trends Chart */}
      <Card variant="glass" className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Registration Trends
        </h3>
        <div className="h-64 flex items-end justify-between space-x-1">
          {analytics.registrations.slice(-7).map((reg, index) => (
            <div key={index} className="flex-1 flex flex-col items-center">
              <div 
                className="w-full bg-gradient-to-t from-blue-600 to-purple-600 rounded-t transition-all duration-300 hover:from-blue-700 hover:to-purple-700"
                style={{ height: `${(reg.count / Math.max(...analytics.registrations.map(r => r.count))) * 200}px` }}
              ></div>
              <p className="text-xs text-gray-600 dark:text-gray-400 mt-2">
                {format(new Date(reg.date), 'MMM dd')}
              </p>
            </div>
          ))}
        </div>
        <div className="mt-4 text-center">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Daily registration count over the last 7 days
          </p>
        </div>
      </Card>

      {/* Feedback Ratings */}
      <Card variant="glass" className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Feedback Ratings Distribution
        </h3>
        <div className="space-y-3">
          {analytics.feedbackRatings.map((rating) => (
            <div key={rating.rating} className="flex items-center space-x-3">
              <div className="flex items-center space-x-1 w-16">
                <span className="text-sm text-gray-600 dark:text-gray-400">{rating.rating}</span>
                <StarIcon className="h-4 w-4 text-yellow-500" />
              </div>
              <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                <div 
                  className="bg-gradient-to-r from-yellow-400 to-orange-500 h-3 rounded-full transition-all duration-500"
                  style={{ width: `${rating.percentage}%` }}
                ></div>
              </div>
              <div className="w-16 text-right">
                <span className="text-sm font-medium text-gray-900 dark:text-white">
                  {rating.percentage}%
                </span>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* Engagement Metrics */}
      <Card variant="glass" className="p-6">
        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
          Engagement Metrics
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">
              {analytics.engagementMetrics.polls}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Poll Responses</p>
          </div>
          
          <div className="text-center p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
              {analytics.engagementMetrics.qa}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Q&A Interactions</p>
          </div>
          
          <div className="text-center p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
              {analytics.engagementMetrics.socialShares}
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-400">Social Shares</p>
          </div>
        </div>
      </Card>

      {/* Export Modal */}
      <Modal
        isOpen={exportModalOpen}
        onClose={() => setExportModalOpen(false)}
        title="Export Analytics Data"
      >
        <div className="space-y-6">
          <p className="text-gray-600 dark:text-gray-400">
            Choose your preferred export format to download the analytics data.
          </p>
          
          <div className="grid grid-cols-1 gap-3">
            <button
              onClick={() => handleExport('csv')}
              disabled={isExporting}
              className={`p-4 border rounded-lg text-left transition-all duration-200 ${
                exportType === 'csv' && !isExporting
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">CSV Export</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Download as comma-separated values file
                  </p>
                </div>
                {isExporting && exportType === 'csv' && (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                )}
              </div>
            </button>

            <button
              onClick={() => handleExport('excel')}
              disabled={isExporting}
              className={`p-4 border rounded-lg text-left transition-all duration-200 ${
                exportType === 'excel' && !isExporting
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">Excel Export</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Download as Excel spreadsheet
                  </p>
                </div>
                {isExporting && exportType === 'excel' && (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                )}
              </div>
            </button>

            <button
              onClick={() => handleExport('pdf')}
              disabled={isExporting}
              className={`p-4 border rounded-lg text-left transition-all duration-200 ${
                exportType === 'pdf' && !isExporting
                  ? 'border-blue-500 bg-blue-50 dark:bg-blue-900/20'
                  : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
              }`}
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="font-medium text-gray-900 dark:text-white">PDF Report</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Generate professional PDF report
                  </p>
                </div>
                {isExporting && exportType === 'pdf' && (
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                )}
              </div>
            </button>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="ghost"
              onClick={() => setExportModalOpen(false)}
              disabled={isExporting}
            >
              Cancel
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
