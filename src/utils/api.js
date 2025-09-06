// API Configuration
const API_BASE_URL = import.meta.env.VITE_API_URL;
const WS_BASE_URL = import.meta.env.VITE_WS_URL;
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000;
const MAX_RETRIES = parseInt(import.meta.env.VITE_MAX_RETRIES) || 3;
const RETRY_DELAY = parseInt(import.meta.env.VITE_RETRY_DELAY) || 1000;

if (!API_BASE_URL) {
  throw new Error('VITE_API_URL environment variable is required');
}
if (!WS_BASE_URL) {
  throw new Error('VITE_WS_URL environment variable is required');
}

// Utility function for exponential backoff
const delay = (ms) => new Promise(resolve => setTimeout(resolve, ms));

// Enhanced fetch with retry logic and timeout
const fetchWithRetry = async (url, options = {}, retries = MAX_RETRIES) => {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT);
  
  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    });
    
    clearTimeout(timeoutId);
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response;
  } catch (error) {
    clearTimeout(timeoutId);
    
    if (retries > 0 && !controller.signal.aborted) {
      await delay(RETRY_DELAY * (MAX_RETRIES - retries + 1));
      return fetchWithRetry(url, options, retries - 1);
    }
    
    throw error;
  }
};

// API Error class
class APIError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'APIError';
    this.status = status;
    this.data = data;
  }
}

// Order Management API with enhanced error handling
export const orderAPI = {
  async submitOrder(orderData) {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/orders`, {
        method: 'POST',
        body: JSON.stringify(orderData)
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to submit order:', error);
      throw new Error(`Order submission failed: ${error.message}`);
    }
  },

  async getOrders() {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/orders`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch orders:', error);
      return []; // Return empty array as fallback
    }
  },

  async getPositions() {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/positions`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch positions:', error);
      return []; // Return empty array as fallback
    }
  },

  async modifyOrder(orderId, modifications) {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/orders/${orderId}`, {
        method: 'PUT',
        body: JSON.stringify(modifications)
      });
      return await response.json();
    } catch (error) {
      console.error(`Failed to modify order ${orderId}:`, error);
      throw new Error(`Order modification failed: ${error.message}`);
    }
  },

  async cancelOrder(orderId) {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/orders/${orderId}/cancel`, {
        method: 'POST'
      });
      return await response.json();
    } catch (error) {
      console.error(`Failed to cancel order ${orderId}:`, error);
      throw new Error(`Order cancellation failed: ${error.message}`);
    }
  },

  async closePosition(positionId, quantity = null) {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/positions/${positionId}/close`, {
        method: 'POST',
        body: JSON.stringify({ quantity })
      });
      return await response.json();
    } catch (error) {
      console.error(`Failed to close position ${positionId}:`, error);
      throw new Error(`Position closure failed: ${error.message}`);
    }
  },

  async emergencyStop() {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/emergency/stop-all`, {
        method: 'POST'
      });
      return await response.json();
    } catch (error) {
      console.error('Emergency stop failed:', error);
      throw new Error(`Emergency stop failed: ${error.message}`);
    }
  },

  async closeAllPositions() {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/emergency/close-all-positions`, {
        method: 'POST'
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to close all positions:', error);
      throw new Error(`Close all positions failed: ${error.message}`);
    }
  },

  async cancelAllOrders() {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/emergency/cancel-all-orders`, {
        method: 'POST'
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to cancel all orders:', error);
      throw new Error(`Cancel all orders failed: ${error.message}`);
    }
  },

  async setTradingState(enabled) {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/trading/state`, {
        method: 'POST',
        body: JSON.stringify({ enabled })
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to set trading state:', error);
      throw new Error(`Trading state change failed: ${error.message}`);
    }
  }
};

// Performance Analytics API
export const performanceAPI = {
  async getEquityCurve(days = 30) {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/equity-curve?days=${days}`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch equity curve:', error);
      throw new Error(`Equity curve unavailable`);
    }
  },

  async getMonthlyReturns() {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/monthly-returns`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch monthly returns:', error);
      throw new Error(`Monthly returns unavailable`);
    }
  },

  async getRiskMetrics() {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/risk-metrics`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch risk metrics:', error);
      throw new Error(`Risk metrics unavailable`);
    }
  }
};

// System Monitoring API
export const systemAPI = {
  async getSystemHealth() {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/system-health`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch system health:', error);
      throw new Error(`System health unavailable`);
    }
  },

  async getConnectionStatus() {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/connection-status`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch connection status:', error);
      throw new Error(`Connection status unavailable`);
    }
  },

  async getAuditLogs(limit = 50) {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/audit-logs?limit=${limit}`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch audit logs:', error);
      throw new Error(`Audit logs unavailable`);
    }
  }
};

// Risk Management API
export const riskAPI = {
  async calculateKelly(kellyData) {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/calculate-kelly`, {
        method: 'POST',
        body: kellyData
      });
      return await response.json();
    } catch (error) {
      console.error('Failed to calculate Kelly:', error);
      throw new Error(`Kelly calculation failed`);
    }
  }
};

// Health and Status API
export const statusAPI = {
  async getHealth() {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/health`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch health:', error);
      throw new Error(`Health unavailable`);
    }
  },

  async getStatus() {
    try {
      const response = await fetchWithRetry(`${API_BASE_URL}/status`);
      return await response.json();
    } catch (error) {
      console.error('Failed to fetch status:', error);
      throw new Error(`Status unavailable`);
    }
  }
};

// WebSocket utilities with retry logic
export class WebSocketManager {
  constructor(url) {
    this.url = url;
    this.ws = null;
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 10;
    this.baseReconnectDelay = 1000;
    this.maxReconnectDelay = parseInt(import.meta.env.VITE_MAX_RECONNECT_DELAY) || 30000;
    this.listeners = new Map();
    this.isConnecting = false;
    this.shouldReconnect = true;
    this.heartbeatInterval = null;
    this.heartbeatTimeout = null;
    this.lastHeartbeat = null;
  }

  connect() {
    if (this.isConnecting || (this.ws && this.ws.readyState === WebSocket.OPEN)) {
      return Promise.resolve();
    }

    return new Promise((resolve, reject) => {
      this.isConnecting = true;
      
      try {
        this.ws = new WebSocket(this.url);
      } catch (error) {
        this.isConnecting = false;
        reject(new Error(`WebSocket connection failed: ${error.message}`));
        return;
      }

      const connectionTimeout = setTimeout(() => {
        if (this.ws && this.ws.readyState !== WebSocket.OPEN) {
          this.ws.close();
          this.isConnecting = false;
          reject(new Error('WebSocket connection timeout'));
        }
      }, 10000);

      this.ws.onopen = () => {
        clearTimeout(connectionTimeout);
        this.isConnecting = false;
        this.reconnectAttempts = 0;
        this.startHeartbeat();
        this.emit('connected');
        resolve();
      };

      this.ws.onmessage = (event) => {
        try {
          const data = JSON.parse(event.data);
          
          // Handle heartbeat responses
          if (data.type === 'pong') {
            this.lastHeartbeat = Date.now();
            return;
          }
          
          this.emit('message', data);
        } catch (error) {
          console.error('WebSocket message parsing error:', error);
          this.emit('error', error);
        }
      };

      this.ws.onclose = (event) => {
        clearTimeout(connectionTimeout);
        this.isConnecting = false;
        this.stopHeartbeat();
        
        if (event.wasClean) {
          this.emit('disconnected', { reason: 'Clean close', code: event.code });
        } else {
          this.emit('disconnected', { reason: 'Unexpected close', code: event.code });
          if (this.shouldReconnect) {
            this.scheduleReconnect();
          }
        }
      };

      this.ws.onerror = (error) => {
        clearTimeout(connectionTimeout);
        this.isConnecting = false;
        console.error('WebSocket error:', error);
        this.emit('error', error);
      };
    });
  }

  startHeartbeat() {
    this.stopHeartbeat();
    
    this.heartbeatInterval = setInterval(() => {
      if (this.ws && this.ws.readyState === WebSocket.OPEN) {
        this.send({ type: 'ping', timestamp: Date.now() });
        
        // Check if we received a pong within the last 35 seconds
        if (this.lastHeartbeat && Date.now() - this.lastHeartbeat > 35000) {
          console.warn('WebSocket heartbeat timeout, reconnecting...');
          this.ws.close();
        }
      }
    }, parseInt(import.meta.env.VITE_HEARTBEAT_INTERVAL) || 30000);
  }

  stopHeartbeat() {
    if (this.heartbeatInterval) {
      clearInterval(this.heartbeatInterval);
      this.heartbeatInterval = null;
    }
    if (this.heartbeatTimeout) {
      clearTimeout(this.heartbeatTimeout);
      this.heartbeatTimeout = null;
    }
  }

  scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      console.error('Max WebSocket reconnection attempts reached');
      this.emit('maxReconnectAttemptsReached');
      return;
    }

    this.reconnectAttempts++;
    const delay = Math.min(
      this.baseReconnectDelay * Math.pow(2, this.reconnectAttempts - 1),
      this.maxReconnectDelay
    );
    
    console.log(`WebSocket reconnecting in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`);
    
    setTimeout(() => {
      if (this.shouldReconnect) {
        this.connect().catch(error => {
          console.error('WebSocket reconnection failed:', error);
          this.scheduleReconnect();
        });
      }
    }, delay);
  }

  on(event, callback) {
    if (!this.listeners.has(event)) {
      this.listeners.set(event, []);
    }
    this.listeners.get(event).push(callback);
  }

  off(event, callback) {
    if (this.listeners.has(event)) {
      const callbacks = this.listeners.get(event);
      const index = callbacks.indexOf(callback);
      if (index > -1) {
        callbacks.splice(index, 1);
      }
    }
  }

  emit(event, data) {
    if (this.listeners.has(event)) {
      this.listeners.get(event).forEach(callback => {
        try {
          callback(data);
        } catch (error) {
          console.error(`WebSocket event handler error for ${event}:`, error);
        }
      });
    }
  }

  send(data) {
    if (this.ws && this.ws.readyState === WebSocket.OPEN) {
      try {
        this.ws.send(JSON.stringify(data));
      } catch (error) {
        console.error('WebSocket send error:', error);
        this.emit('error', error);
      }
    } else {
      console.warn('WebSocket not connected, message queued or dropped:', data);
    }
  }

  disconnect() {
    this.shouldReconnect = false;
    this.stopHeartbeat();
    if (this.ws) {
      this.ws.close(1000, 'Manual disconnect');
      this.ws = null;
    }
  }

  getConnectionState() {
    if (!this.ws) return 'disconnected';
    
    switch (this.ws.readyState) {
      case WebSocket.CONNECTING:
        return 'connecting';
      case WebSocket.OPEN:
        return 'connected';
      case WebSocket.CLOSING:
        return 'closing';
      case WebSocket.CLOSED:
        return 'disconnected';
      default:
        return 'unknown';
    }
  }
}

// Environment validation
const validateEnvironment = () => {
  const requiredVars = ['VITE_API_URL', 'VITE_WS_URL'];
  const missing = requiredVars.filter(varName => !import.meta.env[varName]);
  
  if (missing.length > 0) {
    console.error('Missing required environment variables:', missing);
    console.error('Please ensure your .env file contains all required variables.');
  }
  
  return missing.length === 0;
};

// Validate on module load
validateEnvironment();

export default {
  orderAPI,
  performanceAPI,
  systemAPI,
  riskAPI,
  statusAPI,
  createWebSocket,
  validateEnvironment,
};
