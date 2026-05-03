import api from "./client";

// ✅ ADD MEMBER (FIXED PATH)
export const addMember = (projectId, email) => {
  return api.post(`/projects/${projectId}/members`, { email });
};

// (optional)
export const deleteProject = (projectId) => {
  return api.delete(`/projects/${projectId}`);
};