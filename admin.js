import { initializeApp } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-app.js";
import { getFirestore, collection, getDocs, addDoc, updateDoc, doc, deleteDoc, query, orderBy } from "https://www.gstatic.com/firebasejs/10.8.1/firebase-firestore.js";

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

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

let globalAdminPosts = [];

// Initialize Admin
document.addEventListener("DOMContentLoaded", () => {
  fetchAdminPosts();
  window.addFaqRow(); 
  window.updateSeoScore();
});

async function fetchAdminPosts() {
  const tbody = document.getElementById("articlesTableBody");
  if (tbody) tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">Loading from Cloud Database... ☁️</td></tr>`;
  
  try {
    const q = query(collection(db, "posts"), orderBy("createdAt", "desc"));
    const snapshot = await getDocs(q);
    globalAdminPosts = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
    renderAdminTable();
  } catch (error) {
    console.error(error);
    if(tbody) tbody.innerHTML = `<tr><td colspan="6" style="text-align:center; color:red;">Database Connection Error. Check Firestore Rules.</td></tr>`;
  }
}

function renderAdminTable() {
  const tbody = document.getElementById("articlesTableBody");
  if (!tbody) return;

  if (globalAdminPosts.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align:center;">No articles published yet.</td></tr>`;
    return;
  }

  tbody.innerHTML = globalAdminPosts.map(p => `
    <tr>
      <td><strong>${p.title}</strong><br><small style="color:var(--slate);">/${p.slug}</small></td>
      <td><span class="category-badge">${p.category}</span></td>
      <td><span class="intent-badge">${p.searchIntent}</span></td>
      <td><small>${p.primaryKeyword || 'N/A'}</small></td>
      <td><small style="color:#0284c7;">${p.gscNotes ? p.gscNotes.substring(0, 45) + '...' : 'No notes'}</small></td>
      <td>
        <button class="btn-secondary" style="padding:4px 8px; font-size:0.75rem;" onclick="editPost('${p.id}')">✏️ Edit</button>
        <button class="btn-secondary" style="padding:4px 8px; font-size:0.75rem; background:#fee2e2; color:#b91c1c;" onclick="deletePost('${p.id}')">🗑️ Delete</button>
      </td>
    </tr>
  `).join("");
}

window.saveBlogPost = async function() {
  const title = document.getElementById("postTitle").value.trim();
  const slug = document.getElementById("postSlug").value.trim();
  const category = document.getElementById("postCategory").value;
  const primaryKeyword = document.getElementById("primaryKeyword").value.trim();
  const secondaryKeywords = document.getElementById("secondaryKeywords").value.trim();
  const searchIntent = document.getElementById("searchIntent").value;
  const imgUrl = document.getElementById("imgUrl").value.trim();
  const imgAlt = document.getElementById("imgAlt").value.trim();
  const metaDesc = document.getElementById("metaDesc").value.trim();
  const gscNotes = document.getElementById("gscNotes").value.trim();
  const content = document.getElementById("postContent").innerHTML.trim();
  const actionText = document.getElementById("actionText").value.trim();
  const actionLink = document.getElementById("actionLink").value.trim();
  const editId = document.getElementById("postId").value;

  if (!title || !slug || !content) {
    alert("Please fill in Title, Slug, and Article Content.");
    return;
  }

  const postData = {
    title, slug, category, primaryKeyword, secondaryKeywords, searchIntent,
    imgUrl, imgAlt, metaDesc, content, gscNotes, actionText, actionLink,
    faqs: collectFaqs(),
    createdAt: new Date().toISOString().split("T")[0]
  };

  try {
    if (editId) {
      await updateDoc(doc(db, "posts", editId), postData);
      alert("✅ Article updated in Cloud!");
    } else {
      await addDoc(collection(db, "posts"), postData);
      alert("✅ New Article saved to Cloud!");
    }
    window.resetForm();
    await fetchAdminPosts();
    window.switchAdminTab("list-tab");
  } catch (error) {
    console.error("Save Error:", error);
    alert("Failed to save! Check console for errors.");
  }
}

window.deletePost = async function(id) {
  if (!confirm("Are you sure you want to delete this article permanently?")) return;
  try {
    await deleteDoc(doc(db, "posts", id));
    fetchAdminPosts(); // Refresh list
  } catch(err) {
    console.error(err);
    alert("Delete failed!");
  }
}

window.editPost = function(id) {
  const post = globalAdminPosts.find(p => p.id === id);
  if (!post) return;

  document.getElementById("postId").value = post.id;
  document.getElementById("postTitle").value = post.title;
  document.getElementById("postSlug").value = post.slug;
  document.getElementById("postCategory").value = post.category;
  document.getElementById("primaryKeyword").value = post.primaryKeyword || "";
  document.getElementById("secondaryKeywords").value = post.secondaryKeywords || "";
  document.getElementById("searchIntent").value = post.searchIntent || "Informational";
  document.getElementById("imgUrl").value = post.imgUrl || "";
  document.getElementById("imgAlt").value = post.imgAlt || "";
  document.getElementById("metaDesc").value = post.metaDesc || "";
  document.getElementById("postContent").innerHTML = post.content || "";
  document.getElementById("gscNotes").value = post.gscNotes || "";
  document.getElementById("actionText").value = post.actionText || "";
  document.getElementById("actionLink").value = post.actionLink || "";
  document.getElementById("formTitle").textContent = "Edit Article: " + post.title;

  const faqList = document.getElementById("faqList");
  faqList.innerHTML = "";
  if (post.faqs && post.faqs.length > 0) {
    post.faqs.forEach(f => window.addFaqRow(f.q, f.a));
  } else {
    window.addFaqRow();
  }

  window.switchAdminTab("editor-tab");
  window.updateSeoScore();
}

window.resetForm = function() {
  document.getElementById("postId").value = "";
  document.getElementById("postTitle").value = "";
  document.getElementById("postSlug").value = "";
  document.getElementById("primaryKeyword").value = "";
  document.getElementById("secondaryKeywords").value = "";
  document.getElementById("imgUrl").value = "";
  document.getElementById("imgAlt").value = "";
  document.getElementById("metaDesc").value = "";
  document.getElementById("gscNotes").value = "";
  document.getElementById("postContent").innerHTML = "";
  document.getElementById("actionText").value = "";
  document.getElementById("actionLink").value = "";
  document.getElementById("formTitle").textContent = "Create / Edit Travel Insurance Article";
  document.getElementById("faqList").innerHTML = "";
  window.addFaqRow();
  window.updateSeoScore();
}

/* ================= UTILITY FUNCTIONS ================= */
window.formatText = function(command, value = null) {
  if (command === 'hiliteColor' && !document.queryCommandSupported('hiliteColor')) { command = 'backColor'; }
  document.execCommand(command, false, value);
  document.getElementById('postContent').focus();
  window.updateSeoScore();
}

window.switchAdminTab = function(tabId) {
  // 1. Sabhi tabs aur buttons ko hide/deactivate karein
  document.querySelectorAll(".tab-content").forEach(el => el.classList.remove("active"));
  document.querySelectorAll(".tab-btn").forEach(el => el.classList.remove("active"));
  
  // 2. Sahi tab content ko show karein
  document.getElementById(tabId).classList.add("active");
  
  // 3. ✅ FIX: Sahi tab button ko highlight karein (Bina event.target use kiye)
  const buttons = document.querySelectorAll(".tab-btn");
  buttons.forEach(btn => {
    if (btn.getAttribute("onclick") && btn.getAttribute("onclick").includes(tabId)) {
      btn.classList.add("active");
    }
  });

  // 4. Data refresh karein
  if (tabId === "list-tab") fetchAdminPosts();
}

window.autoPopulateSEO = function() {
  const title = document.getElementById("postTitle").value;
  const slugInput = document.getElementById("postSlug");
  if (!slugInput.value || slugInput.dataset.touched !== "true") {
    slugInput.value = title.toLowerCase().replace(/[^\w ]+/g, '').replace(/ +/g, '-');
  }
  window.updateSeoScore();
}

window.addFaqRow = function(q = "", a = "") {
  const container = document.getElementById("faqList");
  const div = document.createElement("div");
  div.className = "faq-item-row";
  div.style.marginBottom = "10px";
  div.innerHTML = `
    <div style="display: flex; gap: 8px; margin-bottom: 5px;">
      <input type="text" class="faq-q-input flex-1" placeholder="FAQ Question" value="${q}">
      <button type="button" onclick="this.parentElement.parentElement.remove(); window.updateSeoScore();" style="background:#fee2e2; border:none; color:#ef4444; border-radius:4px; padding:0 8px; cursor:pointer;">&times;</button>
    </div>
    <textarea class="faq-a-input" rows="2" style="width:100%;" placeholder="FAQ Answer">${a}</textarea>
  `;
  container.appendChild(div);
  window.updateSeoScore();
}

function collectFaqs() {
  const rows = document.querySelectorAll(".faq-item-row");
  const faqs = [];
  rows.forEach(row => {
    const q = row.querySelector(".faq-q-input").value.trim();
    const a = row.querySelector(".faq-a-input").value.trim();
    if (q && a) faqs.push({ q, a });
  });
  return faqs;
}

window.updateSeoScore = function() {
  const title = document.getElementById("postTitle").value.trim();
  const slug = document.getElementById("postSlug").value.trim();
  const primaryKw = document.getElementById("primaryKeyword").value.trim().toLowerCase();
  const metaDesc = document.getElementById("metaDesc").value.trim();
  const content = document.getElementById("postContent").innerText || "";
  const imgAlt = document.getElementById("imgAlt").value.trim();

  let score = 0;

  // 1. Title Keyword Test
  const checkTitle = document.getElementById("checkTitle");
  if (primaryKw && title.toLowerCase().includes(primaryKw)) {
    checkTitle.textContent = "✅ Title contains Primary Keyword";
    checkTitle.style.color = "var(--success)";
    score += 20;
  } else {
    checkTitle.textContent = "❌ Title must contain Primary Keyword";
    checkTitle.style.color = "var(--danger)";
  }

  // 2. Meta description length
  const checkMeta = document.getElementById("checkMeta");
  if (metaDesc.length >= 120 && metaDesc.length <= 165) {
    checkMeta.textContent = `✅ Meta description ideal (${metaDesc.length} chars)`;
    checkMeta.style.color = "var(--success)";
    score += 20;
  } else {
    checkMeta.textContent = `❌ Meta description should be 120-165 chars (current: ${metaDesc.length})`;
    checkMeta.style.color = "var(--danger)";
  }

  // 3. Slug check
  const checkSlug = document.getElementById("checkSlug");
  if (slug.length > 3 && !slug.includes(" ")) {
    checkSlug.textContent = "✅ Clean URL Slug format";
    checkSlug.style.color = "var(--success)";
    score += 15;
  } else {
    checkSlug.textContent = "❌ Slug contains spaces or is empty";
    checkSlug.style.color = "var(--danger)";
  }

  // 4. Alt text check
  const checkAlt = document.getElementById("checkAlt");
  if (imgAlt.length > 5) {
    checkAlt.textContent = "✅ Image Alt text is defined";
    checkAlt.style.color = "var(--success)";
    score += 15;
  } else {
    checkAlt.textContent = "❌ Image Alt text is missing";
    checkAlt.style.color = "var(--danger)";
  }

  // 5. Content Word Count Check
  const checkContent = document.getElementById("checkContent");
  const wordCount = content ? content.split(/\s+/).length : 0;
  if (wordCount >= 150) {
    checkContent.textContent = `✅ Article length good (${wordCount} words)`;
    checkContent.style.color = "var(--success)";
    score += 20;
  } else {
    checkContent.textContent = `❌ Content too short (${wordCount} words / min 150)`;
    checkContent.style.color = "var(--danger)";
  }

  // 6. FAQ items check
  const checkFaq = document.getElementById("checkFaq");
  const faqRows = document.querySelectorAll(".faq-item-row");
  if (faqRows.length > 0) {
    checkFaq.textContent = `✅ ${faqRows.length} FAQ item(s) ready for Schema`;
    checkFaq.style.color = "var(--success)";
    score += 10;
  } else {
    checkFaq.textContent = "❌ At least 1 FAQ item recommended";
    checkFaq.style.color = "var(--danger)";
  }

  // Update Score Badge
  const scoreBadge = document.getElementById("seoScoreBadge");
  scoreBadge.textContent = `SEO Score: ${score}/100`;
  scoreBadge.style.backgroundColor = score >= 80 ? "#d1fae5" : score >= 50 ? "#fef3c7" : "#fee2e2";
  scoreBadge.style.color = score >= 80 ? "#065f46" : score >= 50 ? "#92400e" : "#991b1b";

  // Update SERP Preview
  if(document.getElementById("previewTitle")) document.getElementById("previewTitle").textContent = title || "Your SEO Title Preview";
  if(document.getElementById("previewUrl")) document.getElementById("previewUrl").textContent = `https://safevoyage.in/guides/${slug || 'your-slug'}`;
  if(document.getElementById("previewDesc")) document.getElementById("previewDesc").textContent = metaDesc || "Your meta description snippet will appear here in Google search results.";
}