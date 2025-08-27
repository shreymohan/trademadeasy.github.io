// Complete Trading Application JavaScript Code

// Global Variables
let authSystem, optionChainManager, portfolioManager, marketDataService, chartManager, orderManager, riskManager;

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

function initializeApp() {
    // Initialize all managers
    authSystem = new AuthSystem();
    optionChainManager = new OptionChainManager();
    portfolioManager = new PortfolioManager();
    marketDataService = new MarketDataService();
    chartManager = new ChartManager();
    orderManager = new OrderManager();
    riskManager = new RiskManager();

    // Check if user is logged in
    const currentUser = JSON.parse(localStorage.getItem('currentUser') || 'null');
    if (currentUser) {
        authSystem.currentUser = currentUser;
        showDashboard();
        loadDashboardData();
    } else {
        showLogin();
    }
}

function setupEventListeners() {
    // Login Form
    document.getElementById('loginForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const email = document.getElementById('email').value;
        const password = document.getElementById('password').value;
        
        const result = await authSystem.login(email, password);
        if (result.success) {
            showDashboard();
            loadDashboardData();
            showToast('Login successful!', 'success');
        } else {
            showToast(result.error, 'error');
        }
    });

    // Register Form
    document.getElementById('registerForm').addEventListener('submit', async function(e) {
        e.preventDefault();
        const userData = {
            name: document.getElementById('regName').value,
            email: document.getElementById('regEmail').value,
            password: document.getElementById('regPassword').value,
            phone: document.getElementById('regPhone').value
        };
        
        const result = await authSystem.register(userData);
        if (result.success) {
            showToast('Registration successful! Please login.', 'success');
            showLogin();
        } else {
            showToast(result.error, 'error');
        }
    });

    // Order Form
    document.getElementById('orderForm').addEventListener('submit', function(e) {
        e.preventDefault();
        placeOrder();
    });
}

// Authentication System
class AuthSystem {
    constructor() {
        this.currentUser = null;
        this.users = JSON.parse(localStorage.getItem('users')) || [];
    }

    async login(email, password) {
        // Demo login - accept any email/password
        const user = {
            id: Date.now(),
            name: 'John Doe',
            email: email,
            phone: '+91 98765 43210',
            subscription: 'premium'
        };

        this.currentUser = user;
        localStorage.setItem('currentUser', JSON.stringify(user));
        return {success: true};
    }

    async register(userData) {
        const newUser = {
            id: Date.now(),
            ...userData,
            createdAt: new Date(),
            subscription: 'free'
        };

        this.users.push(newUser);
        localStorage.setItem('users', JSON.stringify(this.users));
        return {success: true, user: newUser};
    }

    logout() {
        this.currentUser = null;
        localStorage.removeItem('currentUser');
        showLogin();
    }
}

// Option Chain Manager
class OptionChainManager {
    constructor() {
        this.optionData = [];
        this.currentStock = 'NIFTY';
        this.updateInterval = null;
    }

    async fetchOptionChain(symbol) {
        this.currentStock = symbol;
        
        const mockData = {
            calls: [
                {strike: 21300, ltp: 320, oi: 85000, iv: 18.5, volume: 2800, chg: 5.2},
                {strike: 21400, ltp: 250, oi: 120000, iv: 17.2, volume: 4200, chg: 3.8},
                {strike: 21500, ltp: 180, oi: 195000, iv: 16.1, volume: 7500, chg: 2.1},
                {strike: 21600, ltp: 120, oi: 220000, iv: 15.3, volume: 9800, chg: -1.5},
                {strike: 21700, ltp: 75, oi: 180000, iv: 14.8, volume: 6200, chg: -2.8},
                {strike: 21800, ltp: 45, oi: 150000, iv: 14.2, volume: 4800, chg: -3.2},
                {strike: 21900, ltp: 25, oi: 95000, iv: 13.8, volume: 2200, chg: -1.8}
            ],
            puts: [
                {strike: 21300, ltp: 25, oi: 95000, iv: 14.2, volume: 2200, chg: -2.1},
                {strike: 21400, ltp: 45, oi: 140000, iv: 15.1, volume: 3800, chg: -1.8},
                {strike: 21500, ltp: 75, oi: 185000, iv: 16.2, volume: 6800, chg: 1.2},
                {strike: 21600, ltp: 120, oi: 210000, iv: 17.5, volume: 8500, chg: 2.8},
                {strike: 21700, ltp: 180, oi: 175000, iv: 18.8, volume: 7200, chg: 4.1},
                {strike: 21800, ltp: 250, oi: 130000, iv: 19.5, volume: 5500, chg: 3.5},
                {strike: 21900, ltp: 320, oi: 85000, iv: 20.2, volume: 3200, chg: 2.9}
            ]
        };
        
        this.optionData = mockData;
        this.renderOptionChain(mockData);
    }

    renderOptionChain(data) {
        const table = document.getElementById('optionTable');
        if (!table) return;
        
        let tableHTML = `
            <thead>
                <tr>
                    <th colspan="5">CALLS</th>
                    <th>Strike</th>
                    <th colspan="5">PUTS</th>
                </tr>
                <tr>
                    <th>OI</th>
                    <th>Volume</th>
                    <th>IV</th>
                    <th>LTP</th>
                    <th>Chg%</th>
                    <th>Strike</th>
                    <th>Chg%</th>
                    <th>LTP</th>
                    <th>IV</th>
                    <th>Volume</th>
                    <th>OI</th>
                </tr>
            </thead>
            <tbody>
        `;

        const strikes = [...new Set([
            ...data.calls.map(c => c.strike),
            ...data.puts.map(p => p.strike)
        ])].sort((a, b) => a - b);

        strikes.forEach(strike => {
            const call = data.calls.find(c => c.strike === strike);
            const put = data.puts.find(p => p.strike === strike);

            tableHTML += `
                <tr onclick="selectStrike(${strike})">
                    <td class="call-data">${call ? call.oi.toLocaleString() : '-'}</td>
                    <td class="call-data">${call ? call.volume.toLocaleString() : '-'}</td>
                    <td class="call-data">${call ? call.iv.toFixed(1) + '%' : '-'}</td>
                    <td class="call-data ltp">${call ? call.ltp.toFixed(2) : '-'}</td>
                    <td class="call-data ${call && call.chg > 0 ? 'positive' : 'negative'}">
                        ${call ? (call.chg > 0 ? '+' : '') + call.chg.toFixed(1) + '%' : '-'}
                    </td>
                    <td class="strike-price">${strike}</td>
                    <td class="put-data ${put && put.chg > 0 ? 'positive' : 'negative'}">
                        ${put ? (put.chg > 0 ? '+' : '') + put.chg.toFixed(1) + '%' : '-'}
                    </td>
                    <td class="put-data ltp">${put ? put.ltp.toFixed(2) : '-'}</td>
                    <td class="put-data">${put ? put.iv.toFixed(1) + '%' : '-'}</td>
                    <td class="put-data">${put ? put.volume.toLocaleString() : '-'}</td>
                    <td class="put-data">${put ? put.oi.toLocaleString() : '-'}</td>
                </tr>
            `;
        });

        tableHTML += '</tbody>';
        table.innerHTML = tableHTML;
    }

    startRealTimeUpdates() {
        this.updateInterval = setInterval(() => {
            this.fetchOptionChain(this.currentStock);
        }, 3000);
        showToast('Live updates started', 'success');
    }

    stopRealTimeUpdates() {
        if (this.updateInterval) {
            clearInterval(this.updateInterval);
            this.updateInterval = null;
        }
    }
}

// Portfolio Manager
class PortfolioManager {
    constructor() {
        this.positions = JSON.parse(localStorage.getItem('positions')) || [];
        this.watchlist = JSON.parse(localStorage.getItem('watchlist')) || ['NIFTY', 'BANKNIFTY', 'RELIANCE']);
    }

    addPosition(positionData) {
        const position = {
            id: Date.now(),
            ...positionData,
            addedAt: new Date(),
            pnl: 0,
            status: 'open'
        };
        
        this.positions.push(position);
        this.savePositions();
        this.renderPositions();
        showToast('Position added successfully', 'success');
    }

    closePosition(positionId, exitPrice) {
        const position = this.positions.find(p => p.id === positionId);
        if (position) {
            position.status = 'closed';
            position.exitPrice = exitPrice;
            position.closedAt = new Date();
            position.pnl = this.calculatePnL(position);
            this.savePositions();
            this.renderPositions();
            showToast('Position closed', 'success');
        }
    }

    calculatePnL(position) {
        const multiplier = position.quantity * (position.lotSize || 1);
        if (position.action === 'buy') {
            return (position.exitPrice - position.entryPrice) * multiplier;
        } else {
            return (position.entryPrice - position.exitPrice) * multiplier;
        }
    }

    renderPositions() {
        const container = document.getElementById('positionsContainer');
        if (!container) return;

        const openPositions = this.positions.filter(p => p.status === 'open');
        const totalPnL = this.getTotalPnL();

        let html = `
            <div class="positions-header">
                <h3>Open Positions</h3>
                <div class="position-stats">
                    <span class="total-positions">Total: ${openPositions.length}</span>
                    <span class="unrealized-pnl ${totalPnL >= 0 ? 'positive' : 'negative'}">P&L: ₹${totalPnL}</span>
                </div>
            </div>
            <div class="positions-table">
                <table>
                    <thead>
                        <tr>
                            <th>Symbol</th>
                            <th>Type</th>
                            <th>Strike</th>
                            <th>Qty</th>
                            <th>Entry</th>
                            <th>LTP</th>
                            <th>P&L</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        if (openPositions.length === 0) {
            html += `
                <tr>
                    <td colspan="8" style="text-align: center; padding: 40px; color: #666;">
                        No open positions. <a href="#" onclick="showOrderForm()">Place your first order</a>
                    </td>
                </tr>
            `;
        } else {
            openPositions.forEach(position => {
                const currentPnL = this.calculateCurrentPnL(position);
                html += `
                    <tr>
                        <td>${position.symbol}</td>
                        <td>${position.type.toUpperCase()}</td>
                        <td>${position.strike || '-'}</td>
                        <td>${position.quantity}</td>
                        <td>₹${position.entryPrice}</td>
                        <td>₹${position.ltp || position.entryPrice}</td>
                        <td class="${currentPnL >= 0 ? 'positive' : 'negative'}">
                            ₹${currentPnL.toFixed(2)}
                        </td>
                        <td>
                            <button onclick="portfolioManager.closePosition(${position.id}, ${position.ltp || position.entryPrice})" 
                                    class="btn-close">Close</button>
                        </td>
                    </tr>
                `;
            });
        }

        html += `
                    </tbody>
                </table>
            </div>
        `;

        container.innerHTML = html;
    }

    calculateCurrentPnL(position) {
        const currentPrice = position.ltp || position.entryPrice;
        const multiplier = position.quantity * (position.lotSize || 1);
        
        if (position.action === 'buy') {
            return (currentPrice - position.entryPrice) * multiplier;
        } else {
            return (position.entryPrice - currentPrice) * multiplier;
        }
    }

    getTotalPnL() {
        return this.positions
            .filter(p => p.status === 'open')
            .reduce((total, position) => total + this.calculateCurrentPnL(position), 0)
            .toFixed(2);
    }

    savePositions() {
        localStorage.setItem('positions', JSON.stringify(this.positions));
    }

    renderWatchlist() {
        const container = document.getElementById('watchlistContainer');
        if (!container) return;

        let html = '<div class="watchlist-header"><h3>Watchlist</h3></div><div class="watchlist-items">';
        
        this.watchlist.forEach(symbol => {
            const price = 21550 + (Math.random() - 0.5) * 200;
            const change = (Math.random() - 0.5) * 5;
            
            html += `
                <div class="watchlist-item">
                    <span class="symbol">${symbol}</span>
                    <span class="price">₹${price.toFixed(2)}</span>
                    <span class="change ${change >= 0 ? 'positive' : 'negative'}">
                        ${change >= 0 ? '+' : ''}${change.toFixed(1)}%
                    </span>
                    <button onclick="portfolioManager.removeFromWatchlist('${symbol}')" class="remove-btn">×</button>
                </div>
            `;
        });

        html += '</div>';
        container.innerHTML = html;
    }

    removeFromWatchlist(symbol) {
        this.watchlist = this.watchlist.filter(s => s !== symbol);
        localStorage.setItem('watchlist', JSON.stringify(this.watchlist));
        this.renderWatchlist();
    }
}

// Order Manager
class OrderManager {
    constructor() {
        this.orders = JSON.parse(localStorage.getItem('orders')) || [];
    }

    placeOrder(orderData) {
        const order = {
            id: `ORD${Date.now()}`,
            ...orderData,
            status: 'pending',
            placedAt: new Date(),
            fills: []
        };

        this.orders.push(order);
        this.saveOrders();
        
        // Simulate order execution
        setTimeout(() => {
            this.executeOrder(order.id);
        }, Math.random() * 3000 + 1000);

        this.renderOrders();
        return order;
    }

    executeOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (!order || order.status !== 'pending') return;

        const executionPrice = order.price * (1 + (Math.random() - 0.5) * 0.01);
        
        order.fills.push({
            quantity: order.quantity,
            price: executionPrice,
            timestamp: new Date()
        });

        order.status = 'filled';
        this.saveOrders();
        this.renderOrders();

        // Add to portfolio
        portfolioManager.addPosition({
            symbol: order.symbol,
            type: order.type,
            strike: order.strike,
            quantity: order.quantity,
            entryPrice: executionPrice,
            action: order.side,
            lotSize: order.lotSize || 50
        });

        showToast(`Order ${order.id} executed at ₹${executionPrice.toFixed(2)}`, 'success');
    }

    cancelOrder(orderId) {
        const order = this.orders.find(o => o.id === orderId);
        if (order && order.status === 'pending') {
            order.status = 'cancelled';
            order.cancelledAt = new Date();
            this.saveOrders();
            this.renderOrders();
            showToast('Order cancelled', 'warning');
        }
    }

    renderOrders() {
        const container = document.getElementById('ordersContainer');
        if (!container) return;

        let html = `
            <div class="orders-header">
                <h3>Orders</h3>
                <div class="order-filters">
                    <button class="filter-btn active">All</button>
                    <button class="filter-btn">Pending</button>
                    <button class="filter-btn">Filled</button>
                    <button class="filter-btn">Cancelled</button>
                </div>
            </div>
            <div class="orders-table">
                <table>
                    <thead>
                        <tr>
                            <th>Order ID</th>
                            <th>Symbol</th>
                            <th>Type</th>
                            <th>Side</th>
                            <th>Qty</th>
                            <th>Price</th>
                            <th>Status</th>
                            <th>Time</th>
                            <th>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
        `;

        const recentOrders = this.orders.slice(-10).reverse();
        
        if (recentOrders.length === 0) {
            html += `
                <tr>
                    <td colspan="9" style="text-align: center; padding: 40px; color: #666;">
                        No orders yet. <a href="#" onclick="showOrderForm()">Place your first order</a>
                    </td>
                </tr>
            `;
        } else {
            recentOrders.forEach(order => {
                html += `
                    <tr class="order-${order.status}">
                        <td>${order.id}</td>
                        <td>${order.symbol}</td>
                        <td>${order.type}</td>
                        <td class="${order.side}">${order.side.toUpperCase()}</td>
                        <td>${order.quantity}</td>
                        <td>₹${order.price}</td>
                        <td><span class="status-badge status-${order.status}">${order.status.toUpperCase()}</span></td>
                        <td>${new Date(order.placedAt).toLocaleTimeString()}</td>
                        <td>
                            ${order.status === 'pending' ? 
                                `<button onclick="orderManager.cancelOrder('${order.id}')" class="btn-cancel">Cancel</button>` : 
                                '-'
                            }
                        </td>
                    </tr>
                `;
            });
        }

        html += `
                    </tbody>
                </table>
            </div>
        `;

        container.innerHTML = html;
    }

    saveOrders() {
        localStorage.setItem('orders', JSON.stringify(this.orders));
    }
}

// Chart Manager
class ChartManager {
    constructor() {
        this.charts = new Map();
        this.currentTimeframe = '1m';
    }

    initChart(containerId, symbol) {
        const container = document.getElementById(containerId);
        if (!container) return;

        container.innerHTML = `
            <div class="chart-header">
                <h3>${symbol} Chart</h3>
                <div class="timeframe-selector">
                    <button onclick="chartManager.changeTimeframe('1m')" class="${this.currentTimeframe === '1m' ? 'active' : ''}">1m</button>
                    <button onclick="chartManager.changeTimeframe('5m')" class="${this.currentTimeframe === '5m' ? 'active' : ''}">5m</button>
                    <button onclick="chartManager.changeTimeframe('15m')" class="${this.currentTimeframe === '15m' ? 'active' : ''}">15m</button>
                    <button onclick="chartManager.changeTimeframe('1h')" class="${this.currentTimeframe === '1h' ? 'active' : ''}">1h</button>
                </div>
            </div>
            <canvas id="chart-${symbol}" width="800" height="400" style="width: 100%; height: 400px;"></canvas>
            <div class="chart-controls">
                <button onclick="chartManager.addIndicator('SMA')" class="btn-secondary">Add SMA</button>
                <button onclick="chartManager.addIndicator('RSI')" class="btn-secondary">Add RSI</button>
                <button onclick="chartManager.addIndicator('MACD')" class="btn-secondary">Add MACD</button>
            </div>
        `;

        this.drawMockChart(`chart-${symbol}`);
    }

    drawMockChart(canvasId) {
        const canvas = document.getElementById(canvasId);
        if (!canvas) return;

        const ctx = canvas.getContext('2d');
        const width = canvas.width;
        const height = canvas.height;

        ctx.clearRect(0, 0, width, height);
        
        // Draw mock price line
        ctx.strokeStyle = '#667eea';
        ctx.lineWidth = 2;
        ctx.beginPath();
        
        let price = 21500;
        for (let i = 0; i < width; i += 10) {
            price += (Math.random() - 0.5) * 20;
            const y = height/2 + (21500 - price) * 2;
            if (i === 0) {
                ctx.moveTo(i, y);
            } else {
                ctx.lineTo(i, y);
            }
        }
        ctx.stroke();

        // Add price label
        ctx.fillStyle = '#333';
        ctx.font = '16px Arial';
        ctx.fillText(`${price.toFixed(2)}`, 10, 30);
    }

    changeTimeframe(timeframe) {
        this.currentTimeframe = timeframe;
        // Re-render charts
        document.querySelectorAll('.timeframe-selector button').forEach(btn => {
            btn.classList.remove('active');
        });
        event.target.classList.add('active');
        
        // Redraw chart with new timeframe
        const symbol = document.getElementById('chartSymbol').value || 'NIFTY';
        this.drawMockChart(`chart-${symbol}`);
    }

    addIndicator(indicator) {
        showToast(`${indicator} indicator added`, 'success');
    }
}

// UI Functions
function showLogin() {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById('loginPage').classList.add('active');
}

function showRegister() {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById('registerPage').classList.add('active');
}

function showDashboard() {
    document.querySelectorAll('.page').forEach(page => page.classList.remove('active'));
    document.getElementById('dashboardPage').classList.add('active');
    
    if (authSystem.currentUser) {
        document.getElementById('userName').textContent = authSystem.currentUser.name;
    }
}

function showSection(sectionName) {
    // Update navigation
    document.querySelectorAll('.nav-item').forEach(item => item.classList.remove('active'));
    event.target.classList.add('active');
    
    // Show section
    document.querySelectorAll('.section').forEach(section => section.classList.remove('active'));
    document.getElementById(sectionName + 'Section').classList.add('active');
    
    // Load section data
    switch(sectionName) {
        case 'options':
            optionChainManager.fetchOptionChain('NIFTY');
            break;
        case 'portfolio':
            portfolioManager.renderPositions();
            break;
        case 'orders':
            orderManager.renderOrders();
            break;
        case 'charts':
            chartManager.initChart('chartContainer', 'NIFTY');
            break;
    }
}

function loadDashboardData() {
    portfolioManager.renderWatchlist();
    // Load other dashboard components
}

function showOrderForm() {
    document.getElementById('orderModal').classList.add('active');
}

function closeOrderForm() {
    document.getElementById('orderModal').classList.remove('active');
}

function selectStrike(strike) {
    document.getElementById('orderStrike').value = strike;
    showOrderForm();
}

function placeOrder() {
    const orderData = {
        symbol: document.getElementById('orderSymbol').value,
        type: document.getElementById('orderType').value,
        strike: parseFloat(document.getElementById('orderStrike').value),
        side: document.getElementById('orderSide').value,
        quantity: parseInt(document.getElementById('orderQuantity').value),
        price: parseFloat(document.getElementById('orderPrice').value),
        lotSize: 50
    };

    const order = orderManager.placeOrder(orderData);
    closeOrderForm();
    showToast(`Order ${order.id} placed successfully`, 'success');
    
    // Clear form
    document.getElementById('orderForm').reset();
}

function showToast(message, type = 'success') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.textContent = message;
    
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// Market Data Service (Mock)
class MarketDataService {
    constructor() {
        this.startMockUpdates();
    }

    startMockUpdates() {
        setInterval(() => {
            // Update positions with mock LTP
            if (portfolioManager && portfolioManager.positions) {
                portfolioManager.positions.forEach(position => {
                    if (position.status === 'open') {
                        position.ltp = position.entryPrice * (1 + (Math.random() - 0.5) * 0.1);
                    }
                });
            }
        }, 5000);
    }
}

// Risk Manager (Basic)
class RiskManager {
    constructor() {
        this.maxOrderValue = 100000;
        this.maxPositions = 10;
    }

    validateOrder(orderData) {
        const orderValue = orderData.price * orderData.quantity * (orderData.lotSize || 1);
        
        if (orderValue > this.maxOrderValue) {
            return { valid: false, message: 'Order value exceeds limit' };
        }
        
        if (portfolioManager.positions.filter(p => p.status === 'open').length >= this.maxPositions) {
            return { valid: false, message: 'Maximum positions reached' };
        }
        
        return { valid: true };
    }
}
