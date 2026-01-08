const eventService = require('../../business/eventService');

class EventController {
    async getAll(req, res) {
        try {
            const events = await eventService.getAllEvents();
            res.json(events);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    async create(req, res) {
        try {
            const { name, date, location, description } = req.body;
            if (!name || !date) {
                return res.status(400).json({ error: 'Name and date are required' });
            }
            const newEvent = await eventService.createEvent({ name, date, location, description });
            res.status(201).json(newEvent);
        } catch (error) {
            res.status(400).json({ error: error.message });
        }
    }
}

module.exports = new EventController();
