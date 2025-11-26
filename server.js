const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path'); // ضروري لخدمة ملفات الواجهة الأمامية عند النشر

const app = express();

// 1. إعداد متغيرات البيئة (Environment Variables)
// يستخدم PORT من متغيرات البيئة إذا كان متاحاً (في حالة النشر)، وإلا يستخدم 3000
const PORT = process.env.PORT || 3000;
// يستخدم MONGODB_URI إذا كان متاحاً (في حالة النشر)، وإلا يستخدم الرابط المحلي
const DB_URL = process.env.MONGODB_URI || 'mongodb://localhost:27017/mean-list-db';

// 2. الاتصال بـ MongoDB
mongoose.connect(DB_URL)
    .then(() => console.log('✅ Successfully connected to MongoDB.'))
    .catch(err => console.error('❌ Connection error:', err));

// 3. تعريف نموذج الكتاب (Book Schema/Model)
const BookSchema = new mongoose.Schema({
    title: { type: String, required: true },
    description: { type: String },
    price: { type: Number, required: true },
    pages: { type: Number }
});
const Book = mongoose.model('Book', BookSchema); 

// 4. دالة لإضافة البيانات الأولية (Seeding)
const seedData = async () => {
    try {
        const count = await Book.countDocuments();
        if (count === 0) {
            const hardcodedBooks = [
                { title: 'The Angular Guide', description: 'A complete guide to modern Angular development.', price: 49.99, pages: 550 },
                { title: 'NoSQL Master', description: 'Deep dive into MongoDB and NoSQL concepts.', price: 35.50, pages: 320 },
                { title: 'Node.js Express API', description: 'Building robust APIs with Express and Node.', price: 55.00, pages: 410 },
                { title: 'MEAN Stack Basics', description: 'Getting started with the full JavaScript stack.', price: 29.99, pages: 250 },
                { title: 'Clean Code Principles', description: 'Practical handbook on writing clean, readable code.', price: 62.00, pages: 460 },
                { title: 'The Subtle Art of Design', description: 'Focuses on usability and modern interface design.', price: 39.50, pages: 290 },
                { title: 'Effective TypeScript', description: 'Advanced techniques and patterns for TypeScript.', price: 45.00, pages: 380 }
            ];
            await Book.insertMany(hardcodedBooks); 
            console.log('📚 Database seeded with hardcoded list of BOOKS.');
        } else {
            console.log('📚 Database already contains data, skipping seeding.');
        }
    } catch (err) {
        console.error('❌ Data seeding error:', err);
    }
};

seedData(); 

// 5. إعداد Express و CORS
app.use(cors()); // السماح بالوصول من الواجهة الأمامية على منفذ مختلف
app.use(express.json()); // تحليل بيانات JSON القادمة في جسم الطلب (req.body)

// 6. مسارات API لعمليات CRUD على الكتب

// A. جلب جميع الكتب (READ - GET ALL)
app.get('/api/books', async (req, res) => {
    try {
        const books = await Book.find({});
        res.status(200).json(books);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching data', error: err });
    }
});

// B. إضافة كتاب جديد (CREATE - POST)
app.post('/api/books', async (req, res) => {
    try {
        const newBook = new Book(req.body);
        const savedBook = await newBook.save();
        res.status(201).json(savedBook); // 201 Created
    } catch (err) {
        res.status(400).json({ message: 'Error creating book', error: err.message });
    }
});

// C. جلب كتاب معين بواسطة المعرف (READ - GET ONE)
app.get('/api/books/:id', async (req, res) => {
    try {
        const book = await Book.findById(req.params.id);
        if (!book) {
            return res.status(404).json({ message: 'Book not found' });
        }
        res.status(200).json(book);
    } catch (err) {
        res.status(500).json({ message: 'Error fetching book', error: err });
    }
});

// D. تحديث كتاب معين بواسطة المعرف (UPDATE - PUT/PATCH)
app.put('/api/books/:id', async (req, res) => {
    try {
        const updatedBook = await Book.findByIdAndUpdate(
            req.params.id, 
            req.body, 
            { new: true, runValidators: true } // new: true لإرجاع المستند المُحدَّث
        );
        if (!updatedBook) {
            return res.status(404).json({ message: 'Book not found' });
        }
        res.status(200).json(updatedBook);
    } catch (err) {
        res.status(400).json({ message: 'Error updating book', error: err.message });
    }
});

// E. حذف كتاب معين بواسطة المعرف (DELETE)
app.delete('/api/books/:id', async (req, res) => {
    try {
        const deletedBook = await Book.findByIdAndDelete(req.params.id);
        if (!deletedBook) {
            return res.status(404).json({ message: 'Book not found' });
        }
        res.status(204).send(); // 204 No Content
    } catch (err) {
        res.status(500).json({ message: 'Error deleting book', error: err });
    }
});


// 7. كود النشر (DEPLOYMENT CODE) - يُفعَّل عند البناء النهائي

app.use(express.static(path.join(__dirname, 'angular-frontend/dist/angular-frontend')));

// توجيه جميع الطلبات غير API إلى ملف index.html الخاص بـ Angular (لتطبيق الـ routing)
app.get('*', (req, res) => {
    if (!req.url.startsWith('/api')) {
        res.sendFile(path.join(__dirname, 'angular-frontend/dist/angular-frontend/index.html'));
    }
});



// 8. تشغيل الخادم
app.listen(PORT, () => {
    console.log(`🌍 Server is running on http://localhost:${PORT}`);
});