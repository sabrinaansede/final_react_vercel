const MIN_JWT_SECRET_BYTES = 24;

export const getJwtSecret = () => {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < MIN_JWT_SECRET_BYTES) {
    throw new Error(`JWT_SECRET must be configured with at least ${MIN_JWT_SECRET_BYTES} bytes`);
  }
  return secret;
};

export const assertJwtSecretConfigured = () => getJwtSecret();
