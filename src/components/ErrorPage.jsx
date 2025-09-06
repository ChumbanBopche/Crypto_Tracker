import React from 'react';
import { Link } from 'react-router-dom';
import './ErrorPage.css';

function ErrorPage({ message }) {
  return (
    <div className="error-page-container">
      <h1 className="error-title">Oops! Something went wrong.</h1>
      <p className="error-message">{message}</p>
      <p className="error-tip">Please check your internet connection or try again later.</p>
      <Link to="/" className="home-link">
        Go Back to Home
      </Link>
    </div>
  );
}

export default ErrorPage;