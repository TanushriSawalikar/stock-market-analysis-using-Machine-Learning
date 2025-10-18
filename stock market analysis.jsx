import React, { useState } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { TrendingUp, AlertCircle, BarChart3 } from 'lucide-react';

const StockMLPredictor = () => {
  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);

  // Simulated historical data for Mahindra & Mahindra
  const generateHistoricalData = () => {
    const data = [];
    let price = 1200; // Starting price
    const today = new Date();
    
    for (let i = 60; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Simulate price movement with trend and volatility
      const trend = 0.1;
      const volatility = Math.random() * 40 - 20;
      price = price + trend + volatility;
      price = Math.max(price, 1000); // Floor price
      
      data.push({
        date: date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
        price: parseFloat(price.toFixed(2)),
        actual: true
      });
    }
    return data;
  };

  const [historicalData] = useState(generateHistoricalData());

  // Simple ML simulation using moving averages and trend analysis
  const runPrediction = () => {
    setLoading(true);
    
    setTimeout(() => {
      // Extract last 30 days for prediction
      const recentData = historicalData.slice(-30);
      const prices = recentData.map(d => d.price);
      
      // Calculate features
      const sma5 = prices.slice(-5).reduce((a, b) => a + b, 0) / 5;
      const sma10 = prices.slice(-10).reduce((a, b) => a + b, 0) / 10;
      const sma30 = prices.reduce((a, b) => a + b, 0) / 30;
      
      // Calculate volatility
      const returns = prices.slice(1).map((p, i) => (p - prices[i]) / prices[i]);
      const volatility = Math.sqrt(returns.reduce((a, b) => a + b * b, 0) / returns.length);
      
      // Trend calculation
      const recentTrend = (prices[prices.length - 1] - prices[0]) / prices[0];
      
      // Generate predictions (next 7 days)
      const predictions = [];
      let lastPrice = prices[prices.length - 1];
      const today = new Date();
      
      // ML-like prediction logic
      const momentum = sma5 > sma10 ? 1 : -1;
      const trendStrength = Math.abs(recentTrend) * 100;
      
      for (let i = 1; i <= 7; i++) {
        const date = new Date(today);
        date.setDate(date.getDate() + i);
        
        // Prediction formula combining multiple factors
        const trendComponent = lastPrice * (recentTrend / 30);
        const momentumComponent = momentum * (trendStrength / 10);
        const volatilityComponent = (Math.random() - 0.5) * volatility * lastPrice * 2;
        
        lastPrice = lastPrice + trendComponent + momentumComponent + volatilityComponent;
        
        predictions.push({
          date: date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' }),
          price: parseFloat(lastPrice.toFixed(2)),
          predicted: true,
          confidence: Math.max(60, Math.min(85, 75 - i * 2)) // Decreasing confidence
        });
      }
      
      // Calculate metrics
      const priceChange = ((predictions[6].price - prices[prices.length - 1]) / prices[prices.length - 1] * 100).toFixed(2);
      const signal = priceChange > 0 ? 'Bullish' : 'Bearish';
      
      setPrediction({
        data: [...historicalData.slice(-20), ...predictions],
        metrics: {
          currentPrice: prices[prices.length - 1].toFixed(2),
          predictedPrice: predictions[6].price.toFixed(2),
          priceChange: priceChange,
          signal: signal,
          sma5: sma5.toFixed(2),
          sma10: sma10.toFixed(2),
          sma30: sma30.toFixed(2),
          volatility: (volatility * 100).toFixed(2)
        }
      });
      
      setLoading(false);
    }, 2000);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-6">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <div className="flex items-center gap-3 mb-2">
            <BarChart3 className="w-8 h-8 text-indigo-600" />
            <h1 className="text-3xl font-bold text-gray-800">Mahindra & Mahindra Stock Predictor</h1>
          </div>
          <p className="text-gray-600">ML-based stock price prediction model (Educational Purpose Only)</p>
        </div>

        {/* Warning Banner */}
        <div className="bg-yellow-50 border-l-4 border-yellow-400 p-4 mb-6 rounded">
          <div className="flex items-start">
            <AlertCircle className="w-5 h-5 text-yellow-600 mt-0.5 mr-3" />
            <div>
              <p className="text-sm text-yellow-800 font-semibold">Educational Model Only</p>
              <p className="text-sm text-yellow-700 mt-1">
                This is a simulated model for learning purposes. Do not use for actual trading decisions. 
                Real stock predictions require extensive data, advanced algorithms, and professional analysis.
              </p>
            </div>
          </div>
        </div>

        {/* Control Panel */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
          <button
            onClick={runPrediction}
            disabled={loading}
            className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-gray-400 text-white font-semibold py-3 px-6 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                Running ML Model...
              </>
            ) : (
              <>
                <TrendingUp className="w-5 h-5" />
                Generate 7-Day Prediction
              </>
            )}
          </button>
        </div>

        {/* Results */}
        {prediction && (
          <>
            {/* Metrics Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-gray-600 mb-1">Current Price</p>
                <p className="text-2xl font-bold text-gray-800">₹{prediction.metrics.currentPrice}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-gray-600 mb-1">Predicted (7D)</p>
                <p className="text-2xl font-bold text-indigo-600">₹{prediction.metrics.predictedPrice}</p>
              </div>
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-gray-600 mb-1">Change</p>
                <p className={`text-2xl font-bold ${prediction.metrics.priceChange > 0 ? 'text-green-600' : 'text-red-600'}`}>
                  {prediction.metrics.priceChange > 0 ? '+' : ''}{prediction.metrics.priceChange}%
                </p>
              </div>
              <div className="bg-white rounded-lg shadow p-4">
                <p className="text-sm text-gray-600 mb-1">Signal</p>
                <p className={`text-2xl font-bold ${prediction.metrics.signal === 'Bullish' ? 'text-green-600' : 'text-red-600'}`}>
                  {prediction.metrics.signal}
                </p>
              </div>
            </div>

            {/* Chart */}
            <div className="bg-white rounded-lg shadow-lg p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">Price Prediction Chart</h2>
              <ResponsiveContainer width="100%" height={400}>
                <LineChart data={prediction.data}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="date" />
                  <YAxis domain={['auto', 'auto']} />
                  <Tooltip 
                    formatter={(value, name) => {
                      if (name === 'Predicted Price') return [`₹${value}`, name];
                      return [`₹${value}`, name];
                    }}
                  />
                  <Legend />
                  <Line 
                    type="monotone" 
                    dataKey="price" 
                    stroke="#4f46e5" 
                    strokeWidth={2}
                    name="Historical Price"
                    dot={false}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="predicted" 
                    stroke="#10b981" 
                    strokeWidth={2}
                    strokeDasharray="5 5"
                    name="Predicted Price"
                    dot={{ r: 4 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>

            {/* Technical Indicators */}
            <div className="bg-white rounded-lg shadow-lg p-6">
              <h2 className="text-xl font-semibold mb-4 text-gray-800">Technical Indicators</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="border-l-4 border-blue-500 pl-4">
                  <p className="text-sm text-gray-600">SMA (5-day)</p>
                  <p className="text-lg font-semibold text-gray-800">₹{prediction.metrics.sma5}</p>
                </div>
                <div className="border-l-4 border-indigo-500 pl-4">
                  <p className="text-sm text-gray-600">SMA (10-day)</p>
                  <p className="text-lg font-semibold text-gray-800">₹{prediction.metrics.sma10}</p>
                </div>
                <div className="border-l-4 border-purple-500 pl-4">
                  <p className="text-sm text-gray-600">SMA (30-day)</p>
                  <p className="text-lg font-semibold text-gray-800">₹{prediction.metrics.sma30}</p>
                </div>
                <div className="border-l-4 border-pink-500 pl-4">
                  <p className="text-sm text-gray-600">Volatility</p>
                  <p className="text-lg font-semibold text-gray-800">{prediction.metrics.volatility}%</p>
                </div>
              </div>
            </div>

            {/* Model Info */}
            <div className="bg-blue-50 rounded-lg p-4 mt-6">
              <h3 className="font-semibold text-blue-900 mb-2">Model Features Used:</h3>
              <ul className="text-sm text-blue-800 space-y-1">
                <li>• Moving Averages (SMA 5, 10, 30)</li>
                <li>• Price Momentum Analysis</li>
                <li>• Historical Volatility Calculation</li>
                <li>• Trend Strength Indicators</li>
              </ul>
            </div>
          </>
        )}
      </div>
    </div>
  );
};
