import React from 'react';
import { Link } from 'react-router-dom';
import './CryptoList.css';

function CryptoList({ coins }) { // No more 'requestSort' prop
  return (
    <div className="crypto-list-container">
      
      {coins.length === 0 ? (
        <p className="no-results-message">No coins match your search.</p>
      ) : (
        coins.map(coin => (
          <Link to={`/coin/${coin.id}`} key={coin.id} className="crypto-card-link">
            <div className="crypto-card">
              <img src={coin.image} alt={`${coin.name} logo`} className="crypto-icon" />
              <div className="crypto-info">
                <h2 className="crypto-name">{coin.name}</h2>
                <p className="crypto-symbol">{coin.symbol.toUpperCase()}</p>
              </div>
              <div className="crypto-price-info">
                <p className="crypto-price">${coin.current_price.toLocaleString()}</p>
                <p className="price-change" style={{ color: coin.price_change_percentage_24h > 0 ? 'green' : 'red' }}>
                  {coin.price_change_percentage_24h.toFixed(2)}%
                </p>
              </div>
            </div>
          </Link>
        ))
      )}
    </div>
  );
}

export default CryptoList;