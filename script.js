// Data Menu Kedai Kopi (Array of Objects)
const daftarMenu = [
    { id: 1, nama: "Espresso", kategori: "kopi", harga: 13000, emoji: "☕" },
    { id: 2, nama: "Caffe Latte", kategori: "kopi", harga: 18000, emoji: "🥛" },
    { id: 3, nama: "Caramel Macchiato", kategori: "kopi", harga: 23000, emoji: "🍮" },
    { id: 4, nama: "Matcha Latte", kategori: "non-kopi", harga: 20000, emoji: "🍵" },
    { id: 5, nama: "Chocolate Ice", kategori: "non-kopi", harga: 28000, emoji: "🍫" },
    { id: 6, nama: "Croissant Butter", kategori: "makanan", harga: 20000, emoji: "🥐" },
    { id: 7, nama: "Sandwich Tuna", kategori: "makanan", harga: 240000, emoji: "🥪" },
    { id: 8, nama: "French Fries", kategori: "makanan", harga: 15000, emoji: "🍟" }
  ];
  
  let diskonPersen = 0;
  
  // Helper Format Rupiah
  function formatRupiah(angka) {
    return "Rp " + angka.toLocaleString("id-ID");
  }
  
  // Ambil & Simpan Keranjang di LocalStorage
  function getCart() {
    return JSON.parse(localStorage.getItem("kopiMalamCart")) || [];
  }
  function saveCart(cart) {
    localStorage.setItem("kopiMalamCart", JSON.stringify(cart));
    updateCartBadge();
  }
  
  function updateCartBadge() {
    const cart = getCart();
    const totalItem = cart.reduce((sum, item) => sum + item.qty, 0);
    const badge = document.getElementById("cart-badge");
    if (badge) badge.textContent = totalItem;
  }
  
  // --- HALAMAN 1: MENU (index.html) ---
  function renderMenu(kategori = "semua", keyword = "") {
    const menuList = document.getElementById("menu-list");
    if (!menuList) return;
  
    menuList.innerHTML = "";
    const filtered = daftarMenu.filter(item => {
      const matchKat = kategori === "semua" || item.kategori === kategori;
      const matchKey = item.nama.toLowerCase().includes(keyword.toLowerCase());
      return matchKat && matchKey;
    });
  
    if (filtered.length === 0) {
      menuList.innerHTML = "<p>Menu tidak ditemukan.</p>";
      return;
    }
  
    filtered.forEach(item => {
      const card = document.createElement("article");
      card.className = "menu-card";
      card.innerHTML = `
        <div>
          <div class="menu-emoji">${item.emoji}</div>
          <span class="menu-cat">${item.kategori}</span>
          <h3 class="menu-title">${item.nama}</h3>
          <p class="menu-price">${formatRupiah(item.harga)}</p>
        </div>
        <button class="btn-primary add-btn" data-id="${item.id}">+ Tambah</button>
      `;
      menuList.appendChild(card);
    });
  
    // EventListener tombol tambah
    document.querySelectorAll(".add-btn").forEach(btn => {
      btn.addEventListener("click", () => tambahKeKeranjang(parseInt(btn.dataset.id)));
    });
  }
  
  function tambahKeKeranjang(id) {
    const cart = getCart();
    const produk = daftarMenu.find(m => m.id === id);
    const existing = cart.find(c => c.id === id);
  
    if (existing) {
      existing.qty += 1;
    } else {
      cart.push({ ...produk, qty: 1 });
    }
    saveCart(cart);
  
    // Fitur jQuery: Animasi Toast Notifikasi
    $("#toast").stop(true, true).fadeIn(200).delay(1200).fadeOut(400);
  }
  
  // --- HALAMAN 2: PESANAN (pesanan.html) ---
  function renderCart() {
    const cartContainer = document.getElementById("cart-items");
    if (!cartContainer) return;
  
    const cart = getCart();
    cartContainer.innerHTML = "";
  
    if (cart.length === 0) {
      cartContainer.innerHTML = "<p>Keranjang masih kosong. Silakan pilih menu terlebih dahulu.</p>";
    } else {
      cart.forEach(item => {
        const div = document.createElement("div");
        div.className = "cart-item";
        div.innerHTML = `
          <div>
            <strong>${item.nama}</strong><br>
            <small>${formatRupiah(item.harga)}</small>
          </div>
          <div class="qty-ctrl">
            <button onclick="ubahQty(${item.id}, -1)">-</button>
            <span>${item.qty}</span>
            <button onclick="ubahQty(${item.id}, 1)">+</button>
          </div>
        `;
        cartContainer.appendChild(div);
      });
    }
    hitungTotal();
  }
  
  window.ubahQty = function(id, delta) {
    let cart = getCart();
    const item = cart.find(c => c.id === id);
    if (!item) return;
  
    item.qty += delta;
    if (item.qty <= 0) {
      cart = cart.filter(c => c.id !== id);
    }
    saveCart(cart);
    renderCart();
  };
  
  function hitungTotal() {
    const cart = getCart();
    const subtotal = cart.reduce((sum, item) => sum + (item.harga * item.qty), 0);
    const diskon = subtotal * diskonPersen;
    const pajak = (subtotal - diskon) * 0.1;
    const total = subtotal - diskon + pajak;
  
    document.getElementById("subtotal-text").textContent = formatRupiah(subtotal);
    document.getElementById("discount-text").textContent = "-" + formatRupiah(diskon);
    document.getElementById("tax-text").textContent = formatRupiah(pajak);
    document.getElementById("total-text").textContent = formatRupiah(total);
  
    return { subtotal, diskon, pajak, total };
  }
  
  // --- HALAMAN 3: RIWAYAT (riwayat.html) ---
  function renderHistory() {
    const historyList = document.getElementById("history-list");
    if (!historyList) return;
  
    const riwayat = JSON.parse(localStorage.getItem("kopiMalamHistory")) || [];
    historyList.innerHTML = "";
  
    if (riwayat.length === 0) {
      historyList.innerHTML = "<p>Belum ada transaksi yang tercatat.</p>";
      return;
    }
  
    riwayat.slice().reverse().forEach(trx => {
      const itemsText = trx.items.map(i => `${i.nama} (${i.qty}x)`).join(", ");
      const card = document.createElement("article");
      card.className = "history-card";
      card.innerHTML = `
        <div class="history-top">
          <span>#${trx.id} - ${trx.nama} (${trx.tipe}${trx.meja ? " Meja " + trx.meja : ""})</span>
          <span>${trx.tanggal}</span>
        </div>
        <p><strong>Pesanan:</strong> ${itemsText}</p>
        <p><strong>Pembayaran:</strong> ${trx.pembayaran} | <strong>Total:</strong> ${formatRupiah(trx.total)}</p>
      `;
      historyList.appendChild(card);
    });
  }
  
  // --- INISIALISASI EVENT ---
  document.addEventListener("DOMContentLoaded", () => {
    updateCartBadge();
    renderMenu();
    renderCart();
    renderHistory();
  
    // Filter & Search di index.html
    document.querySelectorAll(".filter-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        document.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const keyword = document.getElementById("search-input").value;
        renderMenu(btn.dataset.kategori, keyword);
      });
    });
  
    const searchInput = document.getElementById("search-input");
    if (searchInput) {
      searchInput.addEventListener("input", () => {
        const activeKat = document.querySelector(".filter-btn.active").dataset.kategori;
        renderMenu(activeKat, searchInput.value);
      });
    }
  
    // Promo & Form di pesanan.html
    const promoBtn = document.getElementById("apply-promo-btn");
    if (promoBtn) {
      promoBtn.addEventListener("click", () => {
        const kode = document.getElementById("promo-code").value.trim().toUpperCase();
        const msg = document.getElementById("promo-msg");
        if (kode === "NGOPI10") {
          diskonPersen = 0.1;
          msg.textContent = "Promo NGOPI10 berhasil diterapkan (Diskon 10%)!";
          msg.style.color = "green";
        } else {
          diskonPersen = 0;
          msg.textContent = "Kode promo tidak valid.";
          msg.style.color = "red";
        }
        hitungTotal();
      });
    }
  
    const tipeSelect = document.getElementById("tipe-pesanan");
    if (tipeSelect) {
      tipeSelect.addEventListener("change", () => {
        document.getElementById("meja-group").style.display =
          tipeSelect.value === "Dine-In" ? "block" : "none";
      });
    }
  
    const orderForm = document.getElementById("order-form");
    if (orderForm) {
      orderForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const cart = getCart();
        if (cart.length === 0) {
          alert("Keranjang masih kosong!");
          return;
        }
  
        const nama = document.getElementById("nama").value.trim();
        const tipe = document.getElementById("tipe-pesanan").value;
        const meja = document.getElementById("no-meja").value.trim();
        const pembayaran = document.getElementById("pembayaran").value;
  
        let valid = true;
        document.getElementById("err-nama").textContent = "";
        document.getElementById("err-meja").textContent = "";
  
        if (!nama) {
          document.getElementById("err-nama").textContent = "Nama wajib diisi.";
          valid = false;
        }
        if (tipe === "Dine-In" && (!meja || meja < 1)) {
          document.getElementById("err-meja").textContent = "Nomor meja wajib diisi.";
          valid = false;
        }
        if (!valid) return;
  
        const { total } = hitungTotal();
        const riwayat = JSON.parse(localStorage.getItem("kopiMalamHistory")) || [];
        riwayat.push({
          id: Date.now().toString().slice(-5),
          nama,
          tipe,
          meja: tipe === "Dine-In" ? meja : null,
          pembayaran,
          items: cart,
          total,
          tanggal: new Date().toLocaleString("id-ID")
        });
  
        localStorage.setItem("kopiMalamHistory", JSON.stringify(riwayat));
        localStorage.removeItem("kopiMalamCart");
        alert("Pesanan berhasil dicatat!");
        window.location.href = "riwayat.html";
      });
    }
  
    // Hapus Riwayat di riwayat.html
    const clearBtn = document.getElementById("clear-history-btn");
    if (clearBtn) {
      clearBtn.addEventListener("click", () => {
        if (confirm("Hapus semua riwayat transaksi?")) {
          localStorage.removeItem("kopiMalamHistory");
          renderHistory();
        }
      });
    }
  });