// Only the explicit release configuration enables production behavior.
export const isRelease = import.meta.env.PUBLIC_RELEASE === true;
