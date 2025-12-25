// utils/slotValidation.js

export const validateSlotFields = ({ startDate, endDate, startTime, endTime }) => {
    const errors = {};
  
    if (!startDate) errors.startDate = "Start date is required";
    if (!endDate) errors.endDate = "End date is required";
    if (!startTime) errors.startTime = "Start time is required";
    if (!endTime) errors.endTime = "End time is required";
  
    // Proceed only if all fields are present
    if (startDate && endDate) {
      const start = new Date(startDate);
      const end = new Date(endDate);
      if (end < start)
      {
        errors.endDate = "End date must be after start date";
      }
    }
  
    if (startDate && endDate && startTime && endTime) {
      const startDateTime = new Date(`${startDate}T${startTime}`);
      const endDateTime = new Date(`${endDate}T${endTime}`);
      if (endDateTime <= startDateTime) {
        errors.endTime = "End time must be after start time";
      }
    }
  
    return errors;
  };
  