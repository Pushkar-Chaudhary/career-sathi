// Small per-account storage in this browser. Nothing here is sent to the server.
const keyFor = (userId, name) => `career-sathi:${userId}:${name}`;

export function readDevice(userId, name) {
  try {
    return JSON.parse(localStorage.getItem(keyFor(userId, name)));
  } catch {
    return null;
  }
}

export function writeDevice(userId, name, value) {
  try {
    if (value == null) localStorage.removeItem(keyFor(userId, name));
    else localStorage.setItem(keyFor(userId, name), JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function clearDevice(userId) {
  try {
    const prefix = keyFor(userId, "");
    Object.keys(localStorage).filter((key) => key.startsWith(prefix)).forEach((key) => localStorage.removeItem(key));
    return true;
  } catch {
    return false;
  }
}
