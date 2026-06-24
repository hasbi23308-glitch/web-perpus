const express = require('express');
const router = express.Router();
const db = require('../db'); // Mundur 1 folder (..) untuk memanggil jembatan database

// ==========================================
// 1. ENDPOINT GET: MENGAMBIL SEMUA BUKU
// ==========================================
router.get('/', async (req, res) => {
    try {
        const query = `
        SELECT books.*, categories.name AS category_name 
        FROM books 
        JOIN categories ON books.category_id = categories.id;
        `;
        const [rows] = await db.query(query);
        res.json({ success: true, data: rows });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error: " + error.message });
    }
});

// ==========================================
// 2. ENDPOINT POST: MENAMBAH BUKU BARU
// ==========================================
router.post('/', async (req, res) => {
    try {
        const { title, summary, cover, category_id } = req.body;

        if (!title || !summary || !category_id ) {
            return res.status(400).json({ success: false, message: "Data tidak boleh kosong!" });
        }

        // Tanda '?' disesuaikan jumlahnya (4 data)
        const query = `INSERT INTO books (title, summary, cover, category_id) VALUES (?, ?, ?, ?);`;
        const [result] = await db.query(query, [title, summary, cover || 'default.jpg', category_id]);

        res.status(201).json({ success: true, message: "Buku berhasil ditambahkan!" });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error: " + error.message });
    }
});

// ==========================================
// 3. ENDPOINT DELETE: MENGHAPUS BUKU
// ==========================================
router.delete('/:id', async (req, res) => {
    try {
        const articleId = req.params.id;
        const query = `DELETE FROM books WHERE id = ?;`;
        const [result] = await db.query(query, [articleId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({
                success: false,
                message: "Gagal dihapus! Buku dengan ID tersebut tidak ditemukan."
            });
        }

        res.status(200).json({
            success: true,
            message: `Mantap! Buku nomor ${articleId} telah hangus tak tersisa.`
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error: " + error.message });
    }
});

// ==========================================
// 4. ENDPOINT PUT: MENGEDIT BUKU
// ==========================================
router.put('/:id', async (req, res) => {
    try {
        const articleId = req.params.id;
        const { title, summary, cover, category_id } = req.body;

        if (!title || !summary || !category_id) {
            return res.status(400).json({ success: false, message: "Judul, Isi, dan Kategori tidak boleh kosong!" });
        }

        // Tanda '?' disesuaikan jumlahnya (5 data: 4 kolom + 1 ID)
        const query = `
            UPDATE books SET title = ?, summary = ?, cover = ?, category_id = ? WHERE id = ?;
        `;
        const [result] = await db.query(query, [title, summary, cover || 'default.jpg', category_id, articleId]);

        if (result.affectedRows === 0) {
            return res.status(404).json({ success: false, message: "Buku tidak ditemukan!" });
        }

        res.status(200).json({
            success: true,
            message: `Berhasil! Buku nomor ${articleId} sudah diperbarui.`
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ success: false, message: "Server Error: " + error.message });
    }
});

// ==========================================
// BARIS INI WAJIB ADA DI PALING BAWAH!
// ==========================================
module.exports = router;