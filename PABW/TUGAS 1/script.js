// State kuantitas tiket pengunjung
const state = {
    domestik: 2,
    wna: 0,
    kano: 0
};

// Daftar harga resmi dalam Rupiah (IDR)
const PRICES = {
    domestik: 8000,
    wna: 15000,
    kano: 25000
};

/**
 * Memformat angka menjadi string mata uang Rupiah
 * @param {number} angka - Nominal harga
 * @returns {string} Format Rupiah (contoh: Rp 21.000)
 */
function formatRupiah(angka) {
    return 'Rp ' + angka.toLocaleString('id-ID');
}

/**
 * Mengubah jumlah tiket berdasarkan kategori dan memperbarui tampilan
 * @param {string} type - Kunci kategori ('domestik' | 'wna' | 'kano')
 * @param {number} delta - Penambahan atau pengurangan (+1 atau -1)
 */
function updateQty(type, delta) {
    const newValue = state[type] + delta;
    if (newValue >= 0 && newValue <= 50) {
        state[type] = newValue;
        const qtyEl = document.getElementById(`qty-${type}`);
        if (qtyEl) {
            qtyEl.textContent = newValue;
        }
        calculateTotal();
    }
}

/**
 * Menghitung total biaya tiket masuk, voucher kano, dan parkir
 * @returns {number} Grand total biaya dalam Rupiah
 */
function calculateTotal() {
    const vehicleEl = document.getElementById('vehicle-type');
    const vehiclePrice = vehicleEl ? (parseInt(vehicleEl.value, 10) || 0) : 0;

    const totalDomestik = state.domestik * PRICES.domestik;
    const totalWna = state.wna * PRICES.wna;
    const totalKano = state.kano * PRICES.kano;
    const grandTotal = totalDomestik + totalWna + totalKano + vehiclePrice;

    const summaryTotalEl = document.getElementById('summary-total');
    if (summaryTotalEl) {
        summaryTotalEl.textContent = formatRupiah(grandTotal);
    }

    updateSummary();
    return grandTotal;
}

/**
 * Memperbarui rincian item dan tanggal pada kartu Ringkasan Pesanan
 */
function updateSummary() {
    const dateInput = document.getElementById('visit-date');
    const summaryDateEl = document.getElementById('summary-date');

    if (dateInput && dateInput.value && summaryDateEl) {
        const dateObj = new Date(dateInput.value + 'T00:00:00');
        const options = { weekday: 'short', day: 'numeric', month: 'long', year: 'numeric' };
        summaryDateEl.textContent = dateObj.toLocaleDateString('id-ID', options);
    }

    const summaryContainer = document.getElementById('summary-items');
    if (!summaryContainer) return;

    summaryContainer.innerHTML = '';

    if (state.domestik > 0) {
        summaryContainer.innerHTML += `
            <div class="flex justify-between text-slate-700">
                <span>Tiket Domestik (${state.domestik}x)</span>
                <span class="font-semibold">${formatRupiah(state.domestik * PRICES.domestik)}</span>
            </div>`;
    }

    if (state.wna > 0) {
        summaryContainer.innerHTML += `
            <div class="flex justify-between text-slate-700">
                <span>Tiket Mancanegara (${state.wna}x)</span>
                <span class="font-semibold">${formatRupiah(state.wna * PRICES.wna)}</span>
            </div>`;
    }

    if (state.kano > 0) {
        summaryContainer.innerHTML += `
            <div class="flex justify-between text-teal-700">
                <span>Voucher Kano (${state.kano}x)</span>
                <span class="font-semibold">${formatRupiah(state.kano * PRICES.kano)}</span>
            </div>`;
    }

    const vehicleSelect = document.getElementById('vehicle-type');
    const vehiclePrice = vehicleSelect ? (parseInt(vehicleSelect.value, 10) || 0) : 0;

    if (vehiclePrice > 0 && vehicleSelect) {
        const vehicleLabel = vehicleSelect.options[vehicleSelect.selectedIndex].text.split('(')[0].trim();
        summaryContainer.innerHTML += `
            <div class="flex justify-between text-slate-600">
                <span>Parkir: ${vehicleLabel}</span>
                <span class="font-semibold">${formatRupiah(vehiclePrice)}</span>
            </div>`;
    }

    if (state.domestik === 0 && state.wna === 0 && state.kano === 0 && vehiclePrice === 0) {
        summaryContainer.innerHTML = `<div class="text-xs text-slate-400 italic">Belum ada tiket yang dipilih.</div>`;
    }
}

/**
 * Menutup modal E-Tiket
 */
function closeTicketModal() {
    const modal = document.getElementById('ticket-modal');
    if (modal) {
        modal.classList.add('hidden');
        modal.classList.remove('flex');
    }
}

/**
 * Menyalin kode booking E-Tiket ke clipboard
 */
function copyBookingCode() {
    const codeEl = document.getElementById('modal-booking-code');
    if (!codeEl) return;

    const codeText = codeEl.textContent;
    const tempInput = document.createElement('input');
    tempInput.value = codeText;
    document.body.appendChild(tempInput);
    tempInput.select();
    document.execCommand('copy');
    document.body.removeChild(tempInput);

    const copyLabel = document.getElementById('copy-label');
    if (copyLabel) {
        copyLabel.textContent = 'Tersalin!';
        setTimeout(() => {
            copyLabel.textContent = 'Salin';
        }, 2000);
    }
}

/**
 * Inisialisasi aplikasi saat seluruh DOM selesai dimuat
 */
document.addEventListener('DOMContentLoaded', () => {
    // Render ikon Lucide jika library tersedia
    if (typeof lucide !== 'undefined') {
        lucide.createIcons();
    }

    // Set tanggal kunjungan minimum & default ke hari ini
    const dateInput = document.getElementById('visit-date');
    if (dateInput) {
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const minDate = `${yyyy}-${mm}-${dd}`;

        dateInput.min = minDate;
        dateInput.value = minDate;
        dateInput.addEventListener('change', updateSummary);
    }

    // Event listener perubahan kendaraan
    const vehicleSelect = document.getElementById('vehicle-type');
    if (vehicleSelect) {
        vehicleSelect.addEventListener('change', calculateTotal);
    }

    // Toggle menu navigasi pada layar mobile
    const mobileMenuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (mobileMenuBtn && mobileMenu) {
        mobileMenuBtn.addEventListener('click', () => {
            mobileMenu.classList.toggle('hidden');
        });
        document.querySelectorAll('.mobile-link').forEach(link => {
            link.addEventListener('click', () => mobileMenu.classList.add('hidden'));
        });
    }

    // Handler submit form pemesanan E-Tiket
    const bookingForm = document.getElementById('booking-form');
    if (bookingForm) {
        bookingForm.addEventListener('submit', function (e) {
            e.preventDefault();

            const errorBox = document.getElementById('form-error');
            const errorText = document.getElementById('form-error-text');

            // Validasi minimal 1 tiket masuk
            if (state.domestik === 0 && state.wna === 0) {
                if (errorText) {
                    errorText.textContent = 'Silakan pilih minimal 1 tiket masuk (Domestik atau Mancanegara).';
                }
                if (errorBox) {
                    errorBox.classList.remove('hidden');
                }
                return;
            }

            if (errorBox) {
                errorBox.classList.add('hidden');
            }

            // Kumpulkan data pemesan
            const guestName = document.getElementById('guest-name').value.trim();
            const visitDateText = document.getElementById('summary-date').textContent;
            const totalPaid = document.getElementById('summary-total').textContent;
            const paymentInput = document.querySelector('input[name="payment"]:checked');
            const paymentMethod = paymentInput ? paymentInput.value : 'QRIS';

            // Buat kode booking acak unik
            const randomCode = 'PDW-' + Math.floor(100000 + Math.random() * 900000);

            // Susun ringkasan rincian tiket
            const detailsArr = [];
            if (state.domestik > 0) detailsArr.push(`${state.domestik} Domestik`);
            if (state.wna > 0) detailsArr.push(`${state.wna} WNA`);
            if (state.kano > 0) detailsArr.push(`${state.kano} Kano`);

            // Isi informasi ke dalam modal E-Tiket
            document.getElementById('modal-booking-code').textContent = randomCode;
            document.getElementById('modal-guest-name').textContent = guestName;
            document.getElementById('modal-visit-date').textContent = visitDateText;
            document.getElementById('modal-details').textContent = detailsArr.join(', ');
            document.getElementById('modal-payment').textContent = paymentMethod;
            document.getElementById('modal-total').textContent = totalPaid;

            // Tampilkan modal E-Tiket
            const modal = document.getElementById('ticket-modal');
            if (modal) {
                modal.classList.remove('hidden');
                modal.classList.add('flex');
            }
        });
    }

    // Tutup modal jika area gelap di luar kartu diklik
    const ticketModal = document.getElementById('ticket-modal');
    if (ticketModal) {
        ticketModal.addEventListener('click', (e) => {
            if (e.target === ticketModal) {
                closeTicketModal();
            }
        });
    }

    // Hitung dan tampilkan ringkasan awal saat halaman dibuka
    calculateTotal();
});