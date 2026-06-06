// In-memory session store for hackathon MVP — resets on server restart
const sessions = new Map();

export function getSession(sessionId) {
  return sessions.get(sessionId) || { transcript: "", status: "live" };
}

export function appendTranscript(sessionId, text) {
  const session = getSession(sessionId);
  session.transcript = (session.transcript + " " + text).trim();
  sessions.set(sessionId, session);
}

export function setTranscript(sessionId, text) {
  const session = getSession(sessionId);
  session.transcript = text.trim();
  sessions.set(sessionId, session);
}

export function setSessionStatus(sessionId, status) {
  const session = getSession(sessionId);
  session.status = status;
  sessions.set(sessionId, session);
}

export function createSession(sessionId) {
  sessions.set(sessionId, { transcript: "", status: "live" });
}
