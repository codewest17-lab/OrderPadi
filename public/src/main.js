import { auth, db } from "./firebase.js";
import {
  onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  sendPasswordResetEmail, signOut, updateProfile
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-auth.js";
import {
  doc, setDoc, getDoc, collection, addDoc, getDocs, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

const $ = id => document.getElementById(id);
let signup = false, businessId = null, orders = [];
const money = n => "₦" + Number(n || 0).toLocaleString("en-NG");
const esc = v => String(v || "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const date = t => t?.toDate ? t.toDate().toLocaleDateString("en-NG") : "—";
function error(id, e) { $(id).textContent = e?.message?.replace("Firebase: ", "") || "Something went wrong. Please try again."; }

$("toggleauth").onclick = () => {
  signup = !signup;
  $("authtitle").textContent = signup ? "Create your workspace" : "Welcome back";
  $("authsub").textContent = signup ? "Start organising your business orders." : "Sign in to manage your orders and customers.";
  $("namefield").classList.toggle("hidden", !signup);
  $("fullname").required = signup;
  $("authsubmit").textContent = signup ? "Create account" : "Sign in";
  $("toggleauth").textContent = signup ? "I already have an account" : "Create account";
  $("resetpass").classList.toggle("hidden", signup);
  $("autherror").textContent = "";
};

$("authform").onsubmit = async e => {
  e.preventDefault();
  $("authsubmit").disabled = true;
  $("autherror").textContent = "";
  try {
    const email = $("email").value.trim(), password = $("password").value;
    if (signup) {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const fullName = $("fullname").value.trim();
      await updateProfile(cred.user, { displayName: fullName });
      const business = await addDoc(collection(db, "businesses"), {
        ownerUid: cred.user.uid, businessName: fullName + "'s business", createdAt: serverTimestamp()
      });
      businessId = business.id;
      await setDoc(doc(db, "users", cred.user.uid), {
        businessId, fullName, email, createdAt: serverTimestamp()
      });
    } else {
      await signInWithEmailAndPassword(auth, email, password);
    }
  } catch (e) { error("autherror", e); }
  finally { $("authsubmit").disabled = false; }
};

$("resetpass").onclick = async () => {
  try {
    const email = $("email").value.trim();
    if (!email) throw new Error("Enter your email address first.");
    await sendPasswordResetEmail(auth, email);
    $("autherror").textContent = "Password reset email sent. Check your inbox.";
  } catch (e) { error("autherror", e); }
};

$("signout").onclick = () => signOut(auth);
$("neworder").onclick = () => { $("modalback").classList.remove("hidden"); $("ordererror").textContent = ""; };
$("closemodal").onclick = () => $("modalback").classList.add("hidden");

async function loadOrders() {
  const snap = await getDocs(query(collection(db, "businesses", businessId, "orders"), orderBy("createdAt", "desc")));
  orders = snap.docs.map(d => ({ id: d.id, ...d.data() }));
  render();
}
function render() {
  const pending = orders.filter(o => o.paymentStatus === "pending");
  const paid = orders.filter(o => o.paymentStatus === "paid");
  $("totalorders").textContent = orders.length;
  $("pendingcount").textContent = pending.length;
  $("revenue").textContent = money(paid.reduce((s, o) => s + Number(o.amount || 0), 0));
  $("customercount").textContent = new Set(orders.map(o => (o.customerName || "").toLowerCase())).size;
  $("ordersbody").innerHTML = orders.length ? orders.map(o =>
    `<tr><td>#${esc(o.id.slice(0, 6).toUpperCase())}</td><td>${esc(o.customerName)}</td><td>${date(o.createdAt)}</td><td>${money(o.amount)}</td><td><span class="pill ${o.paymentStatus === "paid" ? "paid" : "pending"}">${esc(o.paymentStatus)}</span></td></tr>`
  ).join("") : '<tr><td colspan="5" class="empty">No orders yet. Add your first order.</td></tr>';
}
$("orderform").onsubmit = async e => {
  e.preventDefault();
  $("ordererror").textContent = "";
  try {
    const amount = Number($("amount").value);
    if (!Number.isSafeInteger(amount) || amount < 1) throw new Error("Enter a valid amount in naira.");
    await addDoc(collection(db, "businesses", businessId, "orders"), {
      customerName: $("customer").value.trim(), phone: $("phone").value.trim(),
      description: $("description").value.trim(), amount, paymentStatus: "pending",
      createdAt: serverTimestamp()
    });
    $("orderform").reset();
    $("modalback").classList.add("hidden");
    await loadOrders();
  } catch (e) { error("ordererror", e); }
};

onAuthStateChanged(auth, async user => {
  if (!user) {
    $("authview").classList.remove("hidden");
    $("appview").classList.add("hidden");
    $("topstatus").textContent = "Your business, organised.";
    return;
  }
  try {
    const profile = await getDoc(doc(db, "users", user.uid));
    if (!profile.exists()) throw new Error("Your business profile was not found. Please contact support.");
    businessId = profile.data().businessId;
    $("welcome").textContent = "Welcome, " + (user.displayName || "there");
    $("authview").classList.add("hidden");
    $("appview").classList.remove("hidden");
    $("topstatus").textContent = "Workspace active";
    await loadOrders();
  } catch (e) {
    $("authview").classList.remove("hidden");
    $("appview").classList.add("hidden");
    error("autherror", e);
  }
});