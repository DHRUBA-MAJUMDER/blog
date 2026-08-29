import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

// 🚀 Aapka Firebase Config
const firebaseConfig = {
  apiKey: "AIzaSyDN3WcJAoww-0PUrKpQHlSw__EwtM_DZH8",
  authDomain: "gurukul-d3637.firebaseapp.com",
  databaseURL: "https://gurukul-d3637-default-rtdb.firebaseio.com",
  projectId: "gurukul-d3637",
  storageBucket: "gurukul-d3637.appspot.com",
  messagingSenderId: "734719114702",
  appId: "1:734719114702:web:4f8ff79737965035e07f9f",
  measurementId: "G-L9KFHV23LY"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let globalPosts = []; // Database se aaya hua data yahan save hoga

// Fetch Data from Firebase Cloud
async function fetchPostsFromDB() {
  const container = document.getElementById("blog-section");
  if(container) container.innerHTML = `<div style="text-align:center; grid-column: 1/-1;"><h3>Loading latest guides from Cloud... ⏳</h3></div>`;

  try {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const querySnapshot = await getDocs(q);
    globalPosts = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    renderArticles(); // Show on screen
  } catch (error) {
    console.error("Firebase Error: ", error);
    if(container) container.innerHTML = `<div style="text-align:center; grid-column: 1/-1; color: red;"><h3>Error loading data! Please check Firebase Database Rules.</h3></div>`;
  }
}

// Render Articles Grid
function renderArticles(filterCategory = "All", searchQuery = "") {
  const container = document.getElementById("blog-section");
  if (!container) return;

  let posts = globalPosts;

  if (filterCategory !== "All") {
    posts = posts.filter(p => p.category === filterCategory);
  }
  if (searchQuery.trim() !== "") {
    const q = searchQuery.toLowerCase();
    posts = posts.filter(p => p.title.toLowerCase().includes(q) || p.primaryKeyword.toLowerCase().includes(q));
  }

  if (posts.length === 0) {
    container.innerHTML = `<div style="grid-column: 1/-1; text-align: center; padding: 40px;"><h3>No guides found matching your search.</h3></div>`;
    return;
  }

  container.innerHTML = posts.map(post => `
    <article class="post-card">
      <img src="${post.imgUrl}" alt="${post.imgAlt}" class="post-thumb" loading="lazy" />
      <div class="post-content">
        <div class="tag-row">
          <span class="category-badge">${post.category}</span>
          <span class="intent-badge">${post.searchIntent}</span>
        </div>
        <h2 class="post-title">${post.title}</h2>
        <p class="post-excerpt">${post.metaDesc}</p>
        
        <div class="card-actions" style="margin-top: 15px;">
          <button class="read-btn" onclick="openArticleModal('${post.id}')">Read Guide &rarr;</button>
          ${post.actionLink ? `<a href="${post.actionLink}" target="_blank" class="btn-card-buy">${post.actionText || 'Get Quote'}</a>` : ''}
        </div>
      </div>
    </article>
  `).join("");
}

// Article Modal Window
window.openArticleModal = function(id) {
  const post = globalPosts.find(p => p.id === id);
  if (!post) return;

  const modal = document.getElementById("articleModal");
  const body = document.getElementById("modalArticleBody");

  let faqHtml = "";
  if (post.faqs && post.faqs.length > 0) {
    faqHtml = `
      <div class="reader-faq-box">
        <h3>❓ Frequently Asked Questions</h3>
        ${post.faqs.map(f => `<div class="faq-item"><div class="faq-q">${f.q}</div><div class="faq-a">${f.a}</div></div>`).join("")}
      </div>`;
  }

  body.innerHTML = `
    <h1 class="reader-h1">${post.title}</h1>
    <div class="reader-meta">
      <span>📂 Category: <strong>${post.category}</strong></span>
      <span>🎯 Focus: <strong>${post.primaryKeyword}</strong></span>
      <span>📅 Updated: <strong>${post.createdAt}</strong></span>
    </div>
    
    <p class="reader-summary" style="font-size: 1.1rem; color: #475569; font-weight: 500; margin-bottom: 25px; border-left: 4px solid var(--primary); padding-left: 15px; background: #f8fafc; padding: 15px; border-radius: 0 6px 6px 0;">
      <em>${post.metaDesc}</em>
    </p>
    <p class="reader-summary" style="...">
      <em>${post.metaDesc}</em>
    </p>

    <!-- 🟢 AD SLOT 2: Inside Article Modal -->
    <div class="ad-container">
      <div class="test-ad-banner ad-rectangle">
        AdSense Placeholder<br>(300x250)
      </div>
    </div>

    ${post.actionLink ? `<div style="text-align: center; margin: 25px 0;"><a href="${post.actionLink}" target="_blank" class="btn-cta-premium">⚡ ${post.actionText || 'Get Policy Now'}</a></div>` : ''}
    ${post.actionLink ? `<div style="text-align: center; margin: 25px 0;"><a href="${post.actionLink}" target="_blank" class="btn-cta-premium">⚡ ${post.actionText || 'Get Policy Now'}</a></div>` : ''}
    <img src="${post.imgUrl}" alt="${post.imgAlt}" class="reader-img" />
    <div class="reader-body">${post.content}</div>
    ${faqHtml}
  `;

  modal.style.display = "block";
  document.body.style.overflow = "hidden";
}


window.closeArticleModal = function() {
  document.getElementById("articleModal").style.display = "none";
  document.body.style.overflow = "auto";
}


window.calculateQuickEstimate = function() {
  const region = document.getElementById("destRegion").value;
  const days = parseInt(document.getElementById("tripDays").value) || 15;
  const age = parseInt(document.getElementById("travelerAge").value) || 30;
  let basePerDay = 50;
  if (region === "schengen") basePerDay = 75;
  if (region === "usacanada") basePerDay = 140;
  if (region === "worldwide") basePerDay = 110;
  if (age > 50 && age <= 65) basePerDay *= 1.6;
  if (age > 65) basePerDay *= 2.8;

  const minEst = Math.round(basePerDay * days);
  const maxEst = Math.round(minEst * 1.45);
  document.getElementById("calcResult").innerHTML = `Estimated Plan Range: <strong>₹${minEst.toLocaleString('en-IN')} – ₹${maxEst.toLocaleString('en-IN')}</strong>`;
}

// Event Listeners
document.addEventListener("DOMContentLoaded", () => {
  fetchPostsFromDB(); // 🟢 Trigger DB fetch on load

  const catButtons = document.querySelectorAll(".cat-btn");
  catButtons.forEach(btn => {
    btn.addEventListener("click", () => {
      catButtons.forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      renderArticles(btn.getAttribute("data-cat"), document.getElementById("searchInput").value);
    });
  });

  const searchInput = document.getElementById("searchInput");
  if (searchInput) {
    searchInput.addEventListener("input", (e) => {
      const activeCat = document.querySelector(".cat-btn.active")?.getAttribute("data-cat") || "All";
      renderArticles(activeCat, e.target.value);
    });
  }
});