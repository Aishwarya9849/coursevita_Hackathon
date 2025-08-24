import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useEvents } from '../contexts/EventContext';
import { useToast } from '../components/ui/Toast';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { Modal } from '../components/ui/Modal';
import { 
  CalendarIcon, 
  MapPinIcon, 
  TicketIcon, 
  LinkIcon,
  TagIcon,
  ArrowLeftIcon,
  EyeIcon,
  EyeSlashIcon
} from '@heroicons/react/24/outline';

interface EventFormData {
  title: string;
  description: string;
  date: string;
  venue: string;
  ticketsAvailable: number;
  registrationFormUrl: string;
  feedbackFormUrl: string;
  category: string;
}

const venues = [
  'Gachibowli',
  'Hitec City', 
  'Banjara Hills',
  'Jubilee Hills',
  'Madhapur',
  'Kondapur',
  'Kukatpally',
  'Secunderabad',
  'Abids',
  'Banjara Hills'
];

const categories = [
  'Conference',
  'Workshop',
  'Meetup',
  'Networking',
  'Seminar',
  'Hackathon',
  'Webinar',
  'Training',
  'Summit',
  'Exhibition'
];

export const CreateEvent: React.FC = () => {
  const navigate = useNavigate();
  const { createEvent } = useEvents();
  const { showToast } = useToast();
  
  const [formData, setFormData] = useState<EventFormData>({
    title: '',
    description: '',
    date: '',
    venue: '',
    ticketsAvailable: 100,
    registrationFormUrl: '',
    feedbackFormUrl: '',
    category: ''
  });

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showPreview, setShowPreview] = useState(false);

  const validateForm = (): boolean => {
    const newErrors: Record<string, string> = {};

    // Title validation
    if (!formData.title.trim()) {
      newErrors.title = 'Event title is required';
    } else if (formData.title.trim().length < 3) {
      newErrors.title = 'Event title must be at least 3 characters';
    }

    // Description validation
    if (!formData.description.trim()) {
      newErrors.description = 'Event description is required';
    } else if (formData.description.trim().length > 500) {
      newErrors.description = 'Description must be 500 characters or less';
    }

    // Date validation
    if (!formData.date) {
      newErrors.date = 'Event date and time is required';
    } else {
      const selectedDate = new Date(formData.date);
      const now = new Date();
      if (selectedDate <= now) {
        newErrors.date = 'Event date must be in the future';
      }
    }

    // Venue validation
    if (!formData.venue) {
      newErrors.venue = 'Please select a venue';
    }

    // Tickets validation
    if (formData.ticketsAvailable < 1 || formData.ticketsAvailable > 1000) {
      newErrors.ticketsAvailable = 'Tickets available must be between 1 and 1000';
    }

    // Registration form URL validation
    if (!formData.registrationFormUrl) {
      newErrors.registrationFormUrl = 'Registration form URL is required';
    } else if (!isValidGoogleFormUrl(formData.registrationFormUrl)) {
      newErrors.registrationFormUrl = 'Please enter a valid Google Form URL';
    }

    // Feedback form URL validation
    if (!formData.feedbackFormUrl) {
      newErrors.feedbackFormUrl = 'Feedback form URL is required';
    } else if (!isValidGoogleFormUrl(formData.feedbackFormUrl)) {
      newErrors.feedbackFormUrl = 'Please enter a valid Google Form URL';
    }

    // Category validation
    if (!formData.category) {
      newErrors.category = 'Please select an event category';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const isValidGoogleFormUrl = (url: string): boolean => {
    try {
      const urlObj = new URL(url);
      return urlObj.hostname === 'forms.google.com' || 
             urlObj.hostname === 'docs.google.com' ||
             url.includes('google.com/forms/');
    } catch {
      return false;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    
    try {
      await createEvent(formData);
      showToast('success', 'Event created successfully!');
      navigate('/events');
    } catch (error) {
      showToast('error', 'Failed to create event. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePreview = () => {
    if (validateForm()) {
      setShowPreview(true);
    }
  };

  const getCharacterCount = (text: string) => {
    return `${text.length}/500`;
  };

  const getCharacterCountColor = (count: number) => {
    if (count > 450) return 'text-red-500';
    if (count > 400) return 'text-orange-500';
    return 'text-gray-500';
  };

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
              Create New Event
            </h1>
            <p className="mt-2 text-gray-600 dark:text-gray-400">
              Set up your event with all the details and forms
            </p>
          </div>
        </div>
        
        <div className="flex space-x-3">
          <Button
            variant="outline"
            onClick={handlePreview}
            disabled={!formData.title || !formData.description}
          >
            Preview Event
          </Button>
          <Button
            onClick={handleSubmit}
            loading={isSubmitting}
            disabled={isSubmitting}
          >
            Create Event
          </Button>
        </div>
      </div>

      {/* Form */}
      <Card variant="glass" className="p-8">
        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Basic Information */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              Basic Information
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Input
                name="title"
                type="text"
                label="Event Title *"
                value={formData.title}
                onChange={handleInputChange}
                error={errors.title}
                placeholder="Enter event title"
                maxLength={100}
              />

              <Input
                name="category"
                type="select"
                label="Event Category *"
                value={formData.category}
                onChange={handleInputChange}
                error={errors.category}
              >
                <option value="">Select category</option>
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </Input>
            </div>

            <div className="space-y-2">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Description * <span className="text-gray-500">({getCharacterCount(formData.description)})</span>
              </label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                className={`block w-full px-3 py-2 border rounded-lg shadow-sm placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-800 dark:border-gray-600 dark:text-white dark:placeholder-gray-500 transition-all duration-200 ${
                  errors.description ? 'border-red-500 focus:ring-red-500' : 'border-gray-300'
                }`}
                placeholder="Describe your event in detail..."
                maxLength={500}
              />
              {errors.description && (
                <p className="text-sm text-red-600 dark:text-red-400">{errors.description}</p>
              )}
              <p className={`text-xs ${getCharacterCountColor(formData.description.length)}`}>
                {getCharacterCount(formData.description)}
              </p>
            </div>
          </div>

          {/* Event Details */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              Event Details
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <Input
                name="date"
                type="datetime-local"
                label="Event Date & Time *"
                value={formData.date}
                onChange={handleInputChange}
                error={errors.date}
                min={new Date().toISOString().slice(0, 16)}
              />

              <Input
                name="venue"
                type="select"
                label="Venue *"
                value={formData.venue}
                onChange={handleInputChange}
                error={errors.venue}
              >
                <option value="">Select venue</option>
                {venues.map(venue => (
                  <option key={venue} value={venue}>
                    {venue}
                  </option>
                ))}
              </Input>

              <Input
                name="ticketsAvailable"
                type="number"
                label="Tickets Available *"
                value={formData.ticketsAvailable}
                onChange={handleInputChange}
                error={errors.ticketsAvailable}
                min={1}
                max={1000}
              />
            </div>
          </div>

          {/* Form Integration */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white border-b border-gray-200 dark:border-gray-700 pb-2">
              Form Integration
            </h3>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Input
                name="registrationFormUrl"
                type="url"
                label="Registration Form URL *"
                value={formData.registrationFormUrl}
                onChange={handleInputChange}
                error={errors.registrationFormUrl}
                placeholder="https://forms.google.com/..."
                helperText="Google Form URL for event registration"
              />

              <Input
                name="feedbackFormUrl"
                type="url"
                label="Feedback Form URL *"
                value={formData.feedbackFormUrl}
                onChange={handleInputChange}
                error={errors.feedbackFormUrl}
                placeholder="https://forms.google.com/..."
                helperText="Google Form URL for post-event feedback"
              />
            </div>
          </div>
        </form>
      </Card>

      {/* Preview Modal */}
      <Modal
        isOpen={showPreview}
        onClose={() => setShowPreview(false)}
        title="Event Preview"
        size="xl"
      >
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-blue-400 to-purple-500 h-48 rounded-lg relative">
            <div className="absolute inset-0 bg-black bg-opacity-20 flex items-center justify-center">
              <CalendarIcon className="h-16 w-16 text-white opacity-80" />
            </div>
            <div className="absolute top-4 left-4">
              <span className="inline-flex px-3 py-1 text-sm font-medium rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-300">
                {formData.category || 'Category'}
              </span>
            </div>
          </div>

          <div className="space-y-4">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              {formData.title || 'Event Title'}
            </h2>
            
            <p className="text-gray-600 dark:text-gray-400">
              {formData.description || 'Event description will appear here...'}
            </p>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <CalendarIcon className="h-4 w-4" />
                <span>{formData.date ? new Date(formData.date).toLocaleString() : 'Date not set'}</span>
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <MapPinIcon className="h-4 w-4" />
                <span>{formData.venue || 'Venue not set'}</span>
              </div>
              
              <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                <TicketIcon className="h-4 w-4" />
                <span>{formData.ticketsAvailable} tickets available</span>
              </div>
            </div>
          </div>

          <div className="flex justify-end space-x-3 pt-4 border-t border-gray-200 dark:border-gray-700">
            <Button
              variant="ghost"
              onClick={() => setShowPreview(false)}
            >
              Close
            </Button>
            <Button
              onClick={handleSubmit}
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              Create Event
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
