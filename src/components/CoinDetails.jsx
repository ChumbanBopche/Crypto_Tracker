import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'; // Import chart components
import './CoinDetails.css';

function CoinDetails() {
  const { id } = useParams();
  const [coinData, setCoinData] = useState(null);
  const [historicalData, setHistoricalData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchCoinData = async () => {
      try {
        setLoading(true);
        const coinResponse = await axios.get(`https://api.coingecko.com/api/v3/coins/${id}`);
        setCoinData(coinResponse.data);

        const historicalResponse = await axios.get(`https://api.coingecko.com/api/v3/coins/${id}/market_chart`, {
          params: {
            vs_currency: 'usd',
            days: 30,
          },
        });
        setHistoricalData(historicalResponse.data.prices);

        setLoading(false);
      } catch (err) {
        setError(err);
        setLoading(false);
      }
    };

    fetchCoinData();
  }, [id]);

  if (loading) {
    return <div className="loading-state">Loading coin data...</div>;
  }

  if (error) {
    return (
      <div className="error-state">
        <p>Error: {error.message}</p>
        <Link to="/">Go back to the list</Link>
      </div>
    );
  }

  // Format historical data for the chart
  const formattedData = historicalData.map(item => ({
    date: new Date(item[0]).toLocaleDateString(),
    price: item[1],
  }));

  return (
    <div className="coin-details-container">
      <Link to="/" className="back-button">&larr; Back to List</Link>
      <div className="coin-info-header">
        <img src={coinData.image.large} alt={`${coinData.name} logo`} className="coin-logo" />
        <h1 className="coin-name">{coinData.name} ({coinData.symbol.toUpperCase()})</h1>
      </div>
      <div className="price-details">
        <p>Current Price: **${coinData.market_data.current_price.usd.toLocaleString()}**</p>
        <p>Market Cap: **${coinData.market_data.market_cap.usd.toLocaleString()}**</p>
      </div>

      <div className="chart-container">
        <h2>30-Day Price Chart</h2>
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={formattedData}>
            <XAxis dataKey="date" />
            <YAxis domain={['auto', 'auto']} />
            <Tooltip formatter={(value) => `$${value.toFixed(2).toLocaleString()}`} />
            <Line type="monotone" dataKey="price" stroke="#8884d8" dot={false} strokeWidth={2} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

export default CoinDetails;