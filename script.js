
const STORAGE_KEY = "moneytrack_transactions";

let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let chart = null;

const transactionModal = document.getElementById("transactionModal");
const transactionForm = document.getElementById("transactionForm");

const transactionName = document.getElementById("transactionName");
const transactionType = document.getElementById("transactionType");
const transactionCategory = document.getElementById("transactionCategory");
const transactionAmount = document.getElementById("transactionAmount");
const transactionDate = document.getElementById("transactionDate");
const transactionNote = document.getElementById("transactionNote");

const transactionList = document.getElementById("transactionList");
const searchInput = document.getElementById("searchInput");
const filterType = document.getElementById("filterType");


// TANGGAL HARI INI

function tanggalHariIni() {
    const sekarang = new Date();

    const tahun = sekarang.getFullYear();
    const bulan = String(sekarang.getMonth() + 1).padStart(2, "0");
    const hari = String(sekarang.getDate()).padStart(2, "0");

    return `${tahun}-${bulan}-${hari}`;
}

function tampilkanTanggal() {
    document.getElementById("currentDate").textContent =
        new Date().toLocaleDateString("id-ID", {
            weekday: "long",
            day: "numeric",
            month: "long",
            year: "numeric"
        });
}

tampilkanTanggal();


// FORMAT RUPIAH

function formatRupiah(angka) {
    return new Intl.NumberFormat("id-ID", {
        style: "currency",
        currency: "IDR",
        maximumFractionDigits: 0
    }).format(angka);
}


// FORMAT TANGGAL

function formatTanggal(tanggal) {
    if (!tanggal) return "-";

    const bagian = tanggal.split("-");

    return new Date(
        Number(bagian[0]),
        Number(bagian[1]) - 1,
        Number(bagian[2])
    ).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });
}


// AMANKAN TEKS

function escapeHTML(teks) {
    return String(teks).replace(/[&<>"']/g, function (karakter) {
        const pengganti = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return pengganti[karakter];
    });
}


// SIMPAN DATA

function simpanData() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}


// BUKA FORMULIR

function bukaModal() {
    transactionModal.classList.remove("hidden");
    document.body.style.overflow = "hidden";
    transactionName.focus();
}


// TUTUP FORMULIR

function tutupModal() {
    transactionModal.classList.add("hidden");
    document.body.style.overflow = "";
    transactionForm.reset();

    document.getElementById("modalTitle").textContent = "Tambah Transaksi";
}


// TOMBOL TAMBAH

document.getElementById("openForm").addEventListener("click", function () {
    transactionForm.reset();
    transactionDate.value = tanggalHariIni();
    bukaModal();
});

document.getElementById("closeModal").addEventListener("click", tutupModal);
document.getElementById("cancelModal").addEventListener("click", tutupModal);

transactionModal.addEventListener("click", function (event) {
    if (event.target === transactionModal) {
        tutupModal();
    }
});

document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && !transactionModal.classList.contains("hidden")) {
        tutupModal();
    }
});


// TAMBAH TRANSAKSI

transactionForm.addEventListener("submit", function (event) {
    event.preventDefault();

    const nama = transactionName.value.trim();
    const jenis = transactionType.value;
    const kategori = transactionCategory.value;
    const jumlah = Number(transactionAmount.value);
    const tanggal = transactionDate.value;
    const keterangan = transactionNote.value.trim();

    if (!nama || !tanggal || !Number.isSafeInteger(jumlah) || jumlah <= 0) {
        alert("Mohon isi data transaksi dengan benar.");
        return;
    }

    if (tanggal > tanggalHariIni()) {
        alert("Tanggal transaksi tidak boleh melebihi hari ini.");
        return;
    }

    const transaksiBaru = {
        id: Date.now(),
        nama,
        jenis,
        kategori,
        jumlah,
        tanggal,
        keterangan
    };

    transactions.push(transaksiBaru);

    simpanData();
    tampilkanSemua();
    tutupModal();

    alert("Transaksi berhasil disimpan!");
});


// HAPUS TRANSAKSI

function hapusTransaksi(id) {
    const yakin = confirm("Apakah kamu yakin ingin menghapus transaksi ini?");

    if (!yakin) return;

    transactions = transactions.filter(
        transaksi => transaksi.id !== id
    );

    simpanData();
    tampilkanSemua();

    alert("Transaksi berhasil dihapus.");
}


// MENAMPILKAN TRANSAKSI

function tampilkanTransaksi() {
    const kataKunci = searchInput.value.toLowerCase().trim();
    const jenisFilter = filterType.value;

    let dataTampil = transactions.filter(transaksi => {
        const cocokNama =
            transaksi.nama.toLowerCase().includes(kataKunci);

        const cocokKategori =
            transaksi.kategori.toLowerCase().includes(kataKunci);

        const cocokJenis =
            jenisFilter === "Semua" || transaksi.jenis === jenisFilter;

        return (cocokNama || cocokKategori) && cocokJenis;
    });

    dataTampil.sort((a, b) => b.tanggal.localeCompare(a.tanggal));

    document.getElementById("transactionCount").textContent =
        `${dataTampil.length} Transaksi`;

    if (dataTampil.length === 0) {
        transactionList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">⇄</div>
                <h3>${transactions.length === 0 ? "Belum Ada Transaksi" : "Transaksi Tidak Ditemukan"}</h3>
                <p>${transactions.length === 0
                    ? "Tambahkan transaksi pertamamu untuk memulai."
                    : "Coba ubah kata pencarian atau jenis transaksi."}</p>
            </div>
        `;
        return;
    }

    transactionList.innerHTML = dataTampil.map(transaksi => {
        const pemasukan = transaksi.jenis === "Pemasukan";

        return `
            <div class="transaction-item">

                <div class="transaction-left">

                    <div class="transaction-icon ${pemasukan ? "pemasukan" : "pengeluaran"}">
                        ${pemasukan ? "↗" : "↘"}
                    </div>

                    <div class="transaction-details">
                        <h3>${escapeHTML(transaksi.nama)}</h3>
                        <p>
                            ${escapeHTML(transaksi.kategori)}
                            · ${formatTanggal(transaksi.tanggal)}
                        </p>
                    </div>

                </div>

                <div class="transaction-amount">
                    <strong class="${pemasukan ? "income-text" : "expense-text"}">
                        ${pemasukan ? "+" : "-"}${formatRupiah(transaksi.jumlah)}
                    </strong>

                    <button onclick="hapusTransaksi(${transaksi.id})">
                        Hapus
                    </button>
                </div>

            </div>
        `;
    }).join("");
}


// RINGKASAN KEUANGAN

function tampilkanRingkasan() {
    const pemasukan = transactions
        .filter(item => item.jenis === "Pemasukan")
        .reduce((total, item) => total + item.jumlah, 0);

    const pengeluaran = transactions
        .filter(item => item.jenis === "Pengeluaran")
        .reduce((total, item) => total + item.jumlah, 0);

    const saldo = pemasukan - pengeluaran;

    document.getElementById("totalBalance").textContent =
        formatRupiah(saldo);

    document.getElementById("totalIncome").textContent =
        formatRupiah(pemasukan);

    document.getElementById("totalExpense").textContent =
        formatRupiah(pengeluaran);

    document.getElementById("totalTransactions").textContent =
        transactions.length;
}


// GRAFIK KEUANGAN

function tampilkanGrafik() {
    const canvas = document.getElementById("financeChart");

    if (typeof Chart === "undefined") {
        canvas.parentElement.innerHTML =
            '<p class="empty-small">Grafik belum dapat dimuat. Periksa koneksi internet.</p>';
        return;
    }

    const pemasukan = transactions
        .filter(item => item.jenis === "Pemasukan")
        .reduce((total, item) => total + item.jumlah, 0);

    const pengeluaran = transactions
        .filter(item => item.jenis === "Pengeluaran")
        .reduce((total, item) => total + item.jumlah, 0);

    if (chart) {
        chart.destroy();
    }

    chart = new Chart(canvas, {
        type: "doughnut",

        data: {
            labels: ["Pemasukan", "Pengeluaran"],

            datasets: [{
                data: [pemasukan, pengeluaran],

                backgroundColor: [
                    "#5b9476",
                    "#df8c8c"
                ],

                borderWidth: 0,
                hoverOffset: 7
            }]
        },

        options: {
            responsive: true,
            maintainAspectRatio: false,

            cutout: "72%",

            plugins: {
                legend: {
                    display: false
                },

                tooltip: {
                    callbacks: {
                        label: function (context) {
                            return context.label + ": " +
                                formatRupiah(context.raw);
                        }
                    }
                }
            }
        }
    });
}


// KATEGORI PENGELUARAN

function tampilkanKategori() {
    const pengeluaran = transactions.filter(
        item => item.jenis === "Pengeluaran"
    );

    const daftarKategori = {};

    pengeluaran.forEach(item => {
        daftarKategori[item.kategori] =
            (daftarKategori[item.kategori] || 0) + item.jumlah;
    });

    const kategoriList = document.getElementById("categoryList");

    const dataKategori = Object.entries(daftarKategori)
        .sort((a, b) => b[1] - a[1]);

    if (dataKategori.length === 0) {
        kategoriList.innerHTML =
            '<p class="empty-small">Belum ada data pengeluaran.</p>';
        return;
    }

    const totalPengeluaran = pengeluaran.reduce(
        (total, item) => total + item.jumlah, 0
    );

    kategoriList.innerHTML = dataKategori.map(([nama, jumlah]) => {
        const persentase = totalPengeluaran > 0
            ? (jumlah / totalPengeluaran) * 100
            : 0;

        return `
            <div class="category-row">

                <div class="category-info">
                    <span>${escapeHTML(nama)}</span>
                    <strong>${formatRupiah(jumlah)}</strong>
                </div>

                <div class="category-bar">
                    <span style="width: ${persentase}%"></span>
                </div>

            </div>
        `;
    }).join("");
}


// PENCARIAN

searchInput.addEventListener("input", tampilkanTransaksi);


// FILTER JENIS TRANSAKSI

filterType.addEventListener("change", tampilkanTransaksi);


// PERBARUI SEMUA TAMPILAN

function tampilkanSemua() {
    tampilkanTransaksi();
    tampilkanRingkasan();
    tampilkanGrafik();
    tampilkanKategori();
}


// JALANKAN APLIKASI

tampilkanTanggal();
tampilkanSemua();
