import type { GuideArticle } from './guide';

export const GUIDE_ARTICLES_ID: GuideArticle[] = [
  {
    slug: 'v60-basics',
    title: 'Pour over, langkah demi langkah',
    summary: 'Resep satu cangkir yang konsisten beserta alasan di balik tiap tahap.',
    sections: [
      {
        heading: 'Cara kerja pour over',
        blocks: [
          {
            type: 'paragraph',
            text: 'Dripper, kertas filter, dan gravitasi. Air melewati bubuk kopi sekali saja, sehingga ukuran gilingan, cara menuang, dan kertas filter langsung membentuk rasa di cangkir. Metode ini memang tidak sepemaaf French press, tetapi mudah diulang jika variabel lainnya dijaga tetap.',
          },
          {
            type: 'paragraph',
            text: 'Kertas filter menahan sebagian besar minyak dan partikel halus. Dari situlah karakter cangkir yang bersih dan jernih berasal, dan itulah alasan perubahan kecil pada gilingan langsung terasa di lidah.',
          },
          {
            type: 'paragraph',
            text: 'Resep di bawah ditulis untuk V60. Resep ini juga layak menjadi seduhan pertama di dripper kerucut atau dasar rata lainnya; daftar resep punya resep khusus untuk masing-masing.',
          },
        ],
      },
      {
        heading: 'Titik awal yang andal',
        blocks: [
          {
            type: 'table',
            rows: [
              { label: 'Kopi', value: '15 g' },
              { label: 'Air', value: '250 g' },
              { label: 'Rasio', value: '1:16,7' },
              {
                label: 'Gilingan',
                value: 'Sedang-halus',
                hint: 'Kira-kira seperti garam meja. Mulai dari sini lalu biarkan rasa yang menentukan.',
              },
              {
                label: 'Suhu air',
                value: '92 hingga 96°C',
                hint: 'Lebih panas untuk sangrai terang (light), lebih sejuk untuk sangrai gelap.',
              },
              {
                label: 'Total waktu',
                value: 'Sekitar 3:00',
                hint: 'Sekadar petunjuk, bukan target kaku. Cangkir yang enak bisa selesai lebih cepat atau lebih lambat.',
              },
            ],
          },
          {
            type: 'note',
            text: 'Kalkulator Brewmate dimulai di 15 g dan 240 g (1:16). Versi 250 g di atas memakai metode yang sama dengan rasio sedikit lebih longgar. Pilih satu sebagai patokan dan pertahankan saat Anda melakukan dial-in.',
          },
        ],
      },
      {
        heading: 'Urutan tuangan',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                label: '0:00',
                title: 'Bloom',
                text: 'Tuang 50 g, lalu goyangkan dripper perlahan agar seluruh bubuk basah merata. Tunggu hingga 0:45.',
              },
              {
                label: '0:45',
                title: 'Tuang pertama',
                text: 'Tuang memutar perlahan hingga mencapai 100 g.',
              },
              {
                label: '1:10',
                title: 'Tuang kedua',
                text: 'Tuang hingga 150 g.',
              },
              {
                label: '1:30',
                title: 'Tuang ketiga',
                text: 'Tuang hingga 200 g.',
              },
              {
                label: '1:50',
                title: 'Tuang terakhir',
                text: 'Tuang hingga 250 g, lalu beri satu goyangan lembut pada dripper.',
              },
              {
                label: '2:00',
                title: 'Penirisan',
                text: 'Berhenti menuang dan biarkan air turun habis. Usahakan permukaan kopi rata dan selesai di sekitar 3:00.',
              },
            ],
          },
          {
            type: 'note',
            text: 'Struktur ini mengikuti metode V60 satu cangkir dari James Hoffmann. Angka-angka ini adalah referensi, bukan aturan mati.',
          },
        ],
      },
      {
        heading: 'Mengapa tiap tahap penting',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Bloom memberi jalan bagi karbon dioksida yang terperangkap agar keluar, sehingga air bisa mengekstraksi bubuk kopi secara merata.',
              'Tuangan bertahap (pulse pour) memberi agitasi secukupnya lalu membiarkan bed kopi tenang kembali. Ini lebih merata daripada satu tuangan panjang.',
              'Goyangan lembut meratakan permukaan kopi dan menjaga aliran air seragam. Jangan mengaduk terlalu keras.',
              'Permukaan kopi yang rata di akhir seduhan adalah tanda yang baik bahwa tuangan Anda sudah merata.',
            ],
          },
        ],
      },
      {
        heading: 'Jika rasa belum pas',
        blocks: [
          {
            type: 'paragraph',
            text: 'Ubah satu hal saja dalam satu waktu, dimulai dari gilingan. Pertahankan dosis, air, suhu, dan jadwal tuangan agar Anda tahu perubahan mana yang berpengaruh.',
          },
          {
            type: 'paragraph',
            text: 'Jika cangkir terasa asam dan encer, haluskan gilingan. Jika terasa pahit dan kering di lidah, kasarkan gilingan. Artikel dial-in memiliki tabel yang lebih lengkap.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'James Hoffmann, A Better 1 Cup V60 Technique',
        detail: 'Catatan resep Hario USA dan panduan video tahun 2022.',
      },
      {
        label: 'Specialty Coffee Association, Golden Cup Standard',
        detail: 'Rentang referensi rasio seduh, kekuatan, dan ekstraksi.',
      },
    ],
  },
  {
    slug: 'dial-in-grind',
    title: 'Dial-in ukuran gilingan',
    summary: 'Gunakan rasa cangkir dan waktu penirisan untuk menggeser gilingan ke arah yang tepat.',
    sections: [
      {
        heading: 'Jaga patokan tetap stabil',
        blocks: [
          {
            type: 'paragraph',
            text: 'Ukuran gilingan adalah pengubah terbesar yang bisa Anda kendalikan di rumah. Jadikan gilingan satu-satunya variabel yang berubah selama tiga seduhan berturut-turut, sementara dosis, air, suhu, dan jadwal tuangan tetap sama.',
          },
          {
            type: 'bullets',
            items: [
              'Catat angka setelan, waktu penirisan, dan satu kata tentang rasanya.',
              'Geser sedikit saja: satu atau dua klik, atau setengah angka pada dial bernomor.',
              'Cicipi kopi setelah sedikit mendingin. Kopi yang terlalu panas menyembunyikan kemanisan dan aftertaste.',
            ],
          },
        ],
      },
      {
        heading: 'Membaca hasil cangkir',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'Asam, encer, selesai sebelum 2:30',
                value: 'Haluskan gilingan',
                hint: 'Air mengalir terlalu cepat untuk mengambil cukup rasa manis.',
              },
              {
                label: 'Seimbang, selesai 2:45 hingga 3:30',
                value: 'Pertahankan setelan',
                hint: 'Waktu sudah berada di rentang ideal. Biarkan rasa yang memutuskan langkah berikutnya.',
              },
              {
                label: 'Pahit, kering, selesai setelah 3:45',
                value: 'Kasarkan gilingan',
                hint: 'Air tertahan terlalu lama di bed kopi, atau terlalu banyak partikel halus (fines).',
              },
              {
                label: 'Asam sekaligus pahit',
                value: 'Tuang lebih lembut dulu',
                hint: 'Ini biasanya tanda channeling. Goyangkan perlahan setelah bloom, hindari aliran menyentuh kertas filter, lalu baru atur gilingan.',
              },
              {
                label: 'Encer tetapi rasanya enak',
                value: 'Perketat rasio',
                hint: 'Kekuatan rasa adalah soal rasio, bukan soal ekstraksi.',
              },
              {
                label: 'Terlalu pekat tetapi enak',
                value: 'Longgarkan rasio',
                hint: 'Tambahkan sedikit air daripada mengubah setelan gilingan.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Pada grinder Anda',
        blocks: [
          {
            type: 'paragraph',
            text: 'Tiap resep menyebut ukuran giling, bukan angka, karena tidak ada dua model grinder yang memakai skala yang sama. Brewmate mencari ukuran itu di dalam rentang grinder yang Anda pakai lalu menunjukkan titik mulainya.',
          },
          {
            type: 'table',
            rows: [
              {
                label: 'Sedang-halus',
                value: 'Bagian terhalus dari rentang',
                hint: 'Seperti garam meja. Sebagian besar resep satu cangkir mulai di sini.',
              },
              {
                label: 'Sedang',
                value: 'Bagian tengah rentang',
                hint: 'Seperti pasir pantai. Umum untuk dripper dasar rata dan Switch.',
              },
              {
                label: 'Sedang-kasar',
                value: 'Bagian terkasar dari rentang',
                hint: 'Seperti pasir kasar. Untuk dosis besar dan banyak tuangan kecil.',
              },
              {
                label: 'Kasar',
                value: 'Ujung rentang dan seterusnya',
                hint: 'Seperti garam laut kasar. Dipakai metode 4:6.',
              },
            ],
          },
          {
            type: 'paragraph',
            text: 'Setelah Anda menyimpan rentang kerja sendiri, Brewmate memakai rentang itu. Catatan Anda lebih mengenal burr Anda daripada angka mana pun yang dipublikasikan.',
          },
          {
            type: 'note',
            text: 'Jangan pernah menyalin angka klik dari satu model grinder ke model lainnya. Angka yang sama berarti gilingan yang berbeda.',
          },
        ],
      },
      {
        heading: 'Kapan harus berhenti mengubah',
        blocks: [
          {
            type: 'paragraph',
            text: 'Berhentilah saat kemanisan dan aftertaste sudah seimbang sesuai selera Anda. Cangkir yang selesai di 3:40 dan terasa bersih bukanlah masalah yang perlu diperbaiki. Waktu adalah petunjuk, bukan target mutlak.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'BaristaPath, How to dial in grind size for pour over',
        detail: 'Metode patokan dan rentang waktu V60.',
      },
      {
        label: 'Coffee Brew Guide, V60 recipe and troubleshooting',
        detail: 'Tabel waktu penirisan dan solusi umum.',
      },
      {
        label: 'Salford Roasters, V60 troubleshooting without guessing',
        detail: 'Siklus mengubah satu variabel pada satu waktu.',
      },
      {
        label: 'Brewmate',
        detail: 'Cara menempatkan ukuran giling di dalam rentang sebuah grinder.',
      },
    ],
  },
  {
    slug: 'water-and-ratio',
    title: 'Air, rasio dan suhu',
    summary: 'Apa yang mengubah kekuatan rasa, apa yang mengubah ekstraksi, dan apa yang dibiarkan tetap.',
    sections: [
      {
        heading: 'Rasio mengatur kekuatan',
        blocks: [
          {
            type: 'paragraph',
            text: 'Rasio adalah perbandingan berat kopi terhadap air. Rasio lebih rapat seperti 1:15 terasa lebih pekat. Rasio lebih longgar seperti 1:17 terasa lebih ringan. Rasio lebih banyak mengubah kepekatan daripada tingkat ekstraksi.',
          },
          {
            type: 'table',
            rows: [
              { label: 'Rentang umum pour over', value: '1:15 hingga 1:17' },
              { label: '15 g kopi pada 1:16', value: '240 g air' },
              { label: '15 g kopi pada 1:16,7', value: '250 g air' },
              {
                label: 'Referensi SCA Golden Cup',
                value: '55 g per liter (±10%)',
                hint: 'Sekitar 1:16,6 hingga 1:20 berdasarkan berat.',
              },
            ],
          },
          {
            type: 'note',
            text: 'Jangan gunakan rasio untuk memperbaiki kopi yang asam atau pahit. Perbaiki ekstraksi lewat gilingan terlebih dahulu, baru atur kepekatan lewat rasio.',
          },
        ],
      },
      {
        heading: 'Suhu air',
        blocks: [
          {
            type: 'paragraph',
            text: 'Referensi SCA adalah 92 hingga 96°C saat air menyentuh bubuk kopi. Teko kehilangan beberapa derajat panas di udara dan pada dripper yang dingin, jadi bilas dan hangatkan dripper beserta kertas filternya terlebih dahulu.',
          },
          {
            type: 'table',
            rows: [
              {
                label: 'Sangrai terang (Light)',
                value: '94 hingga 96°C',
                hint: 'Biji padat membutuhkan energi panas lebih tinggi untuk mengeluarkan kemanisannya.',
              },
              {
                label: 'Sangrai sedang (Medium)',
                value: '92 hingga 94°C',
                hint: 'Titik tengah yang aman untuk sebagian besar kopi washed.',
              },
              {
                label: 'Sangrai gelap (Dark)',
                value: '88 hingga 92°C',
                hint: 'Air yang lebih sejuk menjaga rasa pahit sangrai tidak berlebihan.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Kualitas air',
        blocks: [
          {
            type: 'paragraph',
            text: 'Sebagian besar isi secangkir kopi adalah air. Air bersih tersaring tanpa bau klorin adalah peningkatan paling sederhana. Air yang terlalu keras (tinggi mineral) meredam keasaman dan menajamkan pahit, sedangkan air yang terlalu lunak terasa hambar dan kosong.',
          },
          {
            type: 'bullets',
            items: [
              'Panduan air SCA menyarankan kesadahan total sekitar 50–175 ppm dan alkalinitas 40–70 ppm, dengan pH mendekati 7.',
              'Jika air keran Anda sangat sadah, coba seduh memakai air galon atau filter teko lalu bandingkan. Jika rasa manis muncul, pertahankan air tersebut.',
              'Jangan memakai air suling murni (akuades). Air tanpa mineral tidak mampu mengekstraksi rasa dengan baik.',
            ],
          },
        ],
      },
      {
        heading: 'Apa yang diubah dan kapan',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'Seimbang tetapi terlalu encer',
                value: 'Perketat rasio',
                hint: 'Coba 1:15 atau 1:15,5 sebelum mengubah hal lain.',
              },
              {
                label: 'Seimbang tetapi terlalu pekat',
                value: 'Longgarkan rasio',
                hint: 'Coba 1:17 atau tambah 10–20 g air.',
              },
              {
                label: 'Tajam dan kurang matang',
                value: 'Air lebih panas atau gilingan lebih halus',
                hint: 'Ubah satu per satu. Gilingan biasanya memberi efek lebih besar.',
              },
              {
                label: 'Getir dan mengeringkan lidah',
                value: 'Air lebih dingin atau gilingan lebih kasar',
                hint: 'Jika penirisan juga lambat, kasarkan gilingan terlebih dahulu.',
              },
            ],
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Specialty Coffee Association, Golden Cup Standard',
        detail: '55 g per liter, 92–96°C, ekstraksi 18–22 persen.',
      },
      {
        label: 'Ringkasan standar air SCA',
        detail: 'Panduan kesadahan, alkalinitas, dan pH.',
      },
      {
        label: 'Salford Roasters, V60 troubleshooting without guessing',
        detail: 'Kualitas air dan urutan penyesuaian variabel.',
      },
    ],
  },
  {
    slug: 'taste-troubleshooting',
    title: 'Baca rasa cangkir, ubah satu hal',
    summary: 'Kosakata rasa singkat dan perubahan pertama yang perlu dicoba untuk tiap kendala.',
    sections: [
      {
        heading: 'Kenali masalahnya',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Asam (sour) terasa tajam, menusuk, dan terputus cepat. Sering disertai body yang tipis.',
              'Pahit (bitter) terasa kering dan getir seperti teh yang terlalu lama diseduh, bertahan berat di pangkal lidah.',
              'Encer atau kosong berarti cangkir terasa tipis dan kehilangan manis. Ini masalah kekuatan (rasio) sebelum masalah ekstraksi.',
              'Datar atau tumpul berarti tidak ada kesegaran dan tidak manis. Cek kualitas air, kesegaran biji, dan agitasi sebelum menyalahkan gilingan.',
            ],
          },
        ],
      },
      {
        heading: 'Perubahan pertama',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'Asam dan tipis, penirisan cepat',
                value: 'Haluskan gilingan',
                hint: 'Lalu jaga tuangan tetap tenang. Jangan panik dengan mengaduk terlalu keras.',
              },
              {
                label: 'Pahit dan kering, penirisan lambat',
                value: 'Kasarkan gilingan',
                hint: 'Tuang lebih rendah dan lembut. Kurangi goyangan di akhir.',
              },
              {
                label: 'Asam sekaligus pahit',
                value: 'Perbaiki channeling',
                hint: 'Basahi seluruh bed saat bloom, tuang melingkar, dan jaga aliran air tidak mengenai kertas filter.',
              },
              {
                label: 'Encer tetapi rasanya enak',
                value: 'Perketat rasio',
                hint: 'Coba 1:15 sebagai pengganti 1:16.',
              },
              {
                label: 'Rasa kertas atau hambar',
                value: 'Bilas kertas filter',
                hint: 'Cek juga tanggal sangrai. Kopi yang sudah lewat segar tidak bisa dipaksa hidup kembali.',
              },
              {
                label: 'Keruh atau berpasir',
                value: 'Kurangi agitasi',
                hint: 'Kurangi jumlah tuangan, perkecil aliran air, dan goyangkan lebih lembut.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Siklus tiga seduhan',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                label: '1',
                title: 'Seduh patokan',
                text: 'Gunakan dosis, air, suhu, dan jadwal tuangan yang sama. Tulis satu kalimat tentang kekurangannya.',
              },
              {
                label: '2',
                title: 'Ubah gilingan',
                text: 'Geser sedikit ke arah yang ditunjukkan rasa. Seduh lagi dengan semua variabel lain tetap sama.',
              },
              {
                label: '3',
                title: 'Atur agitasi',
                text: 'Jika gilingan membantu tetapi belum tuntas, lembutkan tuangan atau tambah satu goyangan terkontrol.',
              },
            ],
          },
          {
            type: 'note',
            text: 'Sebagian besar masalah rasa membaik dalam tiga seduhan jika hanya satu variabel yang digerakkan tiap percobaan.',
          },
        ],
      },
      {
        heading: 'Kesalahan umum',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Mengubah dosis, suhu, dan gilingan sekaligus dalam satu seduhan. Anda tidak akan tahu mana yang berhasil.',
              'Menilai rasa saat kopi masih sangat panas. Kemanisan baru muncul jelas saat suhu mulai turun.',
              'Memakai biji yang sudah basi. Kopi yang baru digiling dari kemasan yang masih segar jauh lebih mudah diprediksi.',
              'Menuang keras tepat di satu titik tengah. Itu melubangi bed kopi dan memaksa air lewat satu jalur saja.',
            ],
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Salford Roasters, V60 troubleshooting without guessing',
        detail: 'Kosakata rasa dan urutan penyesuaian.',
      },
      {
        label: 'Coffee Brew Guide, V60 troubleshooting table',
        detail: 'Gejala, kemungkinan penyebab, dan langkah perbaikan pertama.',
      },
      {
        label: 'BaristaPath, How to dial in grind size for pour over',
        detail: 'Siklus dial-in dan petunjuk waktu.',
      },
    ],
  },
  {
    slug: 'beans-and-freshness',
    title: 'Biji kopi: resting, simpan, giling',
    summary: 'Mengapa satu kemasan terasa berbeda di minggu pertama, minggu ketiga, dan minggu kedelapan.',
    sections: [
      {
        heading: 'Masa istirahat (resting) setelah sangrai',
        blocks: [
          {
            type: 'paragraph',
            text: 'Kopi melepaskan gas karbon dioksida selama berhari-hari setelah disangrai. Terlalu banyak gas menghalangi air mengekstraksi kopi, sehingga biji yang terlalu baru bisa terasa tajam, kosong, atau tidak merata. Sebagian besar roaster menyarankan resting minimal 5–7 hari untuk seduh filter.',
          },
          {
            type: 'table',
            rows: [
              {
                label: '0 hingga 3 hari',
                value: 'Terlalu segar',
                hint: 'Bloom akan sangat mengembang dan rasa belum stabil. Tunggu bila memungkinkan.',
              },
              {
                label: '5 hingga 14 hari',
                value: 'Jendela awal',
                hint: 'Titik mulai yang praktis untuk filter. Rasa mulai hidup meski masih beradaptasi.',
              },
              {
                label: '2 hingga 6 minggu',
                value: 'Masa puncak',
                hint: 'Banyak kopi filter terasa paling manis dan utuh di rentang waktu ini.',
              },
              {
                label: 'Setelah 6 minggu',
                value: 'Mulai menurun',
                hint: 'Masih enak diminum, tetapi aroma dan kompleksitas mulai memudar. Gilingan dan rasio mungkin perlu sedikit disesuaikan.',
              },
            ],
          },
          {
            type: 'note',
            text: 'Tiap roaster berbeda. Sangrai gelap biasanya lebih cepat siap seduh, sedangkan proses anaerobik dan maserasi karbonat sering butuh resting lebih lama. Cicipi dari minggu ke minggu daripada terpaku pada satu angka.',
          },
        ],
      },
      {
        heading: 'Cara menyimpan yang benar',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Simpan biji di kemasan kedap udara atau wadah tertutup dengan katup satu arah jika ada.',
              'Taruh di tempat sejuk, gelap, dan kering. Panas, cahaya, dan lembap mempercepat kopi menjadi apek.',
              'Jangan simpan kopi di kulkas biasa karena mudah menyerap bau dan mengalami kondensasi.',
              'Untuk penyimpanan jangka panjang, bekukan biji utuh dalam porsi sekali seduh dan biarkan mencair dalam keadaan tersegel.',
              'Giling tepat sebelum menyeduh. Bubuk kopi kehilangan aroma hanya dalam hitungan menit.',
            ],
          },
        ],
      },
      {
        heading: 'Hal yang perlu dicatat',
        blocks: [
          {
            type: 'paragraph',
            text: 'Catatan biji kopi berguna jika mampu menjawab pertanyaan Anda bulan depan. Tanggal sangrai jauh lebih penting daripada tanggal beli. Proses dan tingkat sangrai menjelaskan mengapa dua kopi butuh gilingan berbeda.',
          },
          {
            type: 'bullets',
            items: [
              'Tanggal sangrai, agar Anda tahu posisi kopi di masa resting-nya.',
              'Proses dan tingkat sangrai, karena memengaruhi seberapa mudah kopi terekstraksi.',
              'Asal, daerah, dan varietas, agar Anda mudah menemukan karakter cangkir favorit lagi.',
              'Catatan rasa dengan bahasa sendiri. “Gula aren dan kulit jeruk” jauh lebih berguna daripada sekadar angka.',
            ],
          },
        ],
      },
      {
        heading: 'Biji berubah seiring waktu',
        blocks: [
          {
            type: 'paragraph',
            text: 'Setelan yang sempurna di minggu kedua bisa terasa berbeda di minggu kelima. Lakukan dial-in ulang daripada menganggap angka lama selalu cocok. Ubah gilingan sedikit saja dan cicipi sebelum mengubah hal lain.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Partners Coffee, Coffee resting and degassing',
        detail: 'Masa resting untuk filter dan espresso.',
      },
      {
        label: 'Nordic Brew Lab, Resting coffee',
        detail: 'Masa puncak seduh filter dan panduan penyimpanan.',
      },
      {
        label: 'Takumi Brewing Lab, Coffee freshness and storage',
        detail: 'Fase usia kopi dan penyimpanan biji utuh.',
      },
    ],
  },
  {
    slug: 'pour-technique',
    title: 'Teknik tuangan yang merata',
    summary: 'Moncong rendah, putaran lambat, bed yang tenang, dan satu goyangan lembut di akhir.',
    sections: [
      {
        heading: 'Moncong rendah, aliran stabil',
        blocks: [
          {
            type: 'paragraph',
            text: 'Aliran air yang menyambung dari ketinggian rendah mengaduk bed kopi secara lembut. Aliran yang putus-putus di udara kehilangan tenaganya sebelum menyentuh permukaan. Dekatkan moncong teko ke permukaan air dan tuang sekitar 5 gram per detik.',
          },
          {
            type: 'paragraph',
            text: 'Teko leher angsa (gooseneck) sangat membantu, tetapi bukan kewajiban. Yang paling penting adalah aliran terkendali yang bisa Anda ulang dengan konsisten.',
          },
        ],
      },
      {
        heading: 'Melingkar, bukan menyemprot',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Tuang dalam lingkaran lambat dari tengah ke arah luar lalu kembali ke tengah.',
              'Jaga aliran tidak mengenai dinding kertas filter. Air yang mengalir di pinggir kertas tidak melewati kopi.',
              'Jangan menuang keras di satu titik saja karena akan melubangi bed dan menciptakan jalur pintas (channeling).',
              'Sisakan sedikit ruang di bibir kerucut. Jika permukaan air hampir meluap, gilingan mungkin terlalu halus.',
            ],
          },
        ],
      },
      {
        heading: 'Bloom dengan goyangan lembut',
        blocks: [
          {
            type: 'paragraph',
            text: 'Basahi seluruh bubuk kopi, lalu goyangkan dripper perlahan. Tujuannya mencampur air dan kopi secara merata, bukan melempar bubuk ke dinding kertas. Goyangan lembut juga membantu bed rata sebelum tuangan utama.',
          },
        ],
      },
      {
        heading: 'Tuang bertahap, lalu biarkan turun',
        blocks: [
          {
            type: 'paragraph',
            text: 'Tuangan pendek sekitar 50 g memberi agitasi lalu memberi jeda bagi bed untuk turun. Siklus ini menghasilkan ekstraksi yang lebih merata dibanding satu tuangan panjang, sekaligus menjaga suhu slurry tetap stabil pada porsi kecil.',
          },
        ],
      },
      {
        heading: 'Akhiri dengan permukaan rata',
        blocks: [
          {
            type: 'paragraph',
            text: 'Setelah tuangan terakhir, beri satu goyangan lembut pada dripper lalu biarkan turun hingga habis. Permukaan ampas yang rata menandakan ekstraksi berjalan baik. Ampas yang menempel tinggi di dinding kertas biasanya berarti tuangan terlalu melebar ke tepi.',
          },
          {
            type: 'note',
            text: 'Jika cangkir terasa asam dan pahit bersamaan, curigai channeling sebelum mengubah gilingan. Pelankan tuangan dan ratakan bed terlebih dahulu.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'James Hoffmann, A Better 1 Cup V60 Technique',
        detail: 'Ketinggian tuang, laju aliran, dan struktur pulse pour.',
      },
      {
        label: 'Coffee Brew Guide, V60 recipe',
        detail: 'Kerataan bed, kontak kertas, dan tanda channeling.',
      },
    ],
  },
  {
    slug: 'grinder-calibration',
    title: 'Kalibrasi grinder Anda',
    summary: 'Temukan titik nol, tentukan rentang kerja, dan catat dalam satuan asli grinder.',
    sections: [
      {
        heading: 'Temukan titik nol',
        blocks: [
          {
            type: 'paragraph',
            text: 'Setelan grinder manual dihitung dari titik saat burr menutup. Jika titik itu meleset, setiap angka yang Anda salin dari resep atau tabel ikut meleset sebanyak itu.',
          },
          {
            type: 'steps',
            items: [
              {
                label: '1',
                title: 'Mulai terbuka dan kosong',
                text: 'Atur grinder jauh lebih kasar dari kebutuhan. Sikat sisa bubuk dan pastikan tidak ada biji di dalam.',
              },
              {
                label: '2',
                title: 'Putar menutup perlahan',
                text: 'Putar ke arah halus tanpa dipaksa sampai burr tidak lagi berputar bebas. Itulah titik nol.',
              },
              {
                label: '3',
                title: 'Hitung dari sana',
                text: 'Buka grinder ke setelan Anda sambil menghitung klik atau putaran. Pada dial bernomor, pastikan angkanya 0 di titik ini.',
              },
            ],
          },
          {
            type: 'note',
            text: 'Untuk grinder elektrik, ikuti petunjuk pabrikan. Jangan nyalakan motor saat burr bersentuhan.',
          },
        ],
      },
      {
        heading: 'Tentukan rentang kerja',
        blocks: [
          {
            type: 'paragraph',
            text: 'Rentang kerja adalah jendela setelan yang menghasilkan rasa enak untuk kopi yang paling sering Anda seduh, bukan satu angka baku. Mulai dari rentang pour over jika Brewmate menampilkannya, seduh, lalu geser sedikit demi sedikit.',
          },
          {
            type: 'steps',
            items: [
              {
                label: '1',
                title: 'Seduh patokan',
                text: 'Pakai resep yang sudah Anda percaya dan jangan ubah variabel lain.',
              },
              {
                label: '2',
                title: 'Cicipi dan geser',
                text: 'Lebih halus jika asam dan encer, lebih kasar jika pahit dan kering.',
              },
              {
                label: '3',
                title: 'Catat rentangnya',
                text: 'Simpan batas bawah dan batas atas di Brewmate agar kemasan kopi berikutnya punya titik awal yang jelas.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Tiga cara membaca setelan',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'Klik dari nol',
                value: 'Comandante C40: 18 hingga 35 klik',
                hint: 'Anda menghitung setiap klik dari posisi tertutup.',
              },
              {
                label: 'Angka pada dial',
                value: 'TIMEMORE S5 Pro: 5 hingga 8 pada dial',
                hint: 'Anda membaca angka yang tercetak pada grinder.',
              },
              {
                label: 'Putaran penuh',
                value: 'TIMEMORE C3 ESP Pro: 1,4 hingga 2,0 putaran',
                hint: 'Anda menghitung putaran utuh dari posisi tertutup.',
              },
            ],
          },
          {
            type: 'paragraph',
            text: 'Rentang bertanda pabrikan berasal dari pembuat grinder. Rentang bertanda hasil uji berasal dari ulasan dan tabel yang dipublikasikan. Jika keduanya tidak kami temukan, Brewmate mengatakannya dan tidak menebak.',
          },
          {
            type: 'note',
            text: 'Brewmate tidak pernah mengonversi setelan antar model. Satu klik pada satu grinder berbeda maknanya pada grinder lain.',
          },
        ],
      },
      {
        heading: 'Agar catatan tetap berguna',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Catat setelan dalam satuan asli grinder, bukan dalam mikron.',
              'Sertakan nama kopi dan tanggal sangrai agar Anda tahu setelan itu milik biji yang mana.',
              'Tulis rasa dalam satu atau dua kata. “Manis, bulat” sudah cukup.',
              'Saat berganti biji kopi, mulai dari titik tengah rentang kerja Anda lalu lakukan dial-in ulang.',
            ],
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Comandante, tanya jawab',
        detail: 'Rentang klik C40 untuk pour over.',
      },
      {
        label: 'TIMEMORE, halaman produk Chestnut S5 Pro',
        detail: 'Referensi pour over pada dial.',
      },
      {
        label: 'The Coffee Chronicler, grind size chart',
        detail: 'Rentang hasil uji, termasuk C3 ESP Pro.',
      },
      {
        label: 'BaristaPath, How to dial in grind size',
        detail: 'Metode dial-in satu variabel.',
      },
    ],
  },
  {
    slug: 'four-six-method',
    title: 'Memahami metode 4:6',
    summary: 'Kerangka lima tuangan ala Tetsu Kasuya untuk menyeimbangkan kemanisan dan kekuatan.',
    sections: [
      {
        heading: 'Konsep dasarnya',
        blocks: [
          {
            type: 'paragraph',
            text: 'Metode 4:6 membagi total air menjadi dua bagian. 40 persen pertama, dituang dalam dua tahap, mengatur keseimbangan manis dan asam. 60 persen sisanya, dituang dalam satu hingga tiga tahap, mengatur kekuatan dan kekentalan (body).',
          },
          {
            type: 'paragraph',
            text: 'Metode ini memakai gilingan lebih kasar dan jeda antar tuangan yang lebih panjang dibanding resep satu cangkir Hoffmann. Jeda itu penting: setiap tuangan sebaiknya turun habis sebelum tuangan berikutnya dimulai.',
          },
        ],
      },
      {
        heading: 'Resep acuan',
        blocks: [
          {
            type: 'table',
            rows: [
              { label: 'Kopi', value: '20 g' },
              { label: 'Air', value: '300 g' },
              { label: 'Rasio', value: '1:15' },
              {
                label: 'Gilingan',
                value: 'Kasar',
                hint: 'Lebih kasar daripada titik awal V60 pada umumnya.',
              },
              { label: 'Suhu air', value: '92°C' },
              { label: 'Total waktu', value: 'Sekitar 3:30' },
            ],
          },
        ],
      },
      {
        heading: 'Lima tahap tuangan',
        blocks: [
          {
            type: 'steps',
            items: [
              { label: '0:00', title: 'Tuang pertama', text: 'Tuang hingga 50 g.' },
              {
                label: '0:45',
                title: 'Tuang kedua',
                text: 'Tuang hingga 120 g. Ini menyelesaikan 40 persen bagian pertama.',
              },
              { label: '1:30', title: 'Tuang ketiga', text: 'Tuang hingga 180 g.' },
              { label: '2:10', title: 'Tuang keempat', text: 'Tuang hingga 240 g.' },
              {
                label: '2:40',
                title: 'Tuang terakhir',
                text: 'Tuang hingga 300 g. Biarkan air turun, lalu angkat dripper pada 3:30.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Mengatur 40 persen pertama',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Tuang pertama 40 g, kedua 80 g: lebih manis dan keasaman lebih lembut.',
              'Tuang pertama 60 g, kedua 60 g: seimbang. Resep di atas, 50 g lalu 70 g, sedikit condong ke manis.',
              'Tuang pertama 80 g, kedua 40 g: lebih cerah dan keasaman lebih menonjol.',
            ],
          },
        ],
      },
      {
        heading: 'Mengatur 60 persen terakhir',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Satu tuangan 180 g: body lebih ringan dan akhir rasa lebih bersih.',
              'Dua tuangan masing-masing 90 g: kekuatan dan body sedang.',
              'Tiga tuangan masing-masing 60 g: body lebih penuh dan rasa lebih kuat.',
            ],
          },
        ],
      },
      {
        heading: 'Gilingan dan ketepatan waktu',
        blocks: [
          {
            type: 'paragraph',
            text: 'Jika air turun terlalu lambat, kasarkan gilingan. Jika tiap tuangan sudah kering jauh sebelum jadwal tuangan berikutnya tiba, haluskan gilingan. Pertahankan jadwal tuangan sambil menyetel gilingan agar perbandingannya adil.',
          },
          {
            type: 'note',
            text: 'Ini adalah kerangka kerja, bukan resep mati. Ubah pembagian tuangannya saja, jangan mengubah semua variabel sekaligus.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Hario Europe, Tetsu Kasuya V60 recipe',
        detail: '20 g kopi, 300 g air, lima tuangan, selesai 3:30.',
      },
      {
        label: 'Honest Coffee Guide, 4:6 method',
        detail: 'Bagaimana pembagian 40 persen dan 60 persen mengubah rasa cangkir.',
      },
    ],
  },
  {
    slug: 'choose-a-dripper',
    title: 'Dripper mana untuk apa',
    summary: 'Kerucut, dasar rata, berkatup, atau kertas tebal, dan apa yang diminta masing-masing.',
    sections: [
      {
        heading: 'Kerucut atau dasar rata',
        blocks: [
          {
            type: 'paragraph',
            text: 'Dripper kerucut mengumpulkan kopi menjadi lapisan dalam yang mengalir lewat satu lubang. Dasar rata menyebarkannya menjadi lapisan tipis yang merata. Roaster sering menyebut dasar rata lebih pemaaf, sedangkan kerucut lebih peka terhadap cara Anda menuang.',
          },
          {
            type: 'table',
            rows: [
              {
                label: 'V60',
                value: 'Kerucut, satu lubang besar',
                hint: 'Gilingan dan tuangan Anda yang mengatur aliran. Kebanyakan resep ditulis untuknya.',
              },
              {
                label: 'Origami',
                value: 'Kerucut berusuk',
                hint: 'Bisa memakai kertas kerucut atau wave, jadi bisa diseduh dengan dua cara.',
              },
              {
                label: 'Kalita Wave',
                value: 'Dasar rata, tiga lubang kecil',
                hint: 'Lubang kecil memperlambat dan meratakan aliran.',
              },
              {
                label: 'Orea',
                value: 'Dasar rata, aliran cepat',
                hint: 'V4 punya empat alas yang bisa ditukar untuk mengubah aliran.',
              },
              {
                label: 'Chemex',
                value: 'Kerucut dengan kertas tebal',
                hint: 'Cangkir sangat bersih. Giling sedikit lebih kasar agar tidak mampat.',
              },
              {
                label: 'Hario Switch',
                value: 'Kerucut dengan katup',
                hint: 'Ditutup untuk merendam, dibuka untuk mengalirkan. Lihat artikel Switch.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Memindahkan resep ke dripper lain',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Pertahankan dosis, air, dan suhu. Ubah gilingan lebih dulu.',
              'Jika turun jauh lebih lambat dari resep, kasarkan gilingan. Jika terlalu cepat, haluskan.',
              'Waktu selesainya bisa berbeda. Nilai rasanya, bukan jamnya.',
              'Pakai kertas yang dibuat untuk dripper Anda, dan bilas sebelum menyeduh.',
            ],
          },
        ],
      },
      {
        heading: 'Jika Anda hanya punya satu',
        blocks: [
          {
            type: 'paragraph',
            text: 'Semuanya bisa menghasilkan cangkir yang enak. Saring daftar resep menurut dripper Anda, seduh satu resep tiga kali, dan kenali sifatnya sebelum membeli yang lain.',
          },
          {
            type: 'note',
            text: 'Brewmate menyebut nama dripper dan pabrikan agar Anda tahu untuk apa sebuah resep ditulis. Tidak ada yang berafiliasi dengan aplikasi ini.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Ozone Coffee, Kalita Wave brew guide',
        detail: 'Dasar rata dibanding kerucut, alas tiga lubang, dan kertas wave.',
      },
      {
        label: 'ORIGAMI, segalanya tentang dripper Origami',
        detail: 'Rusuk, serta kertas kerucut atau wave.',
      },
      {
        label: 'OREA, panduan V4',
        detail: 'Empat alas dan resep untuk masing-masing.',
      },
      {
        label: 'Chemex, Materials and process',
        detail: 'Kertas filter yang tebal.',
      },
    ],
  },
  {
    slug: 'switch-technique',
    title: 'Memakai katup Switch',
    summary: 'Kapan menahan air, kapan melepasnya, dan pengaruhnya di cangkir.',
    sections: [
      {
        heading: 'Dua alat seduh dalam satu',
        blocks: [
          {
            type: 'paragraph',
            text: 'Dengan katup terbuka, Switch bekerja seperti V60: air mengalir melewati kopi lalu keluar. Dengan katup tertutup, kopi terendam di seluruh air, mirip French press yang memakai kertas filter.',
          },
          {
            type: 'bullets',
            items: [
              'Perkolasi, katup terbuka: lebih jernih dan lebih bergantung pada tuangan Anda.',
              'Imersi, katup tertutup: lebih bulat dan lebih mudah diulang, karena waktulah yang bekerja.',
              'Kebanyakan resep Switch memakai keduanya.',
            ],
          },
        ],
      },
      {
        heading: 'Tiga pola untuk dicoba',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'Buka, lalu tutup',
                value: 'Weihong Zhang, harian',
                hint: 'Bloom dengan katup terbuka, tutup pada 0:40, tuang sisanya, lalu buka pada 2:00.',
              },
              {
                label: 'Tutup, buka, tutup',
                value: 'Ole Kristian Bøen',
                hint: 'Rendam bloom, alirkan satu tuangan, lalu rendam lagi.',
              },
              {
                label: 'Buka, buka, tutup dan lebih dingin',
                value: 'Tetsu Kasuya, hybrid',
                hint: 'Dua tuangan mengalir panas. Yang terakhir direndam dengan air jauh lebih dingin.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Kebiasaan yang baik',
        blocks: [
          {
            type: 'bullets',
            items: [
              'Periksa katup sebelum menuang. Lupa membuka katup adalah kesalahan yang paling sering terjadi.',
              'Jangan mengisi melewati bibir dripper saat katup tertutup. Airnya tidak punya jalan keluar.',
              'Buka katup perlahan dan biarkan air turun tanpa diaduk.',
              'Jika air turun lambat setelah direndam, kasarkan gilingan.',
            ],
          },
          {
            type: 'note',
            text: 'Saat menyeduh, Brewmate memberi tahu kapan membuka dan menutup katup, dan menyebutkan perubahannya satu tahap lebih awal.',
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Homegrounds, Coffee brew timer',
        detail: 'Resep Switch Zhang dan Bøen.',
      },
      {
        label: 'Honest Coffee Guide, Tetsu Kasuya hybrid method',
        detail: 'Urutan katup dan tuangan terakhir yang lebih dingin.',
      },
    ],
  },
  {
    slug: 'iced-pour-over',
    title: 'Pour over es',
    summary: 'Seduh pekat dan panas ke atas es, dan hitung es sebagai air.',
    sections: [
      {
        heading: 'Konsep dasarnya',
        blocks: [
          {
            type: 'paragraph',
            text: 'Air panas menarik aroma dan keasaman yang tertinggal pada seduhan dingin. Menyeduh langsung ke atas es menjaga keduanya sekaligus mendinginkan kopi seketika. Es mencair ke dalam cangkir, jadi sebagian air Anda harus berupa es sejak awal.',
          },
        ],
      },
      {
        heading: 'Membagi air',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'James Hoffmann',
                value: '300 g panas + 200 g es',
                hint: '32,5 g kopi. Es adalah 40 persen dari air.',
              },
              {
                label: 'Partners Coffee',
                value: '200 g panas + 100 g es',
                hint: '20 g kopi. Es adalah sepertiga dari air.',
              },
              {
                label: 'OREA',
                value: '160 g panas + 140 g es',
                hint: '18 g kopi. Es hampir setengah dari air.',
              },
            ],
          },
          {
            type: 'paragraph',
            text: 'Rasio totalnya tetap dekat dengan seduhan panas, antara 1:15 dan 1:17 dengan es ikut dihitung.',
          },
          {
            type: 'note',
            text: 'Di Brewmate, total air adalah air yang Anda tuang. Es dicantumkan terpisah dan ikut berubah saat Anda mengubah dosis.',
          },
        ],
      },
      {
        heading: 'Langkah demi langkah',
        blocks: [
          {
            type: 'steps',
            items: [
              {
                label: '1',
                title: 'Timbang es',
                text: 'Masukkan ke server, letakkan dripper di atasnya, lalu nolkan timbangan.',
              },
              {
                label: '2',
                title: 'Giling sedikit lebih halus',
                text: 'Air panas yang melewati kopi lebih sedikit, jadi ekstraksinya perlu dibantu.',
              },
              {
                label: '3',
                title: 'Seduh panas',
                text: 'Bloom dan tuang seperti biasa, langsung ke atas es.',
              },
              {
                label: '4',
                title: 'Putar dan sajikan',
                text: 'Putar server sampai sebagian besar es mencair, lalu tuang ke atas es baru.',
              },
            ],
          },
        ],
      },
      {
        heading: 'Jika rasa belum pas',
        blocks: [
          {
            type: 'table',
            rows: [
              {
                label: 'Encer',
                value: 'Kurangi es',
                hint: 'Atau haluskan gilingan. Es yang besar dan sangat dingin mencair lebih lambat.',
              },
              {
                label: 'Asam dan tipis',
                value: 'Haluskan gilingan',
                hint: 'Setelah itu coba air lebih panas.',
              },
              {
                label: 'Pahit',
                value: 'Kasarkan gilingan',
                hint: 'Seduhan pendek dan pekat cepat terasa kasar jika gilingannya terlalu halus.',
              },
            ],
          },
        ],
      },
    ],
    sources: [
      {
        label: 'Homegrounds, Coffee brew timer',
        detail: 'Resep es James Hoffmann.',
      },
      {
        label: 'Partners Coffee, Flash brew recipe',
        detail: 'Seduhan gaya Jepang di atas es.',
      },
      {
        label: 'OREA, panduan V4',
        detail: 'Resep OG Iced.',
      },
    ],
  },
];
