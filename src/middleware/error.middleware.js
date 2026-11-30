import { ApiError } from "../utils/ApiError.js";

const errorHandler = (err, req, res, next) => {
  let error = err;

  // Convert normal Error to ApiError
  if (!(error instanceof ApiError)) {
    const statusCode = error.statusCode || 500;
    const message = error.message || "Internal Server Error";

    error = new ApiError(statusCode, message, error.errors || [], error.stack);
  }

  // Mongoose Validation Error
  if (err.name === "ValidationError") {
    error = new ApiError(
      400,
      Object.values(err.errors)
        .map((e) => e.message)
        .join(", "),
    );
  }

  // Mongo Duplicate Key Error
  if (err.code === 11000) {
    const field = Object.keys(err.keyPattern || err.keyValue)[0];
    error = new ApiError(500, `${field} already exists.`);
  }

  // Invalid Mongo ObjectId
  if (err.name === "CastError") {
    error = new ApiError(400, `Invalid ${err.path}`);
  }

  const response = {
    success: false,
    statusCode: error.statusCode,
    message: error.message,
    errors: error.errors || [],
  };

  // Development mode
  if (process.env.NODE_ENV === "development") {
    response.stack = error.stack;
  }

  // Log server errors
  if (error.statusCode >= 500) {
    console.error(error);
  }

  return res.status(error.statusCode).json(response);
};

export { errorHandler };
