-- Optional "How did you hear about us?" answer from the research briefing / beta waitlist form.
ALTER TABLE briefing_requests ADD COLUMN heard_from TEXT;
ALTER TABLE briefing_requests ADD COLUMN heard_from_other TEXT;
