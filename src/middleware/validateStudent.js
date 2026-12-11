const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ALLOWED_STATUSES = ['active', 'inactive', 'graduated'];

/**
 * Validates student payload for creation (isUpdate = false) or update (isUpdate = true).
 */
function validateStudent(isUpdate = false) {
  return (req, res, next) => {
    const {
      roll_number,
      first_name,
      last_name,
      email,
      phone,
      course,
      semester,
      enrollment_date,
      status,
    } = req.body || {};

    const errors = [];

    if (!isUpdate) {
      if (!roll_number || typeof roll_number !== 'string' || !roll_number.trim()) {
        errors.push('roll_number is required');
      }
      if (!first_name || typeof first_name !== 'string' || !first_name.trim()) {
        errors.push('first_name is required');
      }
      if (!last_name || typeof last_name !== 'string' || !last_name.trim()) {
        errors.push('last_name is required');
      }
      if (!email || typeof email !== 'string' || !EMAIL_REGEX.test(email.trim())) {
        errors.push('A valid email is required');
      }
      if (!course || typeof course !== 'string' || !course.trim()) {
        errors.push('course is required');
      }
    } else {
      const updatableFields = [
        roll_number,
        first_name,
        last_name,
        email,
        phone,
        course,
        semester,
        enrollment_date,
        status,
      ];
      if (updatableFields.every((val) => val === undefined)) {
        errors.push('Provide at least one field to update');
      }
      if (roll_number !== undefined && (typeof roll_number !== 'string' || !roll_number.trim())) {
        errors.push('roll_number must be a non-empty string');
      }
      if (first_name !== undefined && (typeof first_name !== 'string' || !first_name.trim())) {
        errors.push('first_name must be a non-empty string');
      }
      if (last_name !== undefined && (typeof last_name !== 'string' || !last_name.trim())) {
        errors.push('last_name must be a non-empty string');
      }
      if (email !== undefined && (typeof email !== 'string' || !EMAIL_REGEX.test(email.trim()))) {
        errors.push('email must be a valid email address');
      }
      if (course !== undefined && (typeof course !== 'string' || !course.trim())) {
        errors.push('course must be a non-empty string');
      }
    }

    if (semester !== undefined) {
      const parsedSemester = Number(semester);
      if (!Number.isInteger(parsedSemester) || parsedSemester < 1 || parsedSemester > 12) {
        errors.push('semester must be an integer between 1 and 12');
      }
    }

    if (status !== undefined && !ALLOWED_STATUSES.includes(status)) {
      errors.push(`status must be one of: ${ALLOWED_STATUSES.join(', ')}`);
    }

    if (enrollment_date !== undefined && Number.isNaN(Date.parse(enrollment_date))) {
      errors.push('enrollment_date must be a valid date (YYYY-MM-DD)');
    }

    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors,
      });
    }

    return next();
  };
}

module.exports = {
  validateStudent,
};
