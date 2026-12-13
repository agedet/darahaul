export const API_BASE =
  import.meta.env.VITE_API_BASE_URL || "http://localhost:3001";

export const resolveFileUrl = (url?: string | null) => {
  if (!url) return null;
  if (url.startsWith("http")) return url;
  return `${API_BASE}${url}`;
};
