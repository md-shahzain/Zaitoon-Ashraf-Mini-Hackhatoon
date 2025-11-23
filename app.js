document.addEventListener('DOMContentLoaded', () => {
  let posts = JSON.parse(localStorage.getItem('posts') || '[]');
  let currentUser = null;

  const userNameDisplay = document.getElementById('user-name');
  const authContainer = document.getElementById('auth-container');
  const dashboardContainer = document.getElementById('dashboard-container');
  const postTitle = document.getElementById('post-title');
  const postText = document.getElementById('post-text');
  const postImage = document.getElementById('post-image');
  const postBtn = document.getElementById('post-btn');
  const postsFeed = document.getElementById('posts-feed');
  const searchInput = document.getElementById('dashboard-search');
  const editModal = document.getElementById('edit-modal');
  const editTitle = document.getElementById('edit-title');
  const editDesc = document.getElementById('edit-description');
  const editImage = document.getElementById('edit-image');
  const saveEdit = document.getElementById('save-edit');
  const closeEdit = document.getElementById('close-edit');
  const signupForm = document.getElementById('signup-form');
  const loginForm = document.getElementById('login-form');
  const showLoginBtn = document.getElementById('show-login');
  const showSignupBtn = document.getElementById('show-signup');
  const logoutBtn = document.getElementById('logout-btn-sidebar');
  let editId = null;

  showLoginBtn.addEventListener('click', () => {
    loginForm.style.display = 'block';
    signupForm.style.display = 'none';
    authContainer.classList.add('active');
  });
  showSignupBtn.addEventListener('click', () => {
    signupForm.style.display = 'block';
    loginForm.style.display = 'none';
    authContainer.classList.add('active');
  });
  document.addEventListener('click', e => {
    if (!authContainer.contains(e.target) &&
        !showLoginBtn.contains(e.target) &&
        !showSignupBtn.contains(e.target)) {
      authContainer.classList.remove('active');
    }
  });

  signupForm.addEventListener('submit', e => {
    e.preventDefault();
    const name = document.getElementById('signup-name').value.trim();
    const email = document.getElementById('signup-email').value.trim();
    const password = document.getElementById('signup-password').value.trim();
    if (name && email && password) {
      localStorage.setItem('user', JSON.stringify({ name, email, password }));
      loginUser(name);
    }
  });

  loginForm.addEventListener('submit', e => {
    e.preventDefault();
    const email = document.getElementById('login-email').value.trim();
    const password = document.getElementById('login-password').value.trim();
    const storedUser = JSON.parse(localStorage.getItem('user'));
    if (storedUser && storedUser.email === email && storedUser.password === password) {
      loginUser(storedUser.name);
    } else {
      alert('Invalid credentials');
    }
  });

  document.getElementById("close-signup").onclick = function () {
    document.getElementById("signup-form").style.display = "none";
    document.getElementById("auth-container").style.right = "-400px"; // slide out
};

document.getElementById("close-login").onclick = function () {
    document.getElementById("login-form").style.display = "none";
    document.getElementById("auth-container").style.right = "-400px"; // slide out
};


  function loginUser(name) {
    currentUser = name;
    userNameDisplay.innerText = currentUser;
    authContainer.classList.remove('active');
    renderPosts();
  }

  logoutBtn.addEventListener('click', () => {
    currentUser = null;
    userNameDisplay.innerText = 'Guest';
  });

  function renderPosts(filter = '') {
    postsFeed.innerHTML = '';
    posts
      .filter(p =>
        p.title.toLowerCase().includes(filter.toLowerCase()) ||
        p.description.toLowerCase().includes(filter.toLowerCase())
      )
      .forEach(post => {
        const postEl = document.createElement('div');
        postEl.classList.add('post');
        postEl.innerHTML = `
          <div class="post-header">
            <div class="user-info">
              <span class="user-name">${post.user}</span>
              <span class="post-date">${post.date}</span>
              <span class="post-time">${post.time}</span>
            </div>
            <div class="post-actions">
              ${
                post.user === currentUser
                  ? `<button class="edit-post">Edit</button><button class="delete-post">Delete</button>`
                  : ''
              }
            </div>
          </div>
          <h4 class="post-title">${post.title}</h4>
          <p class="post-description">${post.description}</p>
          <img src="${post.image}" alt="Post Image">
          <div class="post-interactions">
            <button class="like-btn"><i>❤</i> <span class="like-count">${post.likes.length}</span></button>
          </div>
          <div class="feedback-section">
            <div class="feedback-list">
              ${
                post.feedback
                  .map(f => `
                    <div class="feedback-item">
                      <strong>${f.user}:</strong> ${f.text}
                    </div>
                  `)
                  .join('')
              }
            </div>
            <textarea class="feedback-input" placeholder="Write feedback..."></textarea>
            <button class="add-feedback">Add Feedback</button>
          </div>
        `;
        postsFeed.appendChild(postEl);

        postEl.querySelector('.like-btn').addEventListener('click', () => {
          if (post.likes.includes(currentUser)) {
            post.likes = post.likes.filter(u => u !== currentUser);
          } else {
            post.likes.push(currentUser);
          }
          savePosts();
          renderPosts(searchInput.value);
        });

        const editBtn = postEl.querySelector('.edit-post');
        if (editBtn) {
          editBtn.addEventListener('click', () => {
            editId = post.id;
            editTitle.value = post.title;
            editDesc.value = post.description;
            editImage.value = post.image;
            editModal.style.display = 'flex';
          });
        }
        const deleteBtn = postEl.querySelector('.delete-post');
        if (deleteBtn) {
          deleteBtn.addEventListener('click', () => {
            if (confirm('Delete this post?')) {
              posts = posts.filter(p => p.id !== post.id);
              savePosts();
              renderPosts(searchInput.value);
            }
          });
        }

        const addFbBtn = postEl.querySelector('.add-feedback');
        const fbInput = postEl.querySelector('.feedback-input');
        addFbBtn.addEventListener('click', () => {
          const text = fbInput.value.trim();
          if (text) {
            post.feedback.push({
              user: currentUser,
              text: text,
              date: new Date().toLocaleDateString(),
              time: new Date().toLocaleTimeString()
            });
            fbInput.value = '';
            savePosts();
            renderPosts(searchInput.value);
          }
        });
      });
  }

  function savePosts() {
    localStorage.setItem('posts', JSON.stringify(posts));
  }

  postBtn.addEventListener('click', () => {
    const title = postTitle.value.trim();
    const desc = postText.value.trim();
    const img = postImage.value.trim();
    if (!title || !desc || !img) {
      alert('All fields required!');
      return;
    }
    const now = new Date();
    posts.unshift({
      id: Date.now(),
      user: currentUser,
      title,
      description: desc,
      image: img,
      likes: [],
      feedback: [],
      date: now.toLocaleDateString(),
      time: now.toLocaleTimeString()
    });
    postTitle.value = '';
    postText.value = '';
    postImage.value = '';
    savePosts();
    renderPosts(searchInput.value);
  });

  saveEdit.addEventListener('click', () => {
    if (editId) {
      const post = posts.find(p => p.id === editId);
      post.title = editTitle.value.trim();
      post.description = editDesc.value.trim();
      post.image = editImage.value.trim();
      savePosts();
      renderPosts(searchInput.value);
      editModal.style.display = 'none';
    }
  });
  closeEdit.addEventListener('click', () => {
    editModal.style.display = 'none';
  });

  searchInput.addEventListener('input', () => {
    renderPosts(searchInput.value);
  });

  renderPosts();
});
