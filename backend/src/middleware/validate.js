export function validateBody(schema) {
  return (req, _res, next) => {
    const result = schema.safeParse(req.body);
    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join('.'),
        message: issue.message,
      }));
      return next({
        statusCode: 400,
        message: details[0]?.message || 'Validation failed.',
        details,
        isOperational: true,
      });
    }
    req.body = result.data;
    next();
  };
}
