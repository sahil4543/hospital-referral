const BASE_URL = window.location.hostname === "localhost"
  ? "/api/referrals"
  : `http://192.168.1.38:8080/api/referrals`;

export const getAll = (search, urgency) => {
  const params = new URLSearchParams();
  if (search) params.append("search", search);
  if (urgency) params.append("urgency", urgency);
  return fetch(`${BASE_URL}?${params.toString()}`).then(r => r.json()).then(data => ({ data }));
};

export const getById = (id) =>
  fetch(`${BASE_URL}/${id}`).then(r => r.json()).then(data => ({ data }));

export const createReferral = (referral) =>
  fetch(BASE_URL, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(referral),
  }).then(r => {
    if (!r.ok) throw new Error("Failed");
    return r.json();
  });

export const updateReferral = (id, referral) =>
  fetch(`${BASE_URL}/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(referral),
  }).then(r => r.json());

export const deleteReferral = (id) =>
  fetch(`${BASE_URL}/${id}`, { method: "DELETE" });