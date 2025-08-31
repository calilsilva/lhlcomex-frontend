const API_BASE_URL = 'http://localhost:3000';

class ApiService {
  constructor() {
    this.token = localStorage.getItem('token');
  }

  setToken(token) {
    this.token = token;
    localStorage.setItem('token', token);
  }

  removeToken() {
    this.token = null;
    localStorage.removeItem('token');
  }

  async request(endpoint, options = {}) {
    const url = `${API_BASE_URL}${endpoint}`;
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
      ...options,
    };

    if (this.token) {
      config.headers.Authorization = `Bearer ${this.token}`;
    }

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message || 'Erro na requisição');
      }

      return await response.json();
    } catch (error) {
      console.error('Erro na API:', error);
      throw error;
    }
  }

  // Autenticação
  async login(email, password) {
    const response = await this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
    
    if (response.access_token) {
      this.setToken(response.access_token);
    }
    
    return response;
  }

  async register(email, password, name) {
    const response = await this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify({ email, password, name }),
    });
    
    if (response.access_token) {
      this.setToken(response.access_token);
    }
    
    return response;
  }

  async getProfile() {
    return await this.request('/auth/profile');
  }

  logout() {
    this.removeToken();
  }

  // Operações
  async getOperacoes() {
    return await this.request('/operacoes');
  }

  async getOperacao(id) {
    return await this.request(`/operacoes/${id}`);
  }

  async createOperacao(operacao) {
    return await this.request('/operacoes', {
      method: 'POST',
      body: JSON.stringify(operacao),
    });
  }

  async updateOperacao(id, operacao) {
    return await this.request(`/operacoes/${id}`, {
      method: 'PATCH',
      body: JSON.stringify(operacao),
    });
  }

  async deleteOperacao(id) {
    return await this.request(`/operacoes/${id}`, {
      method: 'DELETE',
    });
  }

  async getStatistics() {
    return await this.request('/operacoes/statistics');
  }

  // Verificar se está autenticado
  isAuthenticated() {
    return !!this.token;
  }
}

export default new ApiService();

