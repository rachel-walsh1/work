# Stock Market Prediction Game 📈

A fun and interactive web-based game where players predict stock price movements using real market data from Alpha Vantage API.

## 🎮 How to Play

1. **Enter a Stock Ticker**: Input any valid stock symbol (e.g., MSFT, AAPL, GOOGL)
2. **View Historical Data**: See 7 days of price history leading up to a randomly selected start date
3. **Make Predictions**: Predict whether the stock price will go up or down the next day
4. **Track Your Score**: Earn points for correct predictions and see how well you can read the market
5. **Continue Playing**: Keep making predictions day by day until you decide to start a new game

## 🚀 Features

- **Real Stock Data**: Uses Alpha Vantage API for authentic market data
- **Interactive Charts**: Beautiful line charts showing price movements over time
- **Smart Date Selection**: Automatically selects random weekday start dates (avoiding holidays)
- **Responsive Design**: Works on desktop and mobile devices
- **Error Handling**: Validates stock tickers and provides helpful error messages
- **Continuous Gameplay**: Seamlessly continue predicting day after day

## 🛠️ Technologies Used

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Charts**: Chart.js for interactive data visualization
- **API**: Alpha Vantage for real-time stock market data
- **Deployment**: GitHub Pages with automated CI/CD

## 📊 Game Mechanics

- **Date Range**: Start dates are randomly selected between 1-100 days ago
- **Historical Context**: Shows 7 days of price history before the prediction period
- **Real-time Updates**: Chart updates with each new day's data after prediction
- **Scoring System**: Simple scoring - 1 point per correct prediction
- **Data Validation**: Ensures only valid stock tickers and sufficient data

## 🎯 Educational Value

This game helps players:
- Learn about stock market volatility and unpredictability
- Practice analyzing price charts and trends
- Understand that stock prediction is extremely challenging
- Experience real market data and price movements

## 🔧 Setup and Deployment

The game is automatically deployed to GitHub Pages. To run locally:

1. Clone the repository
2. Open `index.html` in a web browser
3. No build process required - it's a pure client-side application

## 📝 API Usage

This application uses the Alpha Vantage API with the following endpoint:
- **Function**: TIME_SERIES_DAILY
- **Output Size**: Full (for maximum historical data)
- **Data Points**: Daily closing prices, volume, high/low values

## 🎨 Design Principles

- **Clean UI**: Modern, gradient-based design with intuitive controls
- **Accessibility**: High contrast colors and readable fonts
- **Performance**: Efficient API calls and chart rendering
- **User Experience**: Clear feedback, loading states, and error handling

## 🚀 Live Demo

The game is deployed and available at: [Your GitHub Pages URL]

---

**Disclaimer**: This is a game for educational and entertainment purposes only. Stock market predictions are inherently uncertain, and this game should not be used as the basis for actual investment decisions.