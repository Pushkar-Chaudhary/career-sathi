export const formatDate = (value) => new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(value));

export const messageFrom = (error, fallback) => error.response?.data?.message || fallback;

export const excerpt = (text = "", length = 90) => {
  const line = text.replace(/\s+/g, " ").trim();
  return line.length > length ? `${line.slice(0, length).trimEnd()}…` : line;
};
