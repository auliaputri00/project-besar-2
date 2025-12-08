document.addEventListener('DOMContentLoaded', () => {
    // Format Rupiah
    const fmt = new Intl.NumberFormat('id-ID', {
        style: 'currency',
        currency: 'IDR',
        minimumFractionDigits: 0
    });

    // === ELEMEN DOM ===
    const cartCountEl = document.getElementById('cart-count');
    const modalCartItemsEl = document.getElementById('modal-cart-items');
    const modalCartTotalEl = document.getElementById('modal-cart-total');
    const checkoutModal = document.getElementById('checkout-modal');
    const notificationModal = document.getElementById('notification-modal');
    const closeBtns = document.querySelectorAll('.close-btn');
    const closeBtnNotif = document.querySelector('.close-btn-notif');
    const openCartBtn = document.getElementById('open-cart-btn');
    const checkoutForm = document.getElementById('checkout-form');
    const addCartButtons = document.querySelectorAll('.add-cart');
    const themeToggle = document.querySelector('.theme-toggle');

    let cart = [];

    // Data Stok Simulasi (Diambil dari atribut data-stock di HTML)
    let stockData = {};
    document.querySelectorAll('.card').forEach(card => {
        const name = card.dataset.name;
        const initialStock = parseInt(card.dataset.stock);
        stockData[name] = initialStock;
        // Inisialisasi status tombol
        if (initialStock <= 0) {
            card.querySelector('.add-cart').disabled = true;
        }
    });

    // === FUNGSI UTAMA KERANJANG & STOK ===

    function updateStockDisplay(productName) {
        const stockEl = document.getElementById(`stock-${productName.trim()}`);
        if (stockEl) {
            stockEl.textContent = stockData[productName];
            const button = stockEl.closest('.card').querySelector('.add-cart');
            
            if (stockData[productName] <= 0) {
                stockEl.style.color = 'red';
                button.disabled = true;
            } else {
                stockEl.style.color = '#c9184a';
                button.disabled = false;
            }
        }
    }

    function updateCart() {
        let total = 0;
        
        modalCartItemsEl.innerHTML = '';
        
        if (cart.length === 0) {
            modalCartItemsEl.innerHTML = '<li>Keranjang kamu kosong.</li>';
        } else {
            // Isi daftar item dan hitung total
            cart.forEach(item => {
                const li = document.createElement('li');
                li.innerHTML = `
                    ${item.name} (${item.quantity}x) 
                    <span>
                        ${fmt.format(item.price * item.quantity)}
                        <button class="remove-item-btn" data-name="${item.name}">❌</button>
                    </span>
                `;
                modalCartItemsEl.appendChild(li);
                total += item.price * item.quantity;
            });

            // Tambahkan event listener untuk tombol hapus item
            document.querySelectorAll('.remove-item-btn').forEach(btn => {
                btn.addEventListener('click', (e) => {
                    const nameToRemove = e.target.dataset.name;
                    removeItem(nameToRemove);
                });
            });
        }
        
        // Update tampilan total dan hitungan di tombol header
        modalCartTotalEl.textContent = fmt.format(total);
        cartCountEl.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    }

    function addToCart(productName, productPrice) {
        if (stockData[productName] <= 0) {
            alert(`Maaf, stok "${productName}" habis.`);
            return;
        }
        
        const existingItem = cart.find(item => item.name === productName);

        if (existingItem) {
             // Cek jika kuantitas melebihi stok yang tersedia
            if (existingItem.quantity + 1 > stockData[productName]) {
                alert(`Stok "${productName}" hanya tersisa ${stockData[productName]}!`);
                return;
            }
            existingItem.quantity += 1;
        } else {
            cart.push({
                name: productName,
                price: productPrice,
                quantity: 1
            });
        }
        
        alert(`"${productName}" berhasil ditambahkan ke keranjang!`);
        updateCart();
    }
    
    function removeItem(productName) {
        const itemIndex = cart.findIndex(item => item.name === productName);
        
        if (itemIndex > -1) {
            const quantityToRemove = cart[itemIndex].quantity;
            
            // Kembalikan stok yang dikurangi (simulasi)
            stockData[productName] += quantityToRemove;
            updateStockDisplay(productName);
            
            // Hapus item dari keranjang
            cart.splice(itemIndex, 1);
            updateCart();
        }
    }
    
    // === EVENT LISTENERS PRODUK DAN KERANJANG ===

    // 1. Tombol 'Tambah ke Keranjang'
    addCartButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            const card = e.target.closest('.card');
            const name = card.dataset.name;
            const price = parseInt(card.dataset.price); 
            
            addToCart(name, price);
        });
    });

    // 2. Buka Modal Keranjang
    openCartBtn.addEventListener('click', () => {
        checkoutModal.style.display = 'block';
        updateCart();
    });

    // 3. Tombol Tutup Modal (x)
    closeBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            checkoutModal.style.display = 'none';
        });
    });

    closeBtnNotif.addEventListener('click', () => {
        notificationModal.style.display = 'none';
    });

    // Tutup modal ketika klik di luar area modal
    window.addEventListener('click', (event) => {
        if (event.target === checkoutModal) {
            checkoutModal.style.display = 'none';
        }
        if (event.target === notificationModal) {
            notificationModal.style.display = 'none';
        }
    });

    // 4. Form Konfirmasi Checkout (Memicu Notifikasi)
    checkoutForm.addEventListener('submit', (e) => {
        e.preventDefault(); 
        
        if (cart.length === 0) {
            alert("Keranjang belanja masih kosong!");
            return;
        }

        // --- LOGIKA PENGURANGAN STOK PERMANEN (SISI KLIEN SIMULASI) ---
        cart.forEach(item => {
            if (stockData[item.name] >= item.quantity) {
                stockData[item.name] -= item.quantity;
                updateStockDisplay(item.name);
            }
        });
        
        // --- LOGIKA BACKEND SEHARUSNYA DI SINI (SIMULASI) ---
        // Jika berhasil di backend:
        
        // TUTUP MODAL CHECKOUT
        checkoutModal.style.display = 'none';
        
        // TAMPILKAN MODAL NOTIFIKASI
        notificationModal.style.display = 'block';
        
        // KOSONGKAN KERANJANG SETELAH CHECKOUT
        cart = [];
        updateCart();
        checkoutForm.reset();
    });
    
    // === EVENT LISTENER LAIN ===

    // Form Kontak
    document.getElementById('contact-form').addEventListener('submit', e => {
        e.preventDefault();
        alert('Terima kasih! Pesan kamu telah dikirim.');
        e.target.reset();
    });

    // Toggle Dark Mode
    themeToggle.addEventListener('click', () => {
        document.body.classList.toggle('dark');
        // Simpan preferensi mode di localStorage
        if (document.body.classList.contains('dark')) {
            localStorage.setItem('theme', 'dark');
        } else {
            localStorage.setItem('theme', 'light');
        }
    });
    
    // Load Dark Mode saat halaman dimuat
    if (localStorage.getItem('theme') === 'dark') {
        document.body.classList.add('dark');
    }

    // Panggil sekali saat halaman dimuat untuk menampilkan stok awal
    Object.keys(stockData).forEach(updateStockDisplay);
    updateCart();
});
