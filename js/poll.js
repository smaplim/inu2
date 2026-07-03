import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  increment,
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const db = getFirestore();

// 설문 문항 정의: 새 투표를 추가하려면 이 배열에 항목을 추가하면 된다.
const POLLS = [
  {
    id: "example-poll",
    question: "가장 마음에 드는 아이디어는?",
    options: ["아이디어 A", "아이디어 B", "아이디어 C"],
  },
];

const votedKey = (pollId) => `voted:${pollId}`;

async function getPollCounts(pollId, options) {
  const ref = doc(db, "polls", pollId);
  const snap = await getDoc(ref);
  const data = snap.exists() ? snap.data() : {};
  const counts = {};
  options.forEach((_, idx) => {
    counts[idx] = data[`option_${idx}`] || 0;
  });
  return counts;
}

async function submitVote(pollId, optionIdx) {
  const ref = doc(db, "polls", pollId);
  await setDoc(
    ref,
    { [`option_${optionIdx}`]: increment(1) },
    { merge: true }
  );
  localStorage.setItem(votedKey(pollId), String(optionIdx));
}

function renderResults(container, poll, counts) {
  const total = Object.values(counts).reduce((a, b) => a + b, 0);
  container.innerHTML = poll.options
    .map((label, idx) => {
      const count = counts[idx] || 0;
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      return `
        <div class="poll-result-bar">
          <div class="poll-result-fill" style="width:${pct}%"></div>
          <div class="poll-result-label">
            <span>${label}</span>
            <span>${count}표 (${pct}%)</span>
          </div>
        </div>`;
    })
    .join("");
}

async function renderPoll(poll, wrapperEl) {
  wrapperEl.innerHTML = `
    <h2>${poll.question}</h2>
    <div class="poll-options" data-poll="${poll.id}"></div>
    <div class="poll-results" data-poll-results="${poll.id}" style="display:none"></div>
    <p class="poll-status" data-poll-status="${poll.id}"></p>
  `;

  const optionsEl = wrapperEl.querySelector(`[data-poll="${poll.id}"]`);
  const resultsEl = wrapperEl.querySelector(`[data-poll-results="${poll.id}"]`);
  const statusEl = wrapperEl.querySelector(`[data-poll-status="${poll.id}"]`);

  const alreadyVoted = localStorage.getItem(votedKey(poll.id));

  const showResults = async () => {
    const counts = await getPollCounts(poll.id, poll.options);
    renderResults(resultsEl, poll, counts);
    resultsEl.style.display = "block";
  };

  if (alreadyVoted !== null) {
    optionsEl.style.display = "none";
    statusEl.textContent = "이미 투표하셨습니다. 현재 결과입니다.";
    await showResults();
    return;
  }

  optionsEl.innerHTML = poll.options
    .map(
      (label, idx) =>
        `<button class="poll-option-btn" data-idx="${idx}">${label}</button>`
    )
    .join("");

  optionsEl.querySelectorAll(".poll-option-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      optionsEl
        .querySelectorAll(".poll-option-btn")
        .forEach((b) => (b.disabled = true));
      statusEl.textContent = "투표 중...";
      try {
        await submitVote(poll.id, Number(btn.dataset.idx));
        optionsEl.style.display = "none";
        statusEl.textContent = "투표해주셔서 감사합니다!";
        await showResults();
      } catch (err) {
        statusEl.textContent = "투표 중 오류가 발생했습니다.";
        optionsEl
          .querySelectorAll(".poll-option-btn")
          .forEach((b) => (b.disabled = false));
        console.error(err);
      }
    });
  });
}

export async function renderAllPolls() {
  const container = document.getElementById("poll-container");
  for (const poll of POLLS) {
    const wrapper = document.createElement("div");
    wrapper.className = "poll-question";
    container.appendChild(wrapper);
    await renderPoll(poll, wrapper);
  }
}
