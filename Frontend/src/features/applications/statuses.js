// Values match the API's application statuses.
export const STATUSES = [
  { value: "saved", label: "Saved" },
  { value: "applied", label: "Applied" },
  { value: "interviewing", label: "Interviewing" },
  { value: "offer", label: "Offer" },
  { value: "rejected", label: "Not selected" },
];

export const countByStatus = (applications) => STATUSES.map((status) => ({ ...status, count: applications.filter((item) => item.status === status.value).length }));
