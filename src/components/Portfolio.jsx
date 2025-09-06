import React, { useState, useEffect } from 'react';
import axios from 'axios';
import './Portfolio.css';

function Portfolio() {
  const [transactions, setTransactions] = useState([]);
  const [currentPrices, setCurrentPrices] = useState({});
  const [totalValue, setTotalValue] = useState(0);
  
  // State for the form
  const [coin, setCoin] = useState('');
  const [amount, setAmount] = useState('');
  const [price, setPrice] = useState('');

  // This useEffect will load transactions from local storage when the component mounts
  useEffect(() => {
    const savedTransactions = JSON.parse(localStorage.getItem('cryptoTransactions')) || [];
    setTransactions(savedTransactions);
  }, []);

  // This useEffect will update the portfolio and fetch prices whenever transactions change
  useEffect(() => {
    if (transactions.length > 0) {
      const uniqueCoins = [...new Set(transactions.map(tx => tx.coin.toLowerCase()))];
      const fetchPrices = async () => {
        try {
          const response = await axios.get('https://api.coingecko.com/api/v3/simple/price', {
            params: {
              ids: uniqueCoins.join(','),
              vs_currencies: 'usd',
            }
          });
          setCurrentPrices(response.data);
        } catch (error) {
          console.error("Error fetching prices:", error);
        }
      };
      fetchPrices();
    } else {
      setCurrentPrices({});
    }
  }, [transactions]);

  // This useEffect calculates the total portfolio value whenever prices or transactions change
  useEffect(() => {
    let total = 0;
    transactions.forEach(tx => {
      const livePrice = currentPrices[tx.coin.toLowerCase()]?.usd;
      if (livePrice) {
        const liveTotal = tx.amount * livePrice;
        total += liveTotal;
      }
    });
    setTotalValue(total);
  }, [transactions, currentPrices]);
  
  const handleSubmit = (e) => {
    e.preventDefault();
    if (coin && amount && price) {
      const newTransaction = {
        id: Date.now(),
        coin,
        amount: parseFloat(amount),
        price: parseFloat(price),
      };
      const newTransactions = [...transactions, newTransaction];
      setTransactions(newTransactions);
      // Save to local storage
      localStorage.setItem('cryptoTransactions', JSON.stringify(newTransactions));
      // Reset form fields
      setCoin('');
      setAmount('');
      setPrice('');
    }
  };

  const calculateProfitLoss = (tx) => {
    const livePrice = currentPrices[tx.coin.toLowerCase()]?.usd;
    if (livePrice) {
      const cost = tx.amount * tx.price;
      const liveValue = tx.amount * livePrice;
      const profitLoss = liveValue - cost;
      return profitLoss.toFixed(2);
    }
    return 'N/A';
  };

  const handleDelete = (id) => {
  const updatedTransactions = transactions.filter(tx => tx.id !== id);
  setTransactions(updatedTransactions);
  localStorage.setItem('cryptoTransactions', JSON.stringify(updatedTransactions));
};

  return (
    <div className="portfolio-container">
      <h1>Your Portfolio</h1>
      
      {/* Transaction Form */}
      <form onSubmit={handleSubmit} className="add-transaction-form">
        <input 
          type="text" 
          placeholder="Coin Symbol (e.g., BTC)" 
          value={coin}
          onChange={(e) => setCoin(e.target.value)}
          required
        />
        <input 
          type="number" 
          placeholder="Amount" 
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
        />
        <input 
          type="number" 
          placeholder="Purchase Price" 
          value={price}
          onChange={(e) => setPrice(e.target.value)}
          required
        />
        <button type="submit">Add Transaction</button>
      </form>
      
      {/* Portfolio Summary */}
      <div className="portfolio-summary">
        <h2>Total Portfolio Value: ${totalValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h2>
      </div>

      {/* Transactions List */}
      <div className="transactions-list">
  <h3>Transactions</h3>
  {transactions.length > 0 ? (
    <ul>
      {transactions.map(tx => (
        <li key={tx.id}>
          <div>
            <p className="coin-symbol">{tx.coin.toUpperCase()}</p>
            <p>{tx.amount} @ ${tx.price.toLocaleString()}</p>
          </div>
          <div className="value-info">
            <p>Current Value: **${(tx.amount * (currentPrices[tx.coin.toLowerCase()]?.usd || tx.price)).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}**</p>
            <p className="profit-loss" style={{ color: calculateProfitLoss(tx) >= 0 ? 'green' : 'red' }}>
              P/L: ${calculateProfitLoss(tx)}
            </p>
          </div>
          <button onClick={() => handleDelete(tx.id)} className="delete-button">X</button> {/* This is the new button */}
        </li>
      ))}
    </ul>
  ) : (
    <p>No transactions added yet.</p>
  )}
</div>
    </div>
  );
}

export default Portfolio;