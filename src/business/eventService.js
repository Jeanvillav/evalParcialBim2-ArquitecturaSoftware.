const eventRepository = require('../data/eventRepository');

class EventService {
    async getAllEvents() {
        return await eventRepository.getAll();
    }

    async createEvent(eventData) {
        if (!eventData.name || !eventData.date) {
            throw new Error('Name and date are required');
        }

        // Business Rule: Date cannot be in the past
        const eventDate = new Date(eventData.date);
        const now = new Date();
        // Reset time part for date comparison
        now.setHours(0, 0, 0, 0);

        if (eventDate < now) {
            throw new Error('Event date cannot be in the past');
        }

        return await eventRepository.create(eventData);
    }
}

module.exports = new EventService();
