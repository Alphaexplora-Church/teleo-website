import React from 'react';

/** Small spinner for buttons; the button's own text says what is happening. */
const Spinner: React.FC = () => (
  <span
    aria-hidden="true"
    className="inline-block h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent motion-reduce:animate-none"
  />
);

export default Spinner;
