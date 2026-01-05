// Claude Design Bridge - Figma Plugin UI
// This code runs in an iframe and handles WebSocket communication

const BRIDGE_URL = 'ws://localhost:3001';
const CLIENT_ID = `figma-plugin-${Date.now()}`;

let ws: WebSocket | null = null;
let reconnectAttempts = 0;
const MAX_RECONNECT_ATTEMPTS = 10;
const RECONNECT_DELAY = 2000;

// UI Elements
const statusEl = document.getElementById('status')!;
const infoEl = document.getElementById('info')!;

function updateStatus(status: 'connected' | 'disconnected' | 'connecting', message: string) {
  statusEl.className = `status ${status}`;
  statusEl.textContent = message;
}

function connect() {
  updateStatus('connecting', 'Connecting...');

  try {
    ws = new WebSocket(BRIDGE_URL);

    ws.onopen = () => {
      console.log('Connected to WebSocket bridge');
      reconnectAttempts = 0;
      updateStatus('connected', 'Connected to Bridge');

      // Register as Figma plugin client
      ws?.send(JSON.stringify({
        type: 'register',
        clientType: 'figma-plugin',
        clientId: CLIENT_ID
      }));

      infoEl.textContent = `Client ID: ${CLIENT_ID}`;
    };

    ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);

        // Handle registration confirmation
        if (message.type === 'registered') {
          console.log('Registered with bridge:', message.clientId);
          return;
        }

        // Forward command to main thread (Figma API)
        if (message.type && message.requestId) {
          console.log('Received command:', message.type);
          parent.postMessage({
            pluginMessage: {
              requestId: message.requestId,
              type: message.type,
              params: message.params
            }
          }, '*');
        }
      } catch (err) {
        console.error('Failed to parse message:', err);
      }
    };

    ws.onclose = () => {
      console.log('Disconnected from bridge');
      updateStatus('disconnected', 'Disconnected');
      ws = null;
      scheduleReconnect();
    };

    ws.onerror = (error) => {
      console.error('WebSocket error:', error);
      updateStatus('disconnected', 'Connection error');
    };
  } catch (error) {
    console.error('Failed to connect:', error);
    updateStatus('disconnected', 'Failed to connect');
    scheduleReconnect();
  }
}

function scheduleReconnect() {
  if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
    reconnectAttempts++;
    const delay = RECONNECT_DELAY * reconnectAttempts;
    updateStatus('connecting', `Reconnecting in ${delay / 1000}s (${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})`);
    setTimeout(connect, delay);
  } else {
    updateStatus('disconnected', 'Max reconnect attempts reached. Restart plugin.');
  }
}

// Handle responses from main thread (Figma API results)
window.onmessage = (event) => {
  const msg = event.data.pluginMessage;
  if (msg && ws && ws.readyState === WebSocket.OPEN) {
    // Send response back to bridge
    ws.send(JSON.stringify({
      source: 'figma-plugin',
      requestId: msg.requestId,
      result: msg.result,
      error: msg.error
    }));

    if (msg.error) {
      console.error('Command error:', msg.error);
    } else {
      console.log('Command result:', msg.result);
    }
  }
};

// Start connection
connect();
