import { demoData } from "../utils/demoData";

const API_BASE = process.env.NEXT_PUBLIC_API_BASE || "http://localhost:5000";

export const fetchDataByRole = async (role, token) => {
  let endpoint = "";

  switch (role) {
    case "kitchen":
      endpoint = "/api/orders";
      break;
    case "room-service":
      endpoint = "/api/cleaning";
      break;
    case "reception":
      endpoint = "/api/reception";
      break;
    case "lights":
      endpoint = "/api/lights";
      break;
    default:
      console.log('not fetched')
  }

  try {
    const response = await fetch(`${API_BASE}${endpoint}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    const data = await response.json();
    return data;
  } catch (error) {
    console.warn(`API not available for ${role}, loading demo data...`, error.message);
    return demoData[role] || [];
  }
};

export const updateOrderStatus = async (orderId, status, token) => {
  try {
    const response = await fetch(`${API_BASE}/api/orders/${orderId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.warn('Failed to update order status:', error.message);
    throw error;
  }
};

export const updateCleaningStatus = async (requestId, status, token) => {
  try {
    const response = await fetch(`${API_BASE}/api/cleaning/${requestId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.warn('Failed to update cleaning status:', error.message);
    throw error;
  }
};

export const updateReceptionStatus = async (itemId, status, token) => {
  try {
    const response = await fetch(`${API_BASE}/api/reception/${itemId}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.warn('Failed to update reception status:', error.message);
    throw error;
  }
};

export const updateLightStatus = async (room, status, brightness, token) => {
  try {
    const response = await fetch(`${API_BASE}/api/lights/${room}`, {
      method: 'PATCH',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ light: status, brightness }),
    });

    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }

    return await response.json();
  } catch (error) {
    console.warn('Failed to update light status:', error.message);
    throw error;
  }
};
