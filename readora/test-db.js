const assert = require("node:assert/strict");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");
const { createServer } = require("./server");

async function runTests() {
  const tempDb = path.join(os.tmpdir(), `readora-test-${Date.now()}.db`);
  const { server } = createServer(tempDb);

  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const { port } = server.address();
  const baseUrl = `http://127.0.0.1:${port}`;
  let cookie = "";

  try {
    // 1. Register user
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Alex Rivera",
        email: "alex@readora.app",
        password: "StrongPassword123!"
      })
    });
    assert.equal(regRes.status, 201);
    const setCookie = regRes.headers.get("set-cookie");
    assert.ok(setCookie && setCookie.includes("readora_sid="), "Session cookie issued");
    cookie = setCookie.split(";")[0];

    // 2. Update profile & verify /api/auth/me
    const profRes = await fetch(`${baseUrl}/api/auth/profile`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ name: "Alex R.", dailyGoal: 4, theme: "sepia", bio: "Loves science" })
    });
    assert.equal(profRes.status, 200);
    const meRes = await fetch(`${baseUrl}/api/auth/me`, { headers: { Cookie: cookie } });
    const meJson = await meRes.json();
    assert.equal(meJson.user.name, "Alex R.");
    assert.equal(meJson.user.dailyGoal, 4);

    // 3. Store & read reading content
    const putContent = await fetch(`${baseUrl}/api/content`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        stories: [
          {
            id: "test-card",
            title: "Deep Ocean Light",
            category: "Science",
            difficulty: "Intermediate",
            wordCount: 150,
            paragraphs: ["Paragraph one."],
            vocab: {},
            quiz: []
          }
        ]
      })
    });
    assert.equal(putContent.status, 200);
    const getContent = await (await fetch(`${baseUrl}/api/content`)).json();
    assert.equal(getContent.stories.length, 1);
    assert.equal(getContent.stories[0].title, "Deep Ocean Light");

    // 4. Store & read bookmarks
    await fetch(`${baseUrl}/api/bookmarks`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({ storyIds: ["test-card"] })
    });
    const bm = await (await fetch(`${baseUrl}/api/bookmarks`, { headers: { Cookie: cookie } })).json();
    assert.deepEqual(bm.storyIds, ["test-card"]);

    // 5. Store & read quiz responses
    const qzPost = await fetch(`${baseUrl}/api/quiz-responses`, {
      method: "POST",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        storyId: "test-card",
        topic: "Deep Ocean Light",
        score: 3,
        total: 4,
        pct: 75,
        answers: [{ question: "Q1", isCorrect: true }]
      })
    });
    assert.equal(qzPost.status, 201);
    const qzList = await (await fetch(`${baseUrl}/api/quiz-responses`, { headers: { Cookie: cookie } })).json();
    assert.equal(qzList.responses.length, 1);
    assert.equal(qzList.responses[0].pct, 75);

    // 6. Store & read personal notes
    await fetch(`${baseUrl}/api/notes`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        notes: [
          {
            id: "note_1",
            storyId: "test-card",
            title: "Main Takeaway",
            tag: "Summary",
            content: "Key summary text.",
            pinned: true
          }
        ]
      })
    });
    const notesRes = await (await fetch(`${baseUrl}/api/notes`, { headers: { Cookie: cookie } })).json();
    assert.equal(notesRes.notes.length, 1);
    assert.equal(notesRes.notes[0].pinned, true);

    // 7. Store & read learning history
    await fetch(`${baseUrl}/api/history`, {
      method: "PUT",
      headers: { "Content-Type": "application/json", Cookie: cookie },
      body: JSON.stringify({
        history: {
          streak: 6,
          xp: 220,
          dailyRead: 2,
          bestScore: 100,
          completed: ["test-card"],
          scoresByStory: { "test-card": 75 },
          weekly: [1, 1, 1, 1, 1, 1, 2],
          vocab: [{ word: "bioluminescence", mastered: true }]
        }
      })
    });
    const histRes = await (await fetch(`${baseUrl}/api/history`, { headers: { Cookie: cookie } })).json();
    assert.equal(histRes.history.streak, 6);
    assert.equal(histRes.history.xp, 220);

    // 8. Verify health endpoint counts
    const health = await (await fetch(`${baseUrl}/api/health`)).json();
    assert.equal(health.ok, true);
    assert.equal(health.counts.users, 1);
    assert.equal(health.counts.readingContent, 1);
    assert.equal(health.counts.bookmarks, 1);
    assert.equal(health.counts.quizResponses, 1);
    assert.equal(health.counts.notes, 1);
    assert.equal(health.counts.learningHistory, 1);

    console.log("SQLite Secure Database tests PASSED:", JSON.stringify(health.counts));
  } finally {
    await new Promise((resolve) => server.close(resolve));
    for (const suffix of ["", "-wal", "-shm"]) {
      if (fs.existsSync(tempDb + suffix)) fs.unlinkSync(tempDb + suffix);
    }
  }
}

runTests().catch((err) => {
  console.error(err);
  process.exit(1);
});
