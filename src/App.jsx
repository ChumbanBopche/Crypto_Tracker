import { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { useLocation, Routes, Route, Link } from 'react-router-dom';
import CryptoList from './components/CryptoList';
import CoinDetails from './components/CoinDetails';
import Portfolio from './components/Portfolio';
import Spinner from './components/Spinner'; // Import Spinner
import ErrorPage from './components/ErrorPage'; // Import ErrorPage
import './App.css';

function App() {
  const [coins, setCoins] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [sortConfig, setSortConfig] = useState({ key: 'market_cap_rank', direction: 'ascending' });
  const [currentPage, setCurrentPage] = useState(1);
  const [coinsPerPage, setCoinsPerPage] = useState(25); // Set a reasonable number of coins per page

  useEffect(() => {
  const fetchCoins = async () => {
    try {
      const response = await axios.get('https://api.coingecko.com/api/v3/coins/markets', {
        params: {
          vs_currency: 'usd',
          order: 'market_cap_desc',
          per_page: coinsPerPage,
          page: currentPage, // Add the page parameter
          sparkline: false
        }
      });
      setCoins(response.data);
      setLoading(false);
    } catch (err) {
      setError(err);
      setLoading(false);
    }
  };
  fetchCoins();
  }, [currentPage]); // Add currentPage to the dependency array

  const sortedAndFilteredCoins = useMemo(() => {
    let sortableCoins = [...coins];

    const filtered = sortableCoins.filter(coin =>
      coin.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      coin.symbol.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (sortConfig.key !== null) {
      filtered.sort((a, b) => {
        if (a[sortConfig.key] < b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? -1 : 1;
        }
        if (a[sortConfig.key] > b[sortConfig.key]) {
          return sortConfig.direction === 'ascending' ? 1 : -1;
        }
        return 0;
      });
    }

    return filtered;
  }, [coins, searchTerm, sortConfig]);

  const handleSortChange = (e) => {
    const [key, direction] = e.target.value.split('-');
    setSortConfig({ key, direction });
  };
  
  if (loading) {
    return <Spinner />; // Render the Spinner component
  }

  if (error) {
    return <ErrorPage message={error.message} />; // Render the ErrorPage component
  }

  return (
    <div className="App">
      <div className="header-section">
        <h1 className="main-title">Cryptocurrency Price Tracker</h1>
        <p className="sub-heading">Real-time prices for the top 100 cryptocurrencies</p>
        <div className="controls-container">
          <div className="search-bar">
            <input
              type="text"
              placeholder="Search for a coin..."
              onChange={(e) => setSearchTerm(e.target.value)}
              value={searchTerm}
            />
          </div>
          <div className="sort-by-dropdown">
            <select onChange={handleSortChange} value={`${sortConfig.key}-${sortConfig.direction}`}>
              <option value="market_cap_rank-ascending">Default (Rank)</option>
              <option value="current_price-descending">Price (High to Low)</option>
              <option value="current_price-ascending">Price (Low to High)</option>
              <option value="market_cap-descending">Market Cap (High to Low)</option>
              <option value="market_cap-ascending">Market Cap (Low to High)</option>
              <option value="price_change_percentage_24h-descending">24h Change (High to Low)</option>
              <option value="price_change_percentage_24h-ascending">24h Change (Low to High)</option>
            </select>
          </div>
        </div>
        <Link to="/portfolio" className="portfolio-link">My Portfolio</Link>
      </div>
      <div className="main-content">
        <Routes>
          <Route path="/" element={<CryptoList coins={sortedAndFilteredCoins} />} />
          <Route path="/" element={<CryptoList coins={sortedAndFilteredCoins} />} />
          <Route path="/coin/:id" element={<CoinDetails />} />
          <Route path="/portfolio" element={<Portfolio />} />
        </Routes>
      </div>

    {/* Pagination Controls */}
    <div className="pagination-controls">
      <button onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))} disabled={currentPage === 1}>
        Previous
      </button>
      <span>Page {currentPage}</span>
      <button onClick={() => setCurrentPage(prev => prev + 1)}>
        Next
      </button>
    </div>
    </div>
  );
}

export default App;