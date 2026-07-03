async function fetchPosts() {
  const res = await fetch("posts/posts.json");
  if (!res.ok) return [];
  const posts = await res.json();
  return posts.sort((a, b) => (a.date < b.date ? 1 : -1));
}

async function renderPostList() {
  const listEl = document.getElementById("post-list");
  const posts = await fetchPosts();

  if (posts.length === 0) {
    listEl.innerHTML = '<li class="empty-message">아직 작성된 글이 없습니다.</li>';
    return;
  }

  listEl.innerHTML = posts
    .map(
      (post) => `
    <li>
      <a href="post.html?slug=${encodeURIComponent(post.slug)}">${post.title}</a>
      <span class="post-date">${post.date}</span>
    </li>`
    )
    .join("");
}

async function renderPost() {
  const contentEl = document.getElementById("post-content");
  const params = new URLSearchParams(window.location.search);
  const slug = params.get("slug");

  if (!slug) {
    contentEl.innerHTML = "<p>글을 찾을 수 없습니다.</p>";
    return;
  }

  const posts = await fetchPosts();
  const meta = posts.find((p) => p.slug === slug);

  if (!meta) {
    contentEl.innerHTML = "<p>글을 찾을 수 없습니다.</p>";
    return;
  }

  document.title = meta.title;

  const res = await fetch(`posts/${meta.slug}.md`);
  if (!res.ok) {
    contentEl.innerHTML = "<p>글 내용을 불러올 수 없습니다.</p>";
    return;
  }
  const md = await res.text();

  contentEl.innerHTML = `
    <h1>${meta.title}</h1>
    <span class="post-date">${meta.date}</span>
    ${renderMarkdown(md)}
  `;
}
