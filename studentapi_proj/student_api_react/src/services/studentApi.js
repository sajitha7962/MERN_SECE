const API_URL = import.meta.env.VITE_API_URL || '/api/students';

async function request(url, options) {
  let response;
  try {
    response = await fetch(url, options);
  } catch {
    throw new Error(
      'Cannot reach the backend server. Make sure student_API_node is running on port 4000.'
    );
  }

  const payload = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(
      payload?.message ||
        `Request failed (${response.status}). Make sure the backend server is running.`
    );
  }
  return payload;
}

export async function getStudents() {
  const payload = await request(API_URL);
  return payload.data || [];
}

export async function createStudent(formData) {
  const payload = await request(API_URL, {
    method: 'POST',
    body: formData,
  });
  return payload.data;
}

export async function updateStudent(id, formData) {
  const payload = await request(`${API_URL}/${id}`, {
    method: 'PUT',
    body: formData,
  });
  return payload.data;
}

export async function deleteStudent(id) {
  const payload = await request(`${API_URL}/${id}`, {
    method: 'DELETE',
  });
  return payload.data;
}
