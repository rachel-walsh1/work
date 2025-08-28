class StockPredictionGame {
    constructor() {
        this.apiKey = 'AZ9DV49O8C98Z3WO';
        this.baseUrl = 'https://www.alphavantage.co/query';
        this.stockData = null;
        this.currentTicker = '';
        this.currentDateIndex = 0;
        this.score = 0;
        this.gameData = [];
        this.chart = null;
        this.isGameActive = false;
        
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        const tickerInput = document.getElementById('ticker-input');
        const submitButton = document.getElementById('submit-ticker');
        const predictUpBtn = document.getElementById('predict-up');
        const predictDownBtn = document.getElementById('predict-down');
        const continueBtn = document.getElementById('continue-game');
        const newGameBtn = document.getElementById('new-game');

        submitButton.addEventListener('click', () => this.startGame());
        tickerInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.startGame();
        });
        
        predictUpBtn.addEventListener('click', () => this.makePrediction('up'));
        predictDownBtn.addEventListener('click', () => this.makePrediction('down'));
        continueBtn.addEventListener('click', () => this.continueGame());
        newGameBtn.addEventListener('click', () => this.resetGame());
    }

    async startGame() {
        const ticker = document.getElementById('ticker-input').value.trim().toUpperCase();
        
        if (!ticker) {
            this.showError('Please enter a stock ticker symbol');
            return;
        }

        this.showLoading(true);
        this.clearError();
        
        try {
            await this.fetchStockData(ticker);
            this.currentTicker = ticker;
            this.setupGame();
            this.showGameSection();
        } catch (error) {
            this.showError(error.message);
        } finally {
            this.showLoading(false);
        }
    }

    async fetchStockData(ticker) {
        const url = `${this.baseUrl}?function=TIME_SERIES_DAILY&symbol=${ticker}&apikey=${this.apiKey}&outputsize=full`;
        
        try {
            const response = await fetch(url);
            const data = await response.json();
            
            // Check for API errors
            if (data['Error Message']) {
                throw new Error(`Invalid stock ticker: ${ticker}. Please check the symbol and try again.`);
            }
            
            if (data['Note']) {
                throw new Error('API call frequency limit reached. Please try again in a moment.');
            }
            
            if (!data['Time Series (Daily)']) {
                throw new Error('Unable to fetch stock data. Please check the ticker symbol and try again.');
            }
            
            this.stockData = data;
            return data;
            
        } catch (error) {
            if (error.message.includes('fetch')) {
                throw new Error('Network error. Please check your internet connection and try again.');
            }
            throw error;
        }
    }

    setupGame() {
        const timeSeries = this.stockData['Time Series (Daily)'];
        const dates = Object.keys(timeSeries).sort((a, b) => new Date(b) - new Date(a));
        
        // Generate random start date (1-100 days ago, weekday, non-holiday)
        const startDate = this.generateRandomStartDate(dates);
        const startIndex = dates.indexOf(startDate);
        
        if (startIndex === -1 || startIndex < 7) {
            throw new Error('Insufficient data for the selected period. Please try a different stock.');
        }
        
        // Prepare game data (7 days before start date + start date + future dates)
        this.gameData = [];
        for (let i = startIndex + 7; i >= 0; i--) {
            const date = dates[i];
            const dayData = timeSeries[date];
            this.gameData.push({
                date: date,
                price: parseFloat(dayData['4. close']),
                open: parseFloat(dayData['1. open']),
                high: parseFloat(dayData['2. high']),
                low: parseFloat(dayData['3. low']),
                volume: parseInt(dayData['5. volume'])
            });
        }
        
        // Set current date index to the start date (after 7 days of historical data)
        this.currentDateIndex = 7;
        this.score = 0;
        this.isGameActive = true;
        
        this.updateGameDisplay();
        this.createChart();
    }

    generateRandomStartDate(dates) {
        const today = new Date();
        const oneWeekAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);
        const hundredDaysAgo = new Date(today.getTime() - 100 * 24 * 60 * 60 * 1000);
        
        // Filter dates that are weekdays and within our range
        const validDates = dates.filter(dateStr => {
            const date = new Date(dateStr);
            const dayOfWeek = date.getDay();
            
            // Check if it's a weekday (Monday = 1, Friday = 5)
            const isWeekday = dayOfWeek >= 1 && dayOfWeek <= 5;
            
            // Check if it's within our date range
            const isInRange = date <= oneWeekAgo && date >= hundredDaysAgo;
            
            // Simple holiday check (you could expand this)
            const isNotObviousHoliday = !this.isLikelyHoliday(date);
            
            return isWeekday && isInRange && isNotObviousHoliday;
        });
        
        if (validDates.length === 0) {
            throw new Error('No valid start dates found. Please try a different stock.');
        }
        
        // Select random date from valid dates
        const randomIndex = Math.floor(Math.random() * validDates.length);
        return validDates[randomIndex];
    }

    isLikelyHoliday(date) {
        const month = date.getMonth() + 1;
        const day = date.getDate();
        
        // Basic US holiday check
        const holidays = [
            '1-1',   // New Year's Day
            '7-4',   // Independence Day
            '12-25', // Christmas
        ];
        
        const dateStr = `${month}-${day}`;
        return holidays.includes(dateStr);
    }

    createChart() {
        const ctx = document.getElementById('price-chart').getContext('2d');
        
        if (this.chart) {
            this.chart.destroy();
        }
        
        const labels = this.gameData.slice(0, this.currentDateIndex + 1).map(d => 
            new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        );
        const prices = this.gameData.slice(0, this.currentDateIndex + 1).map(d => d.price);
        
        this.chart = new Chart(ctx, {
            type: 'line',
            data: {
                labels: labels,
                datasets: [{
                    label: `${this.currentTicker} Stock Price`,
                    data: prices,
                    borderColor: '#667eea',
                    backgroundColor: 'rgba(102, 126, 234, 0.1)',
                    borderWidth: 3,
                    fill: true,
                    tension: 0.2,
                    pointBackgroundColor: '#667eea',
                    pointBorderColor: '#ffffff',
                    pointBorderWidth: 2,
                    pointRadius: 6,
                    pointHoverRadius: 8
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: true,
                        position: 'top'
                    }
                },
                scales: {
                    x: {
                        title: {
                            display: true,
                            text: 'Date'
                        }
                    },
                    y: {
                        title: {
                            display: true,
                            text: 'Price ($)'
                        },
                        beginAtZero: false
                    }
                },
                elements: {
                    point: {
                        hoverBackgroundColor: '#764ba2'
                    }
                }
            }
        });
    }

    updateGameDisplay() {
        const currentData = this.gameData[this.currentDateIndex];
        const stockInfo = this.stockData['Meta Data'];
        
        document.getElementById('stock-name').textContent = 
            `${stockInfo['2. Symbol']} - ${stockInfo['1. Information']}`;
        document.getElementById('current-date').textContent = 
            new Date(currentData.date).toLocaleDateString('en-US', { 
                weekday: 'long', 
                year: 'numeric', 
                month: 'long', 
                day: 'numeric' 
            });
        document.getElementById('current-price').textContent = `$${currentData.price.toFixed(2)}`;
        document.getElementById('score').textContent = this.score;
    }

    makePrediction(direction) {
        if (!this.isGameActive || this.currentDateIndex >= this.gameData.length - 1) {
            return;
        }

        const currentPrice = this.gameData[this.currentDateIndex].price;
        const nextPrice = this.gameData[this.currentDateIndex + 1].price;
        const actualDirection = nextPrice > currentPrice ? 'up' : 'down';
        const isCorrect = direction === actualDirection;
        
        if (isCorrect) {
            this.score++;
        }
        
        this.showResult(isCorrect, direction, currentPrice, nextPrice);
        this.disablePredictionButtons();
    }

    showResult(isCorrect, prediction, currentPrice, nextPrice) {
        const resultDisplay = document.getElementById('result-display');
        const resultMessage = document.getElementById('result-message');
        
        const priceChange = nextPrice - currentPrice;
        const percentChange = (priceChange / currentPrice * 100).toFixed(2);
        const actualDirection = nextPrice > currentPrice ? 'up' : 'down';
        const arrow = actualDirection === 'up' ? '📈' : '📉';
        
        let message = '';
        if (isCorrect) {
            message = `🎉 Correct! You predicted ${prediction} and the price went ${actualDirection}.\n`;
            resultDisplay.className = 'result-display correct';
        } else {
            message = `❌ Wrong! You predicted ${prediction} but the price went ${actualDirection}.\n`;
            resultDisplay.className = 'result-display incorrect';
        }
        
        message += `${arrow} Price changed from $${currentPrice.toFixed(2)} to $${nextPrice.toFixed(2)} `;
        message += `(${priceChange >= 0 ? '+' : ''}${priceChange.toFixed(2)}, ${percentChange}%)`;
        
        resultMessage.textContent = message;
        resultDisplay.style.display = 'block';
    }

    continueGame() {
        if (this.currentDateIndex >= this.gameData.length - 1) {
            this.endGame();
            return;
        }
        
        this.currentDateIndex++;
        this.updateGameDisplay();
        this.updateChart();
        this.enablePredictionButtons();
        document.getElementById('result-display').style.display = 'none';
        
        // Check if we've reached the end of available data
        if (this.currentDateIndex >= this.gameData.length - 1) {
            this.endGame();
        }
    }

    updateChart() {
        if (!this.chart) return;
        
        const labels = this.gameData.slice(0, this.currentDateIndex + 1).map(d => 
            new Date(d.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
        );
        const prices = this.gameData.slice(0, this.currentDateIndex + 1).map(d => d.price);
        
        this.chart.data.labels = labels;
        this.chart.data.datasets[0].data = prices;
        this.chart.update();
    }

    endGame() {
        this.isGameActive = false;
        const resultDisplay = document.getElementById('result-display');
        const resultMessage = document.getElementById('result-message');
        
        resultMessage.textContent = `🏁 Game Over! Final Score: ${this.score} correct predictions.\nNo more data available for this period.`;
        resultDisplay.className = 'result-display';
        resultDisplay.style.display = 'block';
        
        document.getElementById('continue-game').style.display = 'none';
        this.disablePredictionButtons();
    }

    resetGame() {
        this.isGameActive = false;
        this.score = 0;
        this.currentDateIndex = 0;
        this.gameData = [];
        this.currentTicker = '';
        
        if (this.chart) {
            this.chart.destroy();
            this.chart = null;
        }
        
        document.getElementById('ticker-input').value = '';
        document.getElementById('game-section').style.display = 'none';
        document.getElementById('ticker-section').style.display = 'block';
        document.getElementById('result-display').style.display = 'none';
        document.getElementById('continue-game').style.display = 'block';
        this.clearError();
    }

    disablePredictionButtons() {
        document.getElementById('predict-up').disabled = true;
        document.getElementById('predict-down').disabled = true;
    }

    enablePredictionButtons() {
        document.getElementById('predict-up').disabled = false;
        document.getElementById('predict-down').disabled = false;
    }

    showGameSection() {
        document.getElementById('ticker-section').style.display = 'none';
        document.getElementById('game-section').style.display = 'block';
        this.enablePredictionButtons();
    }

    showLoading(show) {
        const loading = document.getElementById('loading');
        const submitButton = document.getElementById('submit-ticker');
        
        loading.style.display = show ? 'flex' : 'none';
        submitButton.disabled = show;
    }

    showError(message) {
        const errorElement = document.getElementById('error-message');
        errorElement.textContent = message;
        errorElement.classList.add('show');
    }

    clearError() {
        const errorElement = document.getElementById('error-message');
        errorElement.classList.remove('show');
    }
}

// Initialize the game when the page loads
document.addEventListener('DOMContentLoaded', () => {
    new StockPredictionGame();
});