'use strict';

const USERS_URL = 'https://jsonplaceholder.typicode.com/users';
const POSTS_URL = 'https://jsonplaceholder.typicode.com/posts';

const loadUsersBtn  = document.getElementById('loadUsersBtn');
const searchInput   = document.getElementById('searchInput');
const statusMessage = document.getElementById('statusMessage');
const usersList     = document.getElementById('usersList');
const postsArea     = document.getElementById('postsArea');

let allUsers = [];
let searchQuery = '';

function setStatus(text, variant = '') {
  statusMessage.textContent = text;
  statusMessage.className = 'status' + (variant ? ' ' + variant : '');
}

function clearStatus() {
  statusMessage.textContent = '';
  statusMessage.className = 'status';
}

async function loadUsers() {
  loadUsersBtn.disabled = true;
  searchInput.disabled = true;
  setStatus('Загрузка...');
  usersList.textContent = '';
  postsArea.textContent = '';

  try {
    const response = await fetch(USERS_URL);

    if (!response.ok) {
      throw new Error(`Ошибка HTTP: ${response.status} ${response.statusText}`);
    }

    const users = await response.json();

    allUsers = users;
    searchQuery = '';
    searchInput.value = '';
    searchInput.disabled = false;

    renderUsers(allUsers);
    clearStatus();
  } catch (error) {
    console.error(error);
    allUsers = [];
    setStatus(
      `Не удалось загрузить пользователей: ${error.message}. Попробуйте ещё раз.`,
      'error'
    );
    searchInput.disabled = true;
  } finally {
    loadUsersBtn.disabled = false;
  }
}

function renderUsers(users) {
  usersList.textContent = '';

  if (users.length === 0) {
    setStatus('Пользователи не найдены', 'empty');
    return;
  }

  const fragment = document.createDocumentFragment();

  users.forEach((user) => {
    const card = document.createElement('article');
    card.className = 'user-card';

    const name = document.createElement('h3');
    name.textContent = user.name;

    const email = document.createElement('p');
    email.className = 'meta';
    const emailLabel = document.createElement('strong');
    emailLabel.textContent = 'Email: ';
    email.append(emailLabel, document.createTextNode(user.email));

    const city = document.createElement('p');
    city.className = 'meta';
    const cityLabel = document.createElement('strong');
    cityLabel.textContent = 'Город: ';
    city.append(cityLabel, document.createTextNode(user.address?.city ?? '—'));

    const postsBtn = document.createElement('button');
    postsBtn.type = 'button';
    postsBtn.className = 'btn btn-posts';
    postsBtn.textContent = 'Показать публикации';
    postsBtn.addEventListener('click', () => loadPostsForUser(user, postsBtn));

    card.append(name, email, city, postsBtn);
    fragment.append(card);
  });

  usersList.append(fragment);
}

function applySearch() {
  if (allUsers.length === 0) return;

  searchQuery = searchInput.value.trim().toLowerCase();
  clearStatus();

  const filtered = searchQuery
    ? allUsers.filter((u) => u.name.toLowerCase().includes(searchQuery))
    : allUsers;

  if (filtered.length === 0) {
    usersList.textContent = '';
    setStatus('Пользователи не найдены', 'empty');
    return;
  }

  renderUsers(filtered);
}

async function loadPostsForUser(user, button) {
  const originalText = button.textContent;
  button.disabled = true;
  button.textContent = 'Загрузка...';
  setStatus('Загрузка публикаций...');

  postsArea.textContent = '';

  try {
    const url = `${POSTS_URL}?userId=${encodeURIComponent(user.id)}`;
    const response = await fetch(url);

    if (!response.ok) {
      throw new Error(`Ошибка HTTP: ${response.status} ${response.statusText}`);
    }

    const posts = await response.json();

    renderPosts(user, posts.slice(0, 3));
    clearStatus();
  } catch (error) {
    console.error(error);
    setStatus(
      `Не удалось загрузить публикации: ${error.message}. Попробуйте ещё раз.`,
      'error'
    );
    postsArea.textContent = '';
    const p = document.createElement('p');
    p.className = 'placeholder';
    p.textContent = 'Публикации не загружены.';
    postsArea.append(p);
  } finally {
    button.disabled = false;
    button.textContent = originalText;
  }
}

function renderPosts(user, posts) {
  postsArea.textContent = '';

  const title = document.createElement('p');
  title.className = 'posts-title';
  title.textContent = `Публикации пользователя: ${user.name}`;
  postsArea.append(title);

  if (posts.length === 0) {
    const p = document.createElement('p');
    p.className = 'placeholder';
    p.textContent = 'У этого пользователя нет публикаций.';
    postsArea.append(p);
    return;
  }

  const fragment = document.createDocumentFragment();

  posts.forEach((post) => {
    const card = document.createElement('article');
    card.className = 'post-card';

    const heading = document.createElement('h3');
    heading.textContent = post.title;

    const body = document.createElement('p');
    body.textContent = post.body;

    card.append(heading, body);
    fragment.append(card);
  });

  postsArea.append(fragment);
}

loadUsersBtn.addEventListener('click', loadUsers);
searchInput.addEventListener('input', applySearch);