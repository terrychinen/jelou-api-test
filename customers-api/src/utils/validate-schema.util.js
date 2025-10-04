export const validateSchema = (schema) => async (req, res, next) => {
  try {
    await schema.parseAsync({
      body: req.body,
      params: req.params,
      query: req.query,
    });
    return next();
  } catch (error) {
    const errors = error.issues.map(issue => ({
        path: issue.path.join('.'),
        message: issue.message,
    }));

    return res.status(400).json({
      message: 'Input data validation failed',
      errors,
    });
  }
};
