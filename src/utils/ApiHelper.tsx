/**
 * Central API layer (axios). Every page calls the backend through these helpers; they encrypt the
 * request body, decrypt the response and log the user out on 401/403. Base URL/token/key come from VITE_APP_* env vars.
 */
import axios from 'axios';
import { clearCookies, getCookie } from './CookieComponent';
import { decrypt, decryptData, eLevel, encryptData, getEncodedCookie } from './reusable';

// Env config (.env): VITE_APP_API_URL = backend base URL, VITE_APP_API_TOKEN = public app token,
// VITE_APP_ENCRYPT_KEY = XOR key used by encrypt/decrypt in reusable.ts (must match the backend).
export const URL = {
  apibaseurl: import.meta.env.VITE_APP_API_URL
};

export const public_token = {
  token: import.meta.env.VITE_APP_API_TOKEN
};

export const Securitykey = import.meta.env.VITE_APP_ENCRYPT_KEY || '';

// Session expired/invalid: wipe cookies + sessionStorage and reload, so RouteGuards send the user to /login.
const handleAuthFailure = () => {
  clearCookies();
  sessionStorage.clear();
  location.reload();
};

// API HEADER
/**
 * Builds axios config for logged-in calls: public token + user's `token` cookie (x-token).
 * `encryptionLevel` (0-3, see eLevel in reusable.ts) is sent as the `elevel` header and also decides how the body is encrypted.
 */
export const apiHeader = (isFormData: any, encryptionLevel: any = 0) => {
    const token = getEncodedCookie('token') || '';

  if (!isFormData) {
    return {
      headers: {
        'x-authorization': `Token ${public_token.token}`,
        'x-token': token,
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
        elevel: encryptionLevel
      }
    };
  }

  return {
    headers: {
      'x-authorization': `Token ${public_token.token}`,
      'x-token': token,
      'Content-Type': 'multipart/form-data',
      elevel: encryptionLevel
    }
  };
};

// API CALL for public POST (no auth)
// Used before login (e.g. login/register). Builds its own headers; no x-token and no 401 handling.
// NOTE: all helpers return the axios response (data already decrypted), or undefined on network error.
export const postDataNoAccess = async (api: any, data: any, encryptionLevel: any = 0) => {
  try {
    const headers = {
      headers: {
        'x-authorization': `Token ${public_token.token}`,
        'Content-Type': 'application/json',
        Accept: 'application/json',
        'Access-Control-Allow-Origin': '*',
        elevel: encryptionLevel
      }
    };

    const url = `${URL.apibaseurl}${api}`;

    if (!(data instanceof FormData)) {
      data = encryptData(data, eLevel[encryptionLevel]);
    }

    const response = await axios.post(url, data, headers);

    if (String(response?.status) === '200') {
      const elevel = response.headers['x-elevel'] || 0;
      response.data = decryptData(response.data, eLevel[elevel]);
    }

    return response;
  } catch (error: any) {
    console.error('Error in postDataNoAccess:', error.message);
    return undefined;
  }
};

// API CALL for POST method
// Usage: postData('/path', body, apiHeader(false, level)). Response decrypted using the server's `x-elevel` header.
export const postData = async (api: string, data: any, headers: any) => {
  try {
    const url = `${URL.apibaseurl}${api}`;

    if (!(data instanceof FormData)) {
      data = encryptData(data, eLevel[headers.headers.elevel]);
    }

    const response = await axios.post(url, data, headers);

    if (String(response?.status) === '200') {
      const elevel = response.headers['x-elevel'] || 0;
      const responseData = decryptData(response.data, eLevel[elevel]);
      response.data = responseData;

      if (['401', '403'].includes(String(responseData?.status))) {
        handleAuthFailure();
      }
    }

    return response;
  } catch (error: any) {
    console.error('Error in postData:', error.message);
    return undefined;
  }
};

// API CALL for GET method
// `params` go in the query string unencrypted; only the response is decrypted.
export const getData = async (api: string, params: any, headers: any) => {
  try {
    const url = `${URL.apibaseurl}${api}`;
    const response = await axios.get(url, { params, headers: headers.headers });

    if (String(response?.status) === '200') {
      const elevel = response.headers['x-elevel'] || 0;
      const responseData = decryptData(response.data, eLevel[elevel]);
      response.data = responseData;

      if (['401', '403'].includes(String(responseData?.status))) {
        handleAuthFailure();
      }
    }
    return response;
  } catch (error: any) {
    console.error('Error in getData:', error.message);
    return undefined;
  }
};

// API CALL for PATCH method
export const patchData = async (api: string, data: any, headers: any) => {
  try {
    const url = `${URL.apibaseurl}${api}`;

    if (!(data instanceof FormData)) {
      data = encryptData(data, eLevel[headers.headers.elevel]);
    }

    const response = await axios.patch(url, data, headers);

    if (String(response?.status) === '200') {
      const elevel = response.headers['x-elevel'] || 0;
      const responseData = decryptData(response.data, eLevel[elevel]);
      response.data = responseData;

      if (['401', '403'].includes(String(responseData?.status))) {
        handleAuthFailure();
      }
    }

    return response;
  } catch (error: any) {
    console.error('Error in patchData:', error.message);
    return undefined;
  }
};

// API CALL for PUT method
export const putData = async (api: string, data: any, headers: any) => {
  try {
    const url = `${URL.apibaseurl}${api}`;

    if (!(data instanceof FormData)) {
      data = encryptData(data, eLevel[headers.headers.elevel]);
    }

    const response = await axios.put(url, data, headers);

    if (String(response?.status) === '200') {
      const elevel = response.headers['x-elevel'] || 0;
      const responseData = decryptData(response.data, eLevel[elevel]);
      response.data = responseData;

      if (['401', '403'].includes(String(responseData?.status))) {
        handleAuthFailure();
      }
    }
    return response;
  } catch (error: any) {
    console.error('Error in putData:', error.message);
    return undefined;
  }
};

// API CALL for DELETE method
export const deleteData = async (api: string, data: any, headers: any) => {
  try {
    const url = `${URL.apibaseurl}${api}`;

    if (data && !(data instanceof FormData)) {
      data = encryptData(data, eLevel[headers.headers.elevel]);
    }

    const response = await axios.delete(url, { data, headers: headers.headers });

    if (String(response?.status) === '200') {
      const elevel = response.headers['x-elevel'] || 0;
      const responseData = decryptData(response.data, eLevel[elevel]);
      response.data = responseData;

      if (['401', '403'].includes(String(responseData?.status))) {
        handleAuthFailure();
      }
    }

    return response;
  } catch (error: any) {
    console.error('Error in deleteData:', error.message);
    return undefined;
  }
};
