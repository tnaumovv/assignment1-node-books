function validate(body, partial) {
  const fields = {};
  const errors = [];

  for (const key of ['title', 'author']) {
    if (!Object.hasOwn(body, key)) {
      if (!partial) errors.push(key + ' is required');
    } else if (typeof body[key] !== 'string' || !body[key].trim()) {
      errors.push(key + ' must be a non-empty string');
    } else {
      fields[key] = body[key].trim();
    }
  }

  if (Object.hasOwn(body, 'year')) {
    const currentYear = new Date().getFullYear();
    if (!Number.isInteger(body.year) || body.year < 1450 || body.year > currentYear) {
      errors.push('year must be an integer between 1450 and ' + currentYear);
    } else {
      fields.year = body.year;
    }
  }

  if (Object.hasOwn(body, 'isRead')) {
    if (typeof body.isRead !== 'boolean') {
      errors.push('isRead must be a boolean');
    } else {
      fields.isRead = body.isRead;
    }
  }

  return { fields, errors };
}

module.exports = { validate };
