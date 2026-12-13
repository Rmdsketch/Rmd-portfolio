import p1a from '@/assets/img/Project1.1.webp';
import p1b from '@/assets/img/Project1.2.webp';
import p1c from '@/assets/img/Project1.3.webp';
import p2a from '@/assets/img/Project2.1.webp';
import p2b from '@/assets/img/Project2.2.webp';
import p2c from '@/assets/img/Project2.3.webp';
import p2d from '@/assets/img/Project2.4.webp';
import p2e from '@/assets/img/Project2.5.webp';
import p2f from '@/assets/img/Project2.6.webp';
import p2g from '@/assets/img/Project2.7.webp';
import p2h from '@/assets/img/Project2.8.webp';
import p2i from '@/assets/img/Project2.9.webp';
import p3a from '@/assets/img/Project3.1.webp';
import p3b from '@/assets/img/Project3.2.webp';
import p4 from '@/assets/img/Project4.webp';
import p4thumb from '@/assets/img/Project4-thumb.webp';

// Order puts the AI work first, because the portfolio targets AI/ML roles.
// Facts come from each repository README, file tree, and commit history;
// nothing here is estimated. `year` is the span of the repository's commits.
const projects = [
  {
    slug: 'plantoguard',
    title: 'PlantoGuard',
    team: true,
    category: 'mobile-ml',
    year: '2025',
    // The recording is the Flutter app on a desktop emulator; shown in a phone
    // frame with the emulator's title bar cropped (REDESIGN 14.26).
    device: 'phone',
    animated: true, // Project4.webp is an animated WebP (was a 51 MB GIF)
    thumb: p4thumb, // 144 px still frame (login screen) for small previews
    images: [p4],
    stack: ['Flutter', 'TensorFlow', 'Python', 'Flask', 'Git'],
    liveUrl: '',
    codeUrl: 'https://github.com/Rmdsketch/PlantoGuard',
    summary: {
      en: 'Flutter app that detects tomato plant diseases from a photo, backed by a Flask API running the classification model.',
      id: 'Aplikasi Flutter yang mendeteksi penyakit tanaman tomat dari foto, didukung API Flask yang menjalankan model klasifikasi.',
    },
    context: {
      en: [
        'PlantoGuard helps farmers and plant growers diagnose tomato plant disease from a single leaf photo. A Flutter app sends the image to a Flask API, which runs a TFLite classification model and returns the result in real time.',
        'The repository holds both halves of the system: a backend (Flask-RESTful, SQLAlchemy, Marshmallow schemas, JWT auth) and the Flutter app with its pages, components, models, and API services.',
      ],
      id: [
        'PlantoGuard membantu petani dan penggiat tanaman mendiagnosis penyakit tanaman tomat dari satu foto daun. Aplikasi Flutter mengirim gambar ke API Flask, yang menjalankan model klasifikasi TFLite dan mengembalikan hasilnya secara real-time.',
        'Repo ini berisi dua sisi sistem: backend (Flask-RESTful, SQLAlchemy, skema Marshmallow, autentikasi JWT) dan aplikasi Flutter beserta halaman, komponen, model, dan layanan API-nya.',
      ],
    },
    contributions: {
      en: [
        'Built the Flask backend: login, register, and reset-password endpoints secured with JWT, plus CRUD for disease records by label and by id.',
        'Wired the /predict endpoint to the TFLite model kept in backend/models and returned the classification to the app.',
        'Built the Flutter side: pages, reusable components, models, and the api_services.dart client that talks to the backend.',
        'Set up persistence and serialization with Flask-SQLAlchemy models and Marshmallow schemas.',
      ],
      id: [
        'Membangun backend Flask: endpoint login, register, dan reset-password yang diamankan JWT, plus CRUD data penyakit berdasarkan label dan id.',
        'Menghubungkan endpoint /predict ke model TFLite di backend/models dan mengembalikan hasil klasifikasi ke aplikasi.',
        'Membangun sisi Flutter: halaman, komponen yang dapat digunakan kembali, model, dan klien api_services.dart yang berkomunikasi dengan backend.',
        'Menyiapkan penyimpanan dan serialisasi dengan model Flask-SQLAlchemy serta skema Marshmallow.',
      ],
    },
    outcomes: {
      en: [
        'Working end-to-end demo: a leaf photo travels from the app to the API and comes back with a disease label (demo GIF in the README).',
        'A documented REST API with auth, disease CRUD, user management, and /predict, plus setup steps for both backend and app.',
        'No public deployment yet: the app runs against a local or LAN backend (ngrok or the emulator IP).',
      ],
      id: [
        'Demo end-to-end berjalan: foto daun berangkat dari aplikasi ke API dan kembali membawa label penyakit (GIF demo di README).',
        'API REST terdokumentasi dengan autentikasi, CRUD penyakit, manajemen user, dan /predict, plus langkah setup untuk backend maupun aplikasi.',
        'Belum ada deployment publik: aplikasi berjalan terhadap backend lokal atau LAN (ngrok atau IP emulator).',
      ],
    },
  },
  {
    slug: 'herb-leaf-cnn',
    title: 'Indonesian Herb Leaf Classification with CNN',
    team: true,
    category: 'ml',
    year: '2025',
    // Notebook output: shown whole in a notebook frame, never cropped.
    device: 'notebook',
    images: [p3a, p3b],
    stack: ['Python', 'TensorFlow', 'OpenCV', 'scikit-learn', 'Google Colab'],
    liveUrl: '',
    codeUrl:
      'https://github.com/Rmdsketch/Klasifikasi-Gambar-Daun-Untuk-Identifikasi-Jenis-Tanaman-menggunakan-Metode-CNN',
    summary: {
      en: 'CNN that identifies 9 Indonesian herb species from leaf images, trained on the Indonesia Herb Leaf Dataset 3500.',
      id: 'CNN yang mengenali 9 jenis tanaman herbal Indonesia dari gambar daun, dilatih dengan Indonesia Herb Leaf Dataset 3500.',
    },
    context: {
      en: [
        'A three-student group project that identifies Indonesian herb species from leaf images with a Convolutional Neural Network, trained on the Indonesia Herb Leaf Dataset 3500 from Mendeley Data.',
        'Nine of the dataset’s ten classes are used so the distribution stays balanced: starfruit, guava, lime, basil, aloe vera, jackfruit, pandan, papaya, and celery.',
      ],
      id: [
        'Proyek kelompok tiga mahasiswa yang mengidentifikasi jenis tanaman herbal Indonesia dari gambar daun dengan Convolutional Neural Network, dilatih pada Indonesia Herb Leaf Dataset 3500 dari Mendeley Data.',
        'Sembilan dari sepuluh kelas dataset dipakai agar distribusi data tetap seimbang: belimbing wuluh, jambu biji, jeruk nipis, kemangi, lidah buaya, nangka, pandan, pepaya, dan seledri.',
      ],
    },
    contributions: {
      en: [
        'Worked on the training notebook CNN_KEL3.ipynb in Google Colab: loading and preparing the images (OpenCV, tf.keras) and building the Sequential CNN (Conv2D, MaxPooling2D, Dense, Dropout).',
        'Trained the model with early stopping and evaluated it with a confusion matrix and a classification report from scikit-learn.',
        'Wrote the repository README: member list, dataset source, class list, results, and the next steps for improvement.',
      ],
      id: [
        'Mengerjakan notebook pelatihan CNN_KEL3.ipynb di Google Colab: memuat dan menyiapkan gambar (OpenCV, tf.keras) serta membangun CNN Sequential (Conv2D, MaxPooling2D, Dense, Dropout).',
        'Melatih model dengan early stopping dan mengevaluasinya lewat confusion matrix serta classification report dari scikit-learn.',
        'Menulis README repo: daftar anggota, sumber dataset, daftar kelas, hasil, dan langkah perbaikan berikutnya.',
      ],
    },
    outcomes: {
      en: [
        '88% overall accuracy on the validation set, with the highest training accuracy at 93.31%.',
        'Perfect per-class scores for basil, papaya, and celery; lime and jackfruit still need better recall and precision.',
        'A trained model file (model_trained.keras) and the notebook are committed to the repo, with data augmentation and hyperparameter tuning listed as next steps.',
      ],
      id: [
        'Akurasi keseluruhan 88% pada data validasi, dengan akurasi pelatihan tertinggi 93,31%.',
        'Skor per kelas sempurna untuk kemangi, pepaya, dan seledri; jeruk nipis serta nangka masih perlu perbaikan recall dan precision.',
        'File model terlatih (model_trained.keras) dan notebook tersimpan di repo, dengan augmentasi data serta penyetelan hyperparameter sebagai langkah berikutnya.',
      ],
    },
  },
  {
    slug: 'dutaku-sleman',
    title: 'Dutaku Sleman',
    team: true,
    category: 'web',
    year: '2024',
    device: 'laptop',
    // Where the important part sits in each capture: the landing and login
    // screens are centered, the dashboards start at the top.
    focus: ['center', 'center'],
    images: [p2a, p2b, p2c, p2d, p2e, p2f, p2g, p2h, p2i],
    stack: ['React', 'Vite', 'Bootstrap', 'Python', 'Flask', 'MySQL', 'Git'],
    liveUrl: 'https://dutaku-sleman.vercel.app/',
    codeUrl: 'https://github.com/Rmdsketch/Dutaku-Sleman',
    summary: {
      en: 'Selection platform for the Sleman Regency tourism ambassador program, used to manage, monitor, and evaluate candidates.',
      id: 'Platform seleksi Duta Pariwisata Kabupaten Sleman untuk mengelola, memantau, dan mengevaluasi kandidat.',
    },
    context: {
      en: [
        'A web platform for the tourism ambassador selection at the Sleman Regency Tourism Office: administrators and judges manage candidates, enter criteria and weights, and get an objective, transparent ranking.',
        'Ranking uses the SAW (Simple Additive Weighting) method: criteria and weights are stored, alternatives in the Dimas and Diajeng categories are scored, and the calculation page shows the final ranking.',
        'The React and Vite front-end is deployed on Vercel; the Flask back-end with MySQL is hosted on PythonAnywhere.',
      ],
      id: [
        'Platform web untuk seleksi Duta Pariwisata di Dinas Pariwisata Kabupaten Sleman: administrator dan juri mengelola kandidat, memasukkan kriteria dan bobot, lalu mendapat peringkat yang objektif dan transparan.',
        'Peringkat memakai metode SAW (Simple Additive Weighting): kriteria dan bobot disimpan, alternatif kategori Dimas dan Diajeng dinilai, dan halaman perhitungan menampilkan peringkat akhir.',
        'Front-end React dan Vite dideploy di Vercel; back-end Flask dengan MySQL dihosting di PythonAnywhere.',
      ],
    },
    contributions: {
      en: [
        'Built the React front-end (Vite, Bootstrap): landing page, login and registration, dashboard, criteria, alternatives, calculation, and result screens.',
        'Built the Flask back-end: routes, models, Marshmallow schemas, authentication, and a rate limiter.',
        'Implemented the SAW calculation and its ranking output, then deployed the two sides: Vercel for the front-end and PythonAnywhere for the API.',
      ],
      id: [
        'Membangun front-end React (Vite, Bootstrap): halaman utama, login dan registrasi, dashboard, kriteria, alternatif, perhitungan, dan hasil.',
        'Membangun back-end Flask: routes, models, skema Marshmallow, autentikasi, dan rate limiter.',
        'Mengimplementasikan perhitungan SAW beserta keluaran peringkatnya, lalu mendeploy kedua sisi: Vercel untuk front-end dan PythonAnywhere untuk API.',
      ],
    },
    outcomes: {
      en: [
        'Live site at dutaku-sleman.vercel.app, with the back-end running on PythonAnywhere.',
        'Separate access for administrators and judges, with login and registration screens.',
        'A complete selection flow — criteria and weights, alternatives, SAW calculation, final ranking — each step with its own screen (screenshots in the README).',
        'Repository documented with its structure and setup steps for both sides.',
      ],
      id: [
        'Situs live di dutaku-sleman.vercel.app, dengan back-end berjalan di PythonAnywhere.',
        'Akses terpisah untuk administrator dan juri, lengkap dengan layar login dan registrasi.',
        'Alur seleksi utuh — kriteria dan bobot, alternatif, perhitungan SAW, peringkat akhir — tiap tahap punya layarnya sendiri (tangkapan layar di README).',
        'Repo terdokumentasi: struktur dan langkah setup untuk kedua sisi.',
      ],
    },
  },
  {
    slug: 'bookshelf-app',
    title: 'Bookshelf App',
    team: false,
    category: 'web',
    year: '2024',
    device: 'laptop',
    images: [p1a, p1b, p1c],
    stack: ['HTML5', 'CSS', 'JavaScript'],
    liveUrl: 'https://rmdsketch.github.io/Bookshelf-App/',
    codeUrl: 'https://github.com/Rmdsketch/Bookshelf-App',
    summary: {
      en: 'Book tracker built with the DOM and Web Storage, the submission for Dicoding’s beginner front-end course (ID Camp 2024).',
      id: 'Pencatat buku dengan DOM dan Web Storage, submission kelas front-end pemula Dicoding (ID Camp 2024).',
    },
    context: {
      en: [
        'Submission for "Belajar Membuat Front-End Web untuk Pemula" at Dicoding, part of the Indosat Ooredoo Hutchison Digital Camp 2024: a book log built with plain HTML, CSS, and JavaScript.',
        'Books are kept in localStorage and split across two shelves, "unfinished" and "finished", with search by title.',
      ],
      id: [
        'Submission kelas "Belajar Membuat Front-End Web untuk Pemula" di Dicoding, bagian dari Indosat Ooredoo Hutchison Digital Camp 2024: pencatat buku dengan HTML, CSS, dan JavaScript murni.',
        'Buku disimpan di localStorage dan terbagi dalam dua rak, "belum selesai" dan "selesai dibaca", lengkap dengan pencarian berdasarkan judul.',
      ],
    },
    contributions: {
      en: [
        'Built the app on my own: HTML structure, CSS and Flexbox styling, and the JavaScript behind adding, moving, deleting, and searching books.',
        'Used localStorage for persistence and custom events for communication between components.',
        'Documented the repository with features, screenshots, links, and the course certificate.',
      ],
      id: [
        'Membangun aplikasi sendiri: struktur HTML, styling CSS dan Flexbox, serta JavaScript di balik menambah, memindahkan, menghapus, dan mencari buku.',
        'Memakai localStorage untuk penyimpanan dan custom events untuk komunikasi antar komponen.',
        'Mendokumentasikan repo dengan fitur, tangkapan layar, tautan, dan sertifikat kelas.',
      ],
    },
    outcomes: {
      en: [
        'Passed the Dicoding submission and earned the course certificate (link in the README).',
        'Live on GitHub Pages at rmdsketch.github.io/Bookshelf-App/.',
        'Covers the required features: add a book, two shelves, move between shelves, delete, and search by title.',
      ],
      id: [
        'Lolos submission Dicoding dan memperoleh sertifikat kelas (tautan di README).',
        'Live di GitHub Pages: rmdsketch.github.io/Bookshelf-App/.',
        'Memenuhi fitur yang diminta: tambah buku, dua rak, pindah rak, hapus, dan cari berdasarkan judul.',
      ],
    },
  },
];

export default projects;

export function getProject(slug) {
  return projects.find((p) => p.slug === slug) ?? null;
}
