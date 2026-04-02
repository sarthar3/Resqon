const BASE = "http://127.0.0.1:8000/api"

async function request(path, opts = {}) {

  opts.headers = {
    "Content-Type": "application/json",
    ...(opts.headers || {})
  }

  const res = await fetch(BASE + path, opts)

  const data = await res.json()

  if (!res.ok) {
    throw new Error(data.detail || "API request failed")
  }

  return data
}

/* AUTH */

export async function login(creds) {

  const data = await request("/auth/login", {
    method: "POST",
    body: JSON.stringify(creds)
  })

  if (data.access_token) {

    localStorage.setItem("resqon_token", data.access_token)
    localStorage.setItem("resqon_user", JSON.stringify(data.user))

  }

  return data
}

export function register(user) {

  return request("/auth/register", {
    method: "POST",
    body: JSON.stringify(user)
  })

}

/* SOS */

export function fetchSOS() {
  return request("/sos/")
}

export function createSOS(payload) {

  return request("/sos/create", {
    method: "POST",
    body: JSON.stringify(payload)
  })

}

export const sendSOS = createSOS