/**
 * API client and Server-Sent Events (SSE) connector.
 */

const API = {
  // --- REST ENDPOINTS ---
  async getStatus() {
    const res = await fetch("/api/status");
    return await res.json();
  },

  async setupUser(username) {
    const res = await fetch("/api/user/setup", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: jsonStringify({ username }),
    });
    return await res.json();
  },

  async updateUser(username) {
    const res = await fetch("/api/user/update", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: jsonStringify({ username }),
    });
    return await res.json();
  },

  async getPeers() {
    const res = await fetch("/api/peers");
    return await res.json();
  },

  async pingPeer(ip) {
    const res = await fetch("/api/peers/ping", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: jsonStringify({ ip }),
    });
    return await res.json();
  },

  async refreshPeersBroadcast() {
    const res = await fetch("/api/peers/refresh", { method: "POST" });
    return await res.json();
  },

  async selectFileNative() {
    const res = await fetch("/api/select_file", { method: "POST" });
    return await res.json();
  },

  async selectFolderNative() {
    const res = await fetch("/api/select_folder", { method: "POST" });
    return await res.json();
  },

  async selectPathDirect(path) {
    const res = await fetch("/api/select_path", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: jsonStringify({ path }),
    });
    return await res.json();
  },

  async sendTransfer(payload) {
    const res = await fetch("/api/transfers/send", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: jsonStringify(payload),
    });
    return await res.json();
  },

  async getPendingTransfers() {
    const res = await fetch("/api/transfers/pending");
    return await res.json();
  },

  async acceptTransfer(transferId) {
    const res = await fetch(`/api/transfers/${transferId}/accept`, { method: "POST" });
    return await res.json();
  },

  async rejectTransfer(transferId) {
    const res = await fetch(`/api/transfers/${transferId}/reject`, { method: "POST" });
    return await res.json();
  },

  async pauseTransfer(transferId) {
    const res = await fetch(`/api/transfers/${transferId}/pause`, { method: "POST" });
    return await res.json();
  },

  async resumeTransfer(transferId) {
    const res = await fetch(`/api/transfers/${transferId}/resume`, { method: "POST" });
    return await res.json();
  },

  async cancelTransfer(transferId) {
    const res = await fetch(`/api/transfers/${transferId}/cancel`, { method: "POST" });
    return await res.json();
  },

  async updateTransferPriority(transferId, priority) {
    const res = await fetch(`/api/transfers/${transferId}/priority`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: jsonStringify({ priority }),
    });
    return await res.json();
  },

  async getHistory(query = "", status = "", direction = "", sortBy = "date", sortOrder = "desc") {
    const params = new URLSearchParams({
      q: query,
      status,
      direction,
      sort_by: sortBy,
      sort_order: sortOrder,
    });
    const res = await fetch(`/api/transfers/history?${params}`);
    return await res.json();
  },

  async getDownloadedFiles(query = "") {
    const params = new URLSearchParams({ q: query });
    const res = await fetch(`/api/files/downloaded?${params}`);
    return await res.json();
  },

  async openInExplorer(path = "", fileName = "") {
    const res = await fetch("/api/files/open_explorer", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: jsonStringify({ path, file_name: fileName }),
    });
    return await res.json();
  },

  async getResearchMetrics() {
    const res = await fetch("/api/research/metrics");
    return await res.json();
  },

  async getSettings() {
    const res = await fetch("/api/settings");
    return await res.json();
  },

  async saveSettings(settings) {
    const res = await fetch("/api/settings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: jsonStringify(settings),
    });
    return await res.json();
  },

  async chooseDownloadDirNative() {
    const res = await fetch("/api/settings/choose_download_dir", { method: "POST" });
    return await res.json();
  },

  // --- SSE EVENT BUS ---
  _eventHandlers: {},

  on(eventName, handler) {
    if (!this._eventHandlers[eventName]) {
      this._eventHandlers[eventName] = [];
    }
    this._eventHandlers[eventName].push(handler);
  },

  emit(eventName, payload) {
    const handlers = this._eventHandlers[eventName] || [];
    handlers.forEach((fn) => {
      try {
        fn(payload);
      } catch (err) {
        console.error(`Error in handler for ${eventName}:`, err);
      }
    });
  },

  initEventStream() {
    console.log("Connecting to real-time SSE event stream...");
    const evtSource = new EventSource("/api/events");

    evtSource.onmessage = (e) => {
      try {
        const message = JSON.parse(e.data);
        if (message.event === "PING") {
          this.emit("SSE_CONNECTED", message.data || {});
        } else if (message.event) {
          this.emit(message.event, message.data);
        }
      } catch (err) {
        console.debug("SSE Parse error:", err);
      }
    };

    evtSource.onerror = (err) => {
      console.warn("SSE connection interrupted. Auto-reconnecting...", err);
    };
  },
};

function jsonStringify(obj) {
  return JSON.stringify(obj);
}
