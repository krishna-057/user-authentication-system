/**
 * User Authentication System - Frontend JavaScript
 *
 * This file handles all frontend functionality including:
 * - User authentication (login, register, logout)
 * - API communication with the backend
 * - UI state management
 * - Form validation and submission
 * - Toast notifications
 * - Modal management
 */

// ===== CONFIGURATION =====
const API_BASE_URL = "http://localhost:3000/api";
const TOKEN_KEY = "auth_token";
const USER_KEY = "auth_user";

// ===== STATE MANAGEMENT =====
class AuthState {
  constructor() {
    this.token = localStorage.getItem(TOKEN_KEY);
    this.user = JSON.parse(localStorage.getItem(USER_KEY) || "null");
    this.isAuthenticated = !!this.token;
  }

  /**
   * Set authentication data and update localStorage
   * @param {string} token - JWT token
   * @param {Object} user - User data
   */
  setAuth(token, user) {
    this.token = token;
    this.user = user;
    this.isAuthenticated = true;
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
  }

  /**
   * Clear authentication data
   */
  clearAuth() {
    this.token = null;
    this.user = null;
    this.isAuthenticated = false;
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
  }

  /**
   * Get authorization headers for API requests
   * @returns {Object} Headers object with authorization
   */
  getAuthHeaders() {
    return {
      "Content-Type": "application/json",
      ...(this.token && { Authorization: `Bearer ${this.token}` }),
    };
  }
}

// ===== API SERVICE =====
class ApiService {
  constructor(authState) {
    this.authState = authState;
  }

  /**
   * Make HTTP request to API
   * @param {string} endpoint - API endpoint
   * @param {Object} options - Request options
   * @returns {Promise<Object>} API response
   */
  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: this.authState.getAuthHeaders(),
      ...options,
    };

    try {
      const response = await fetch(url, config);
      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || `HTTP error! status: ${response.status}`
        );
      }

      return data;
    } catch (error) {
      console.error("API request failed:", error);
      throw error;
    }
  }

  /**
   * Register new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} Registration response
   */
  async register(userData) {
    return this.request("/auth/register", {
      method: "POST",
      body: JSON.stringify(userData),
    });
  }

  /**
   * Login user
   * @param {Object} credentials - Login credentials
   * @returns {Promise<Object>} Login response
   */
  async login(credentials) {
    return this.request("/auth/login", {
      method: "POST",
      body: JSON.stringify(credentials),
    });
  }

  /**
   * Get current user profile
   * @returns {Promise<Object>} User profile response
   */
  async getProfile() {
    return this.request("/auth/me");
  }

  /**
   * Update user profile
   * @param {Object} userData - Updated user data
   * @returns {Promise<Object>} Update response
   */
  async updateProfile(userData) {
    return this.request("/auth/me", {
      method: "PUT",
      body: JSON.stringify(userData),
    });
  }

  /**
   * Test protected route
   * @returns {Promise<Object>} Protected route response
   */
  async testProtected() {
    return this.request("/auth/protected");
  }

  /**
   * Test admin route
   * @returns {Promise<Object>} Admin route response
   */
  async testAdmin() {
    return this.request("/auth/admin");
  }

  /**
   * Get system health status
   * @returns {Promise<Object>} Health status response
   */
  async getHealth() {
    return this.request("/health");
  }
}

// ===== TOAST NOTIFICATION SYSTEM =====
class ToastManager {
  constructor() {
    this.container = document.getElementById("toastContainer");
  }

  /**
   * Show toast notification
   * @param {string} message - Toast message
   * @param {string} type - Toast type (success, error, warning, info)
   * @param {number} duration - Duration in milliseconds
   */
  show(message, type = "info", duration = 5000) {
    const toast = document.createElement("div");
    toast.className = `toast ${type}`;

    const icons = {
      success: "fas fa-check-circle",
      error: "fas fa-exclamation-circle",
      warning: "fas fa-exclamation-triangle",
      info: "fas fa-info-circle",
    };

    const titles = {
      success: "Success",
      error: "Error",
      warning: "Warning",
      info: "Info",
    };

    toast.innerHTML = `
            <div class="toast-header">
                <div class="toast-title">
                    <i class="${icons[type]}"></i>
                    ${titles[type]}
                </div>
                <button class="toast-close">&times;</button>
            </div>
            <div class="toast-message">${message}</div>
        `;

    // Add close functionality
    const closeBtn = toast.querySelector(".toast-close");
    closeBtn.addEventListener("click", () => this.remove(toast));

    // Add to container
    this.container.appendChild(toast);

    // Auto remove after duration
    setTimeout(() => this.remove(toast), duration);

    return toast;
  }

  /**
   * Remove toast notification
   * @param {HTMLElement} toast - Toast element to remove
   */
  remove(toast) {
    if (toast && toast.parentNode) {
      toast.style.animation = "slideOut 0.3s ease-in forwards";
      setTimeout(() => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast);
        }
      }, 300);
    }
  }

  // Convenience methods
  success(message, duration) {
    return this.show(message, "success", duration);
  }
  error(message, duration) {
    return this.show(message, "error", duration);
  }
  warning(message, duration) {
    return this.show(message, "warning", duration);
  }
  info(message, duration) {
    return this.show(message, "info", duration);
  }
}

// ===== LOADING MANAGER =====
class LoadingManager {
  constructor() {
    this.spinner = document.getElementById("loadingSpinner");
    this.activeRequests = 0;
  }

  /**
   * Show loading spinner
   */
  show() {
    this.activeRequests++;
    this.spinner.classList.remove("hidden");
  }

  /**
   * Hide loading spinner
   */
  hide() {
    this.activeRequests--;
    if (this.activeRequests <= 0) {
      this.activeRequests = 0;
      this.spinner.classList.add("hidden");
    }
  }
}

// ===== MODAL MANAGER =====
class ModalManager {
  constructor() {
    this.modals = {
      login: document.getElementById("loginModal"),
      register: document.getElementById("registerModal"),
      editProfile: document.getElementById("editProfileModal"),
    };
    this.setupEventListeners();
  }

  /**
   * Setup modal event listeners
   */
  setupEventListeners() {
    // Close modal when clicking outside
    Object.values(this.modals).forEach((modal) => {
      modal.addEventListener("click", (e) => {
        if (e.target === modal) {
          this.hide(modal);
        }
      });
    });

    // Close buttons
    document
      .getElementById("closeLoginModal")
      .addEventListener("click", () => this.hide(this.modals.login));
    document
      .getElementById("closeRegisterModal")
      .addEventListener("click", () => this.hide(this.modals.register));
    document
      .getElementById("closeEditModal")
      .addEventListener("click", () => this.hide(this.modals.editProfile));

    // Switch between login and register
    document
      .getElementById("switchToRegister")
      .addEventListener("click", (e) => {
        e.preventDefault();
        this.hide(this.modals.login);
        this.show(this.modals.register);
      });

    document.getElementById("switchToLogin").addEventListener("click", (e) => {
      e.preventDefault();
      this.hide(this.modals.register);
      this.show(this.modals.login);
    });

    // ESC key to close modals
    document.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        Object.values(this.modals).forEach((modal) => this.hide(modal));
      }
    });
  }

  /**
   * Show modal
   * @param {HTMLElement} modal - Modal element to show
   */
  show(modal) {
    modal.classList.remove("hidden");
    document.body.style.overflow = "hidden";

    // Focus first input
    const firstInput = modal.querySelector("input");
    if (firstInput) {
      setTimeout(() => firstInput.focus(), 100);
    }
  }

  /**
   * Hide modal
   * @param {HTMLElement} modal - Modal element to hide
   */
  hide(modal) {
    modal.classList.add("hidden");
    document.body.style.overflow = "";

    // Clear form data
    const form = modal.querySelector("form");
    if (form) {
      form.reset();
    }
  }
}

// ===== UI MANAGER =====
class UIManager {
  constructor(authState) {
    this.authState = authState;
    this.elements = {
      // Navigation
      loginBtn: document.getElementById("loginBtn"),
      registerBtn: document.getElementById("registerBtn"),
      logoutBtn: document.getElementById("logoutBtn"),
      userMenu: document.getElementById("userMenu"),
      userName: document.getElementById("userName"),

      // Hero section
      heroSection: document.getElementById("heroSection"),
      heroLoginBtn: document.getElementById("heroLoginBtn"),
      heroRegisterBtn: document.getElementById("heroRegisterBtn"),

      // Dashboard
      dashboardSection: document.getElementById("dashboardSection"),
      dashboardUserName: document.getElementById("dashboardUserName"),
      profileName: document.getElementById("profileName"),
      profileEmail: document.getElementById("profileEmail"),
      profileRole: document.getElementById("profileRole"),
      profileCreated: document.getElementById("profileCreated"),

      // Buttons
      editProfileBtn: document.getElementById("editProfileBtn"),
      testProtectedBtn: document.getElementById("testProtectedBtn"),
      testAdminBtn: document.getElementById("testAdminBtn"),
      refreshProfileBtn: document.getElementById("refreshProfileBtn"),
      checkHealthBtn: document.getElementById("checkHealthBtn"),

      // Health status
      serverStatus: document.getElementById("serverStatus"),
      dbStatus: document.getElementById("dbStatus"),
      uptimeStatus: document.getElementById("uptimeStatus"),
    };
  }

  /**
   * Update UI based on authentication state
   */
  updateAuthState() {
    if (this.authState.isAuthenticated) {
      // Show authenticated UI
      this.elements.loginBtn.classList.add("hidden");
      this.elements.registerBtn.classList.add("hidden");
      this.elements.userMenu.classList.remove("hidden");
      this.elements.heroSection.classList.add("hidden");
      this.elements.dashboardSection.classList.remove("hidden");

      // Update user information
      if (this.authState.user) {
        this.elements.userName.textContent = this.authState.user.name;
        this.elements.dashboardUserName.textContent = this.authState.user.name;
        this.updateProfileInfo(this.authState.user);
      }
    } else {
      // Show unauthenticated UI
      this.elements.loginBtn.classList.remove("hidden");
      this.elements.registerBtn.classList.remove("hidden");
      this.elements.userMenu.classList.add("hidden");
      this.elements.heroSection.classList.remove("hidden");
      this.elements.dashboardSection.classList.add("hidden");
    }
  }

  /**
   * Update profile information in dashboard
   * @param {Object} user - User data
   */
  updateProfileInfo(user) {
    this.elements.profileName.textContent = user.name || "-";
    this.elements.profileEmail.textContent = user.email || "-";
    this.elements.profileRole.textContent = user.role || "-";

    if (user.createdAt) {
      const date = new Date(user.createdAt).toLocaleDateString();
      this.elements.profileCreated.textContent = date;
    }

    // Update role badge color
    this.elements.profileRole.className = "role-badge";
    if (user.role === "admin") {
      this.elements.profileRole.style.background = "var(--warning-color)";
    }
  }

  /**
   * Update health status display
   * @param {Object} healthData - Health status data
   */
  updateHealthStatus(healthData) {
    if (healthData.services) {
      this.elements.serverStatus.textContent =
        healthData.services.server || "Unknown";
      this.elements.serverStatus.className = `status-value ${healthData.services.server}`;

      this.elements.dbStatus.textContent =
        healthData.services.database || "Unknown";
      this.elements.dbStatus.className = `status-value ${healthData.services.database}`;
    }

    if (healthData.uptime) {
      const uptime = Math.floor(healthData.uptime / 60);
      this.elements.uptimeStatus.textContent = `${uptime} minutes`;
    }
  }

  /**
   * Populate edit profile form with current user data
   */
  populateEditForm() {
    if (this.authState.user) {
      document.getElementById("editName").value =
        this.authState.user.name || "";
      document.getElementById("editEmail").value =
        this.authState.user.email || "";
    }
  }
}

// ===== MAIN APPLICATION CLASS =====
class AuthApp {
  constructor() {
    this.authState = new AuthState();
    this.apiService = new ApiService(this.authState);
    this.toastManager = new ToastManager();
    this.loadingManager = new LoadingManager();
    this.modalManager = new ModalManager();
    this.uiManager = new UIManager(this.authState);

    this.init();
  }

  /**
   * Initialize the application
   */
  init() {
    this.setupEventListeners();
    this.uiManager.updateAuthState();

    // Load health status on startup
    if (this.authState.isAuthenticated) {
      this.loadHealthStatus();
    }
  }

  /**
   * Setup all event listeners
   */
  setupEventListeners() {
    // Navigation buttons
    document.getElementById("loginBtn").addEventListener("click", () => {
      this.modalManager.show(this.modalManager.modals.login);
    });

    document.getElementById("registerBtn").addEventListener("click", () => {
      this.modalManager.show(this.modalManager.modals.register);
    });

    document.getElementById("heroLoginBtn").addEventListener("click", () => {
      this.modalManager.show(this.modalManager.modals.login);
    });

    document.getElementById("heroRegisterBtn").addEventListener("click", () => {
      this.modalManager.show(this.modalManager.modals.register);
    });

    document.getElementById("logoutBtn").addEventListener("click", () => {
      this.logout();
    });

    // Dashboard buttons
    document.getElementById("editProfileBtn").addEventListener("click", () => {
      this.uiManager.populateEditForm();
      this.modalManager.show(this.modalManager.modals.editProfile);
    });

    document
      .getElementById("testProtectedBtn")
      .addEventListener("click", () => {
        this.testProtectedRoute();
      });

    document.getElementById("testAdminBtn").addEventListener("click", () => {
      this.testAdminRoute();
    });

    document
      .getElementById("refreshProfileBtn")
      .addEventListener("click", () => {
        this.refreshProfile();
      });

    document.getElementById("checkHealthBtn").addEventListener("click", () => {
      this.loadHealthStatus();
    });

    // Form submissions
    document.getElementById("loginForm").addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleLogin();
    });

    document.getElementById("registerForm").addEventListener("submit", (e) => {
      e.preventDefault();
      this.handleRegister();
    });

    document
      .getElementById("editProfileForm")
      .addEventListener("submit", (e) => {
        e.preventDefault();
        this.handleProfileUpdate();
      });
  }

  /**
   * Handle user login
   */
  async handleLogin() {
    const email = document.getElementById("loginEmail").value;
    const password = document.getElementById("loginPassword").value;

    if (!email || !password) {
      this.toastManager.error("Please fill in all fields");
      return;
    }

    try {
      this.loadingManager.show();
      const response = await this.apiService.login({ email, password });

      this.authState.setAuth(response.data.token, response.data.user);
      this.uiManager.updateAuthState();
      this.modalManager.hide(this.modalManager.modals.login);

      this.toastManager.success(`Welcome back, ${response.data.user.name}!`);
      this.loadHealthStatus();
    } catch (error) {
      this.toastManager.error(error.message || "Login failed");
    } finally {
      this.loadingManager.hide();
    }
  }

  /**
   * Handle user registration
   */
  async handleRegister() {
    const name = document.getElementById("registerName").value;
    const email = document.getElementById("registerEmail").value;
    const password = document.getElementById("registerPassword").value;

    if (!name || !email || !password) {
      this.toastManager.error("Please fill in all fields");
      return;
    }

    if (password.length < 6) {
      this.toastManager.error("Password must be at least 6 characters long");
      return;
    }

    try {
      this.loadingManager.show();
      const response = await this.apiService.register({
        name,
        email,
        password,
      });

      this.authState.setAuth(response.data.token, response.data.user);
      this.uiManager.updateAuthState();
      this.modalManager.hide(this.modalManager.modals.register);

      this.toastManager.success(
        `Welcome, ${response.data.user.name}! Your account has been created.`
      );
      this.loadHealthStatus();
    } catch (error) {
      this.toastManager.error(error.message || "Registration failed");
    } finally {
      this.loadingManager.hide();
    }
  }

  /**
   * Handle profile update
   */
  async handleProfileUpdate() {
    const name = document.getElementById("editName").value;
    const email = document.getElementById("editEmail").value;

    if (!name || !email) {
      this.toastManager.error("Please fill in all fields");
      return;
    }

    try {
      this.loadingManager.show();
      const response = await this.apiService.updateProfile({ name, email });

      this.authState.setAuth(this.authState.token, response.data.user);
      this.uiManager.updateAuthState();
      this.modalManager.hide(this.modalManager.modals.editProfile);

      this.toastManager.success("Profile updated successfully!");
    } catch (error) {
      this.toastManager.error(error.message || "Profile update failed");
    } finally {
      this.loadingManager.hide();
    }
  }

  /**
   * Handle user logout
   */
  logout() {
    this.authState.clearAuth();
    this.uiManager.updateAuthState();
    this.toastManager.info("You have been logged out");
  }

  /**
   * Test protected route
   */
  async testProtectedRoute() {
    try {
      this.loadingManager.show();
      const response = await this.apiService.testProtected();
      this.toastManager.success("Protected route accessed successfully!");
      console.log("Protected route response:", response);
    } catch (error) {
      this.toastManager.error(
        error.message || "Failed to access protected route"
      );
    } finally {
      this.loadingManager.hide();
    }
  }

  /**
   * Test admin route
   */
  async testAdminRoute() {
    try {
      this.loadingManager.show();
      const response = await this.apiService.testAdmin();
      this.toastManager.success("Admin route accessed successfully!");
      console.log("Admin route response:", response);
    } catch (error) {
      this.toastManager.error(error.message || "Failed to access admin route");
    } finally {
      this.loadingManager.hide();
    }
  }

  /**
   * Refresh user profile
   */
  async refreshProfile() {
    try {
      this.loadingManager.show();
      const response = await this.apiService.getProfile();

      this.authState.setAuth(this.authState.token, response.data.user);
      this.uiManager.updateAuthState();

      this.toastManager.success("Profile refreshed successfully!");
    } catch (error) {
      this.toastManager.error(error.message || "Failed to refresh profile");
    } finally {
      this.loadingManager.hide();
    }
  }

  /**
   * Load system health status
   */
  async loadHealthStatus() {
    try {
      const response = await this.apiService.getHealth();
      this.uiManager.updateHealthStatus(response);
    } catch (error) {
      console.error("Failed to load health status:", error);
      this.uiManager.elements.serverStatus.textContent = "Error";
      this.uiManager.elements.serverStatus.className = "status-value error";
      this.uiManager.elements.dbStatus.textContent = "Error";
      this.uiManager.elements.dbStatus.className = "status-value error";
    }
  }
}

// ===== INITIALIZE APPLICATION =====
document.addEventListener("DOMContentLoaded", () => {
  new AuthApp();
});

// Add slideOut animation to CSS dynamically
const style = document.createElement("style");
style.textContent = `
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(100%);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
