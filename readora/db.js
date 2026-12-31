(function (global) {
  const DB_NAME = "ReadoraSecureDB";
  const DB_VERSION = 1;
  const STORES = [
    "users",
    "reading_content",
    "bookmarks",
    "quiz_responses",
    "notes",
    "learning_history",
    "crypto_keys"
  ];

  const LS_MAP = {
    users: "readora_users_v1",
    reading_content: "readora_admin_stories_v1",
    bookmarks: "readora_saved_cards_v1",
    quiz_responses: "readora_quiz_history_v1",
    notes: "readora_notes_v1",
    learning_history: "readora_state_v1"
  };

  let dbPromise = null;
  let aesKeyPromise = null;

  function openIDB() {
    if (typeof indexedDB === "undefined") return Promise.resolve(null);
    if (dbPromise) return dbPromise;

    dbPromise = new Promise((resolve) => {
      try {
        const req = indexedDB.open(DB_NAME, DB_VERSION);
        req.onupgradeneeded = () => {
          const db = req.result;
          STORES.forEach((name) => {
            if (!db.objectStoreNames.contains(name)) {
              db.createObjectStore(name, { keyPath: "id" });
            }
          });
        };
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
      } catch {
        resolve(null);
      }
    });
    return dbPromise;
  }

  function idbGet(db, storeName, key) {
    return new Promise((resolve) => {
      if (!db) return resolve(null);
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).get(key);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => resolve(null);
    });
  }

  function idbPut(db, storeName, record) {
    return new Promise((resolve) => {
      if (!db) return resolve(false);
      const tx = db.transaction(storeName, "readwrite");
      tx.objectStore(storeName).put(record);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => resolve(false);
    });
  }

  function idbGetAll(db, storeName) {
    return new Promise((resolve) => {
      if (!db) return resolve([]);
      const tx = db.transaction(storeName, "readonly");
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => resolve([]);
    });
  }

  async function getAesKey(db) {
    if (typeof crypto === "undefined" || !crypto.subtle) return null;
    if (aesKeyPromise) return aesKeyPromise;

    aesKeyPromise = (async () => {
      try {
        const existing = await idbGet(db, "crypto_keys", "master_aes_key");
        if (existing?.key) return existing.key;
        const key = await crypto.subtle.generateKey(
          { name: "AES-GCM", length: 256 },
          false,
          ["encrypt", "decrypt"]
        );
        await idbPut(db, "crypto_keys", { id: "master_aes_key", key, createdAt: new Date().toISOString() });
        return key;
      } catch {
        return null;
      }
    })();

    return aesKeyPromise;
  }

  function bufToB64(buf) {
    const bytes = new Uint8Array(buf);
    let bin = "";
    for (let i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin);
  }

  function b64ToBuf(b64) {
    const bin = atob(b64);
    const bytes = new Uint8Array(bin.length);
    for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }

  async function encryptPayload(db, payload) {
    const key = await getAesKey(db);
    const json = JSON.stringify(payload);
    if (!key) return { encrypted: false, data: payload };
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encoded = new TextEncoder().encode(json);
    const cipher = await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, encoded);
    return {
      encrypted: true,
      iv: bufToB64(iv),
      ciphertext: bufToB64(cipher)
    };
  }

  async function decryptRecord(db, rec) {
    if (!rec) return null;
    if (!rec.encrypted) return rec.data;
    const key = await getAesKey(db);
    if (!key) return null;
    const iv = b64ToBuf(rec.iv);
    const cipher = b64ToBuf(rec.ciphertext);
    const plain = await crypto.subtle.decrypt({ name: "AES-GCM", iv }, key, cipher);
    return JSON.parse(new TextDecoder().decode(plain));
  }

  function getActiveUserEmail() {
    try {
      return (
        localStorage.getItem("readora_session_v1") ||
        sessionStorage.getItem("readora_session_v1") ||
        "guest@readora.local"
      );
    } catch {
      return "guest@readora.local";
    }
  }

  function readLS(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch {
      return fallback;
    }
  }

  async function syncStoreToIDB(storeName, value) {
    const db = await openIDB();
    if (!db) return false;
    const wrapped = await encryptPayload(db, value);
    return idbPut(db, storeName, {
      id: "primary",
      ...wrapped,
      updatedAt: new Date().toISOString()
    });
  }

  async function readStoreFromIDB(storeName, fallback) {
    const db = await openIDB();
    if (!db) return fallback;
    const rec = await idbGet(db, storeName, "primary");
    if (!rec) return fallback;
    const decoded = await decryptRecord(db, rec);
    return decoded ?? fallback;
  }

  async function checkBackendHealth() {
    if (typeof fetch !== "function" || typeof location === "undefined" || location.protocol === "file:") {
      return { online: false };
    }
    try {
      const res = await fetch("/api/health", { credentials: "same-origin" });
      if (!res.ok) return { online: false };
      return { online: true, ...(await res.json()) };
    } catch {
      return { online: false };
    }
  }

  async function pushToBackend(endpoint, method, payload) {
    if (typeof fetch !== "function" || typeof location === "undefined" || location.protocol === "file:") {
      return null;
    }
    try {
      const res = await fetch(endpoint, {
        method,
        credentials: "same-origin",
        headers: {
          "Content-Type": "application/json",
          "X-Readora-User": getActiveUserEmail()
        },
        body: payload ? JSON.stringify(payload) : undefined
      });
      return res.ok ? await res.json() : null;
    } catch {
      return null;
    }
  }

  async function saveUsers(users) {
    try {
      localStorage.setItem(LS_MAP.users, JSON.stringify(users));
    } catch {
      // Ignore storage errors
    }
    await syncStoreToIDB("users", users);
  }

  async function saveReadingContent(stories) {
    try {
      localStorage.setItem(LS_MAP.reading_content, JSON.stringify(stories));
    } catch {
      // Ignore storage errors
    }
    await syncStoreToIDB("reading_content", stories);
    await pushToBackend("/api/content", "PUT", { stories });
  }

  async function saveBookmarks(storyIds) {
    try {
      localStorage.setItem(LS_MAP.bookmarks, JSON.stringify(storyIds));
    } catch {
      // Ignore storage errors
    }
    await syncStoreToIDB("bookmarks", storyIds);
    await pushToBackend("/api/bookmarks", "PUT", { storyIds });
  }

  async function saveQuizResponse(entry, fullHistory) {
    if (fullHistory) {
      try {
        localStorage.setItem(LS_MAP.quiz_responses, JSON.stringify(fullHistory));
      } catch {
        // Ignore storage errors
      }
      await syncStoreToIDB("quiz_responses", fullHistory);
    }
    await pushToBackend("/api/quiz-responses", "POST", entry);
  }

  async function saveNotes(notes) {
    try {
      localStorage.setItem(LS_MAP.notes, JSON.stringify(notes));
    } catch {
      // Ignore storage errors
    }
    await syncStoreToIDB("notes", notes);
    await pushToBackend("/api/notes", "PUT", { notes });
  }

  async function saveLearningHistory(historyObj) {
    try {
      localStorage.setItem(LS_MAP.learning_history, JSON.stringify(historyObj));
    } catch {
      // Ignore storage errors
    }
    await syncStoreToIDB("learning_history", historyObj);
    await pushToBackend("/api/history", "PUT", { history: historyObj });
  }

  async function syncAllStores() {
    const users = readLS(LS_MAP.users, []);
    const content = readLS(LS_MAP.reading_content, typeof STORIES !== "undefined" ? STORIES : []);
    const bookmarks = readLS(LS_MAP.bookmarks, []);
    const quizResponses = readLS(LS_MAP.quiz_responses, []);
    const notes = readLS(LS_MAP.notes, []);
    const history = readLS(LS_MAP.learning_history, null);

    await syncStoreToIDB("users", users);
    await syncStoreToIDB("reading_content", content);
    await syncStoreToIDB("bookmarks", bookmarks);
    await syncStoreToIDB("quiz_responses", quizResponses);
    await syncStoreToIDB("notes", notes);
    if (history) await syncStoreToIDB("learning_history", history);

    const health = await checkBackendHealth();
    if (health.online) {
      await pushToBackend("/api/content", "PUT", { stories: content });
      await pushToBackend("/api/bookmarks", "PUT", { storyIds: bookmarks });
      await pushToBackend("/api/notes", "PUT", { notes });
      if (history) await pushToBackend("/api/history", "PUT", { history });
    }

    return {
      indexedDbActive: Boolean(await openIDB()),
      aesEncrypted: typeof crypto !== "undefined" && Boolean(crypto.subtle),
      sqliteBackend: health.online,
      counts: {
        users: users.length,
        readingContent: content.length,
        bookmarks: bookmarks.length,
        quizResponses: quizResponses.length,
        notes: notes.length,
        learningHistory: history ? (history.completed?.length || 0) : 0
      }
    };
  }

  async function inspectRawEncryptedRecord(storeName) {
    const db = await openIDB();
    if (!db) return null;
    return idbGet(db, storeName, "primary");
  }

  global.ReadoraDB = {
    DB_NAME,
    STORES,
    syncAllStores,
    checkBackendHealth,
    saveUsers,
    saveReadingContent,
    saveBookmarks,
    saveQuizResponse,
    saveNotes,
    saveLearningHistory,
    readStoreFromIDB,
    inspectRawEncryptedRecord
  };

  /* Defer background sync so initial page paint stays snappy */
  if (typeof window !== "undefined") {
    const runIdle =
      typeof requestIdleCallback === "function"
        ? (fn) => requestIdleCallback(fn, { timeout: 1000 })
        : (fn) => setTimeout(fn, 120);
    runIdle(() => {
      syncAllStores().catch(() => {});
    });
  }
})(typeof window !== "undefined" ? window : globalThis);
