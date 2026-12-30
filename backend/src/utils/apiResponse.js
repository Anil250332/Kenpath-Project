function sendSuccess(res, statusCode, message, data = null) {
  const payload = {
    success: true,
    message,
  };

  if (data !== null && data !== undefined) {
    payload.data = data;
  }

  return res.status(statusCode).json(payload);
}

function sendError(res, statusCode, message, details = null) {
  const payload = {
    success: false,
    message,
  };

  if (details !== null && details !== undefined) {
    payload.details = details;
  }

  return res.status(statusCode).json(payload);
}

module.exports = {
  sendSuccess,
  sendError,
};
