const { VALID_BLOOD_GROUPS } = require('../models/BloodInventory');

const EMAIL_REGEX = /^\S+@\S+\.\S+$/;
const PHONE_REGEX = /^[0-9+\-\s()]{7,15}$/;
const POSITIVE_INT_REGEX = /^[1-9]\d*$/;

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function sendValidationError(res, errors) {
  return res.status(400).json({
    success: false,
    message: 'Validation failed',
    errors
  });
}

function validateDonorFields(body, { partial = false } = {}) {
  const errors = [];
  const { name, email, phone, bloodGroup, age, city, isAvailable, lastDonationDate } = body;

  if (!partial || name !== undefined) {
    if (!isNonEmptyString(name) || name.trim().length < 2) {
      errors.push('Name is required and must be at least 2 characters long');
    }
  }

  if (!partial || email !== undefined) {
    if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
      errors.push('A valid email address is required');
    }
  }

  if (!partial || phone !== undefined) {
    if (!isNonEmptyString(phone) || !PHONE_REGEX.test(phone.trim())) {
      errors.push('A valid phone number (7-15 characters) is required');
    }
  }

  if (!partial || bloodGroup !== undefined) {
    const normalizedGroup = typeof bloodGroup === 'string' ? bloodGroup.trim().toUpperCase() : '';
    if (!VALID_BLOOD_GROUPS.includes(normalizedGroup)) {
      errors.push(`Blood group must be one of: ${VALID_BLOOD_GROUPS.join(', ')}`);
    }
  }

  if (!partial || age !== undefined) {
    if (typeof age !== 'number' || Number.isNaN(age) || age < 18 || age > 65) {
      errors.push('Age must be a number between 18 and 65');
    }
  }

  if (!partial || city !== undefined) {
    if (!isNonEmptyString(city) || city.trim().length < 2) {
      errors.push('City is required and must be at least 2 characters long');
    }
  }

  if (isAvailable !== undefined && typeof isAvailable !== 'boolean') {
    errors.push('isAvailable must be a boolean');
  }

  if (lastDonationDate !== undefined && lastDonationDate !== null) {
    const parsedDate = new Date(lastDonationDate);
    if (Number.isNaN(parsedDate.getTime())) {
      errors.push('lastDonationDate must be a valid date');
    }
  }

  return errors;
}

const validateRegister = (req, res, next) => {
  const { role, name, email, password } = req.body;

  if (role === 'needed') {
    const errors = [];
    if (!isNonEmptyString(name) || name.trim().length < 2) {
      errors.push('Name is required and must be at least 2 characters long');
    }
    if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
      errors.push('A valid email address is required');
    }
    if (typeof password !== 'string' || password.length < 6) {
      errors.push('Password is required and must be at least 6 characters long');
    }
    if (errors.length > 0) {
      return sendValidationError(res, errors);
    }
    return next();
  }

  const errors = validateDonorFields(req.body, { partial: false });

  if (typeof password !== 'string' || password.length < 6) {
    errors.push('Password is required and must be at least 6 characters long');
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }

  next();
};

const validateLogin = (req, res, next) => {
  const errors = [];
  const { email, password } = req.body;

  if (!isNonEmptyString(email) || !EMAIL_REGEX.test(email.trim())) {
    errors.push('A valid email address is required');
  }

  if (!isNonEmptyString(password)) {
    errors.push('Password is required');
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }

  next();
};

const validateDonorCreate = (req, res, next) => {
  const errors = validateDonorFields(req.body, { partial: false });

  if (req.body.user !== undefined && !POSITIVE_INT_REGEX.test(String(req.body.user))) {
    errors.push('Invalid user ID format');
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }

  next();
};

const validateDonorUpdate = (req, res, next) => {
  const allowedFields = ['name', 'email', 'phone', 'bloodGroup', 'age', 'city', 'isAvailable', 'lastDonationDate'];
  const providedFields = allowedFields.filter((field) => req.body[field] !== undefined);

  if (providedFields.length === 0) {
    return sendValidationError(res, ['Provide at least one valid donor field to update']);
  }

  const errors = validateDonorFields(req.body, { partial: true });
  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }

  next();
};

const validateInventoryCreate = (req, res, next) => {
  const errors = [];
  const { bloodGroup, unitsAvailable } = req.body;

  const normalizedGroup = typeof bloodGroup === 'string' ? bloodGroup.trim().toUpperCase() : '';
  if (!VALID_BLOOD_GROUPS.includes(normalizedGroup)) {
    errors.push(`Blood group must be one of: ${VALID_BLOOD_GROUPS.join(', ')}`);
  }

  if (
    typeof unitsAvailable !== 'number' ||
    !Number.isFinite(unitsAvailable) ||
    unitsAvailable < 0
  ) {
    errors.push('unitsAvailable must be a non-negative number');
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }

  next();
};

const validateInventoryUpdate = (req, res, next) => {
  const errors = [];
  const { bloodGroup, unitsAvailable } = req.body;

  if (unitsAvailable === undefined && bloodGroup === undefined) {
    return sendValidationError(res, ['Provide unitsAvailable or bloodGroup to update']);
  }

  if (bloodGroup !== undefined) {
    const normalizedGroup = typeof bloodGroup === 'string' ? bloodGroup.trim().toUpperCase() : '';
    if (!VALID_BLOOD_GROUPS.includes(normalizedGroup)) {
      errors.push(`Blood group must be one of: ${VALID_BLOOD_GROUPS.join(', ')}`);
    }
  }

  if (unitsAvailable !== undefined) {
    if (
      typeof unitsAvailable !== 'number' ||
      !Number.isFinite(unitsAvailable) ||
      unitsAvailable < 0
    ) {
      errors.push('unitsAvailable must be a non-negative number');
    }
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }

  next();
};

const validateObjectId = (req, res, next) => {
  if (!POSITIVE_INT_REGEX.test(String(req.params.id))) {
    return res.status(400).json({
      success: false,
      message: `Invalid ID format: ${req.params.id}`
    });
  }

  next();
};

const VALID_URGENCY = ['Normal', 'Urgent', 'Critical'];
const VALID_REQUEST_STATUS = ['Pending', 'Approved', 'Fulfilled', 'Rejected'];

const validateRequestCreate = (req, res, next) => {
  const errors = [];
  const { patientName, bloodGroup, unitsRequired, hospital, city, phone, urgency } = req.body;

  if (!isNonEmptyString(patientName) || patientName.trim().length < 2) {
    errors.push('Patient name is required and must be at least 2 characters long');
  }
  const normalizedGroup = typeof bloodGroup === 'string' ? bloodGroup.trim().toUpperCase() : '';
  if (!VALID_BLOOD_GROUPS.includes(normalizedGroup)) {
    errors.push(`Blood group must be one of: ${VALID_BLOOD_GROUPS.join(', ')}`);
  }
  if (typeof unitsRequired !== 'number' || !Number.isFinite(unitsRequired) || unitsRequired < 1 || unitsRequired > 20) {
    errors.push('unitsRequired must be a number between 1 and 20');
  }
  if (!isNonEmptyString(hospital) || hospital.trim().length < 2) {
    errors.push('Hospital name is required');
  }
  if (!isNonEmptyString(city) || city.trim().length < 2) {
    errors.push('City is required');
  }
  if (!isNonEmptyString(phone) || !PHONE_REGEX.test(phone.trim())) {
    errors.push('A valid contact phone number is required');
  }
  if (urgency !== undefined && !VALID_URGENCY.includes(urgency)) {
    errors.push(`Urgency must be one of: ${VALID_URGENCY.join(', ')}`);
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }
  next();
};

const validateRequestUpdate = (req, res, next) => {
  const errors = [];
  const { patientName, bloodGroup, unitsRequired, hospital, city, phone, urgency, status } = req.body;

  if (
    patientName === undefined &&
    bloodGroup === undefined &&
    unitsRequired === undefined &&
    hospital === undefined &&
    city === undefined &&
    phone === undefined &&
    urgency === undefined &&
    status === undefined
  ) {
    return sendValidationError(res, ['Provide at least one field to update']);
  }

  if (patientName !== undefined && (!isNonEmptyString(patientName) || patientName.trim().length < 2)) {
    errors.push('Patient name must be at least 2 characters long');
  }
  if (bloodGroup !== undefined) {
    const normalizedGroup = typeof bloodGroup === 'string' ? bloodGroup.trim().toUpperCase() : '';
    if (!VALID_BLOOD_GROUPS.includes(normalizedGroup)) {
      errors.push(`Blood group must be one of: ${VALID_BLOOD_GROUPS.join(', ')}`);
    }
  }
  if (unitsRequired !== undefined && (typeof unitsRequired !== 'number' || !Number.isFinite(unitsRequired) || unitsRequired < 1 || unitsRequired > 20)) {
    errors.push('unitsRequired must be a number between 1 and 20');
  }
  if (hospital !== undefined && (!isNonEmptyString(hospital) || hospital.trim().length < 2)) {
    errors.push('Hospital name must be at least 2 characters long');
  }
  if (city !== undefined && (!isNonEmptyString(city) || city.trim().length < 2)) {
    errors.push('City must be at least 2 characters long');
  }
  if (phone !== undefined && (!isNonEmptyString(phone) || !PHONE_REGEX.test(phone.trim()))) {
    errors.push('Please provide a valid contact phone number');
  }
  if (urgency !== undefined && !VALID_URGENCY.includes(urgency)) {
    errors.push(`Urgency must be one of: ${VALID_URGENCY.join(', ')}`);
  }
  if (status !== undefined && !VALID_REQUEST_STATUS.includes(status)) {
    errors.push(`Status must be one of: ${VALID_REQUEST_STATUS.join(', ')}`);
  }

  if (errors.length > 0) {
    return sendValidationError(res, errors);
  }
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateDonorCreate,
  validateDonorUpdate,
  validateInventoryCreate,
  validateInventoryUpdate,
  validateRequestCreate,
  validateRequestUpdate,
  validateObjectId
};
