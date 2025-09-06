import React from 'react';
import './Spinner.css';
import bitcoinIcon from '../assets/bitcoin.png'; // Make sure the path is correct

function Spinner() {
  return (
    <div className="spinner-container">
      <img src={bitcoinIcon} alt="Bitcoin icon" className="bitcoin-spinner" />
    </div>
  );
}

export default Spinner;