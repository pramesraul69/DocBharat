const API_BASE = 'https://docbharat-api-production.up.railway.app';

export async function apiRequest(path, token, options = {}) {
  const headers = { ...(options.body instanceof FormData ? {} : { 'Content-Type': 'application/json' }), ...(options.headers || {}) };
  if (token) headers.Authorization = 'Bearer ' + token;
  const response = await fetch(API_BASE + path, { ...options, headers });
  const data = response.status === 204 ? null : await response.json().catch(() => ({}));
  if (!response.ok) {
    const error = new Error(data?.error || 'request_failed');
    error.status = response.status;
    throw error;
  }
  return data;
}

export async function uploadPrivateFile(file, token, category) {
  if (!file) throw new Error('file_required');
  if (file.size > 6 * 1024 * 1024) throw new Error('file_too_large');
  const allowed = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp'];
  if (!allowed.includes(file.type)) throw new Error('unsupported_file_type');
  const dataBase64 = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(',')[1] || '');
    reader.onerror = () => reject(new Error('file_read_failed'));
    reader.readAsDataURL(file);
  });
  return apiRequest('/files/upload', token, { method: 'POST', body: JSON.stringify({ mimeType: file.type, dataBase64, category }) });
}

export { API_BASE };
