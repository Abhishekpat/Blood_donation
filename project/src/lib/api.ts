const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

class ApiClient {
  private baseURL: string;
  private token: string | null;

  constructor() {
    this.baseURL = API_BASE_URL;
    this.token = null;
    // Initialize token from localStorage
    if (typeof window !== 'undefined') {
      this.token = localStorage.getItem('token');
    }
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseURL}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...(this.token && { Authorization: `Bearer ${this.token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        // If unauthorized, clear token
        if (response.status === 401) {
          this.setToken(null);
        }
        throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
      }

      return await response.json();
    } catch (error) {
      console.error('API request failed:', error);
      throw error;
    }
  }

  setToken(token: string | null) {
    this.token = token;
    if (typeof window !== 'undefined') {
      if (token) {
        localStorage.setItem('token', token);
      } else {
        localStorage.removeItem('token');
      }
    }
  }

  // Auth endpoints
  async login(email: string, password: string, userType: string) {
    const response = await this.request<any>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password, userType }),
    });
    
    // Don't automatically set token here, let the context handle it
    
    return response;
  }

  async register(userData: any, userType: 'donor' | 'hospital') {
    const endpoint = userType === 'donor' ? '/auth/register/donor' : '/auth/register/hospital';
    const response = await this.request<any>(endpoint, {
      method: 'POST',
      body: JSON.stringify(userData),
    });
    
    // Don't automatically set token here, let the context handle it
    
    return response;
  }

  async getCurrentUser() {
    return this.request<any>('/auth/me');
  }

  // Donation camps
  async getDonationCamps(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request<any>(`/camps${queryString}`);
  }

  async getCampById(id: string) {
    return this.request<any>(`/camps/${id}`);
  }

  async createCamp(campData: any) {
    return this.request<any>('/camps', {
      method: 'POST',
      body: JSON.stringify(campData),
    });
  }

  async registerForCamp(campId: string) {
    return this.request<any>(`/camps/${campId}/register`, {
      method: 'POST',
    });
  }

  async unregisterFromCamp(campId: string) {
    return this.request<any>(`/camps/${campId}/register`, {
      method: 'DELETE',
    });
  }

  // Emergency requests
  async getEmergencyRequests(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request<any>(`/requests${queryString}`);
  }

  async createEmergencyRequest(requestData: any) {
    return this.request<any>('/requests', {
      method: 'POST',
      body: JSON.stringify(requestData),
    });
  }

  async respondToRequest(requestId: string, responseData: any) {
    return this.request<any>(`/requests/${requestId}/respond`, {
      method: 'POST',
      body: JSON.stringify(responseData),
    });
  }

  async updateRequestStatus(requestId: string, statusData: any) {
    return this.request<any>(`/requests/${requestId}`, {
      method: 'PUT',
      body: JSON.stringify(statusData),
    });
  }

  async deleteEmergencyRequest(requestId: string) {
    return this.request<any>(`/requests/${requestId}`, {
      method: 'DELETE',
    });
  }

  // Donor groups
  async getDonorGroups(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request<any>(`/groups${queryString}`);
  }

  async createDonorGroup(groupData: any) {
    return this.request<any>('/groups', {
      method: 'POST',
      body: JSON.stringify(groupData),
    });
  }

  async joinGroup(groupId: string, inviteCode?: string) {
    return this.request<any>(`/groups/${groupId}/join`, {
      method: 'POST',
      body: JSON.stringify({ inviteCode }),
    });
  }

  async leaveGroup(groupId: string) {
    return this.request<any>(`/groups/${groupId}/leave`, {
      method: 'POST',
    });
  }

  async getUserGroups() {
    return this.request<any>('/groups/user/my-groups');
  }

  // Thank you messages
  async getThankYouMessages(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request<any>(`/thank-you${queryString}`);
  }

  async createThankYouMessage(messageData: any) {
    return this.request<any>('/thank-you', {
      method: 'POST',
      body: JSON.stringify(messageData),
    });
  }

  async likeMessage(messageId: string) {
    return this.request<any>(`/thank-you/${messageId}/like`, {
      method: 'POST',
    });
  }

  async getDonorMessages() {
    return this.request<any>('/thank-you/donor/received');
  }

  // Donors
  async getNearbyDonors(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request<any>(`/donors/nearby${queryString}`);
  }

  async updateDonorProfile(profileData: any) {
    return this.request<any>('/donors/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async updateAvailabilityStatus(status: string) {
    return this.request<any>('/donors/availability', {
      method: 'PUT',
      body: JSON.stringify({ availabilityStatus: status }),
    });
  }

  async getLeaderboard(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request<any>(`/donors/leaderboard${queryString}`);
  }

  async verifyDonation(donorId: string, donationData: any) {
    return this.request<any>(`/donors/${donorId}/verify-donation`, {
      method: 'POST',
      body: JSON.stringify(donationData),
    });
  }

  async getDonationHistory() {
    return this.request<any>('/donors/donations/history');
  }

  // Hospitals
  async getHospitals(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request<any>(`/hospitals${queryString}`);
  }

  async updateHospitalProfile(profileData: any) {
    return this.request<any>('/hospitals/profile', {
      method: 'PUT',
      body: JSON.stringify(profileData),
    });
  }

  async getHospitalStats() {
    return this.request<any>('/hospitals/stats');
  }

  // Admin
  async getAnalytics() {
    return this.request<any>('/admin/analytics');
  }

  async getRecentActivity() {
    return this.request<any>('/admin/activity');
  }

  async getUsersForVerification(params?: any) {
    const queryString = params ? `?${new URLSearchParams(params).toString()}` : '';
    return this.request<any>(`/admin/users/verification${queryString}`);
  }

  async verifyUser(userId: string, verificationData: any) {
    return this.request<any>(`/admin/users/${userId}/verify`, {
      method: 'PUT',
      body: JSON.stringify(verificationData),
    });
  }

  async verifyHospital(hospitalId: string, verificationData: any) {
    return this.request<any>(`/hospitals/${hospitalId}/verify`, {
      method: 'PUT',
      body: JSON.stringify(verificationData),
    });
  }

  async getSuspiciousActivities() {
    return this.request<any>('/admin/monitoring/suspicious');
  }

  async getModerationQueue() {
    return this.request<any>('/admin/moderation/queue');
  }

  async moderateContent(messageId: string, moderationData: any) {
    return this.request<any>(`/admin/moderation/${messageId}`, {
      method: 'PUT',
      body: JSON.stringify(moderationData),
    });
  }
}

export const apiClient = new ApiClient();