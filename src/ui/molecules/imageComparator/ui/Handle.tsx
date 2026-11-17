import React from 'react';

import classes from './Handle.module.scss';

export default function Handle() {
  return (
    <div className={classes.handle}>
      <div className={classes.handle__filler} />
      <svg xmlns="http://www.w3.org/2000/svg" width="33" height="33" viewBox="0 0 33 33" fill="none" className={classes.handle__thumb}>
        <circle cx="16.3264" cy="16.7432" r="15.5" fill="#ECF3F9" stroke="#0055AE" />
        <path d="M19.6367 13.4326L22.947 16.743L19.6367 20.0533" stroke="#0055AE" strokeWidth="2" />
        <path d="M13.016 13.4326L9.70565 16.743L13.016 20.0533" stroke="#0055AE" strokeWidth="2" />
      </svg>
    </div>
  );
}
