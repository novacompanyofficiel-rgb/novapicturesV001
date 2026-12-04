// =====================================================================
//  NOVA PICTURES — RÉGLAGES DU SITE
//  Tu ne modifies QUE ce qui est entre les apostrophes '...'.
// =====================================================================
//
//  VIDÉOS : colle le lien de chaque vidéo sur sa ligne. Tous ces liens marchent :
//    • YouTube ou YouTube Shorts   https://www.youtube.com/watch?v=...   /  https://youtube.com/shorts/...
//    • Google Drive                https://drive.google.com/file/d/.../view
//                                  (partage : « Toute personne disposant du lien »)
//    • TikTok                      https://www.tiktok.com/@compte/video/...
//    • Instagram (reel ou post)    https://www.instagram.com/reel/...
//    • Facebook                    https://www.facebook.com/.../videos/...
//    • Vimeo                       https://vimeo.com/...
//    • Fichier MP4                 'videos/ma-video.mp4'  ou  https://.../video.mp4
//  Laisse '' (vide) : la vignette s'affiche à la place de la vidéo.
// =====================================================================
window.NOVA_CONFIG = Object.freeze({

  // ---------- Contact ----------
  whatsappNumber: '21698626846',   // numéro principal : +216 98 626 846 (format international, sans + ni espaces)
  // Plusieurs numéros WhatsApp : au clic, le visiteur choisit. Une ligne par numéro.
  //   label  : le nom affiché (ex. 'Commercial', 'Production', un prénom). Laisse '' pour afficher juste le numéro.
  //   number : format international, sans + ni espaces (216 + les 8 chiffres)
  // Lien « Laisser un avis Google » (fiche Google Business) : colle-le ici quand la fiche est vérifiée.
  //   Google Business → « Demander des avis » → copier le lien (ex. https://g.page/r/XXXX/review).
  //   Vide = le bouton ne s'affiche pas.
  googleReviewUrl: '',

  whatsapp: [
    { label: '', number: '21698626846' },
  ],
  contactEmail: 'novacompany.officiel@gmail.com',
  calendlyUrl: '',                 // facultatif

  social: {
    instagram: 'https://www.instagram.com/novapictures.tn/',
    facebook: 'https://www.facebook.com/profile.php?id=61596905952020',
    tiktok: 'https://www.tiktok.com/@novapictures.tn',
    youtube: 'https://www.youtube.com/@novapictures.tunisia'
  },

  // ---------- Formulaires (Google Apps Script → Google Sheets) ----------
  // Reçoit les demandes de démo ET les avis clients (champ form_type = 'demo' ou 'avis').
  formEndpoint: 'https://script.google.com/macros/s/AKfycbyffILrOT4VQt1EYtpXNOKrDyn3vknqcU0VP1Y_spmH7XQvYjRdCUms2I9naQ9MJFCePg/exec',

  // ---------- Vidéos ----------
  video: {
    intro:    'videos/video presntation/intro-coming-soon-30s.mp4',
    introPoster: 'videos/video presntation/intro-coming-soon.jpg', // 1re image de l'intro (affichée pendant le chargement)
    showreel: 'videos/video presntation/intro-coming-soon-30s.mp4',
    showreelPoster: 'videos/video presntation/intro-coming-soon.jpg',

    // ----- REELS (section « Créations ») -----
    // Une ligne = une vidéo. Ajoute ou supprime des lignes quand tu veux :
    // le compteur « 06 Reels » se met à jour tout seul.
    // Les 3 premières s'affichent sur les cartes (centre, gauche, droite).
    reels: [
      'videos/reels-web/a133-hd.mp4',
      'videos/reels-web/a15-hd.mp4',
      'videos/reels-web/AQM6Mhj-hd.mp4',
      'videos/reels-web/AQMpxHz-hd.mp4',
      'videos/reels-web/AQMw9JB-hd.mp4',
    ],

    // ----- PORTFOLIO PRODUCTION (événements, clips, films de marque) -----
    // Ajoute un objet par projet. video accepte un fichier local ou un lien pris en charge.
    // Vidéo verticale (format téléphone) : ajoute "vertical":true → carte étroite 9:16.
    // Ajoute aussi "reel":true → la vidéo apparaît en plus dans les Reels (section « كل concept ينجم يتصوّر »).
    production: [
      {"title":"Reels · 03","category":"Reels","video":"https://www.youtube.com/watch?v=PUJQRfFGltI","vertical":true},
      {"title":"Publicités · 01","category":"Publicités","video":"https://www.youtube.com/watch?v=XSh2NkQfcMQ"},
      {"title":"Fix N Go — Promotional Video","category":"Publicités","video":"https://www.youtube.com/watch?v=9j4Ohvev94I"},
      {"title":"Sport · 01","category":"Sport","video":"https://www.youtube.com/watch?v=nmMtv3I18A8"},
      {"title":"Podcasts · 02","category":"Podcasts","video":"https://www.youtube.com/watch?v=auFlxUPcJ_Q"},
      {"title":"Reels · 08","category":"Reels","video":"https://www.youtube.com/watch?v=c8rZc6w0Ai8","vertical":true,"reel":true},
      {"title":"Événements · 16","category":"Événements","video":"https://www.youtube.com/watch?v=6jcuUCNOL5E"},
      {"title":"Films de marque · 01","category":"Films de marque","video":"https://www.youtube.com/watch?v=mIcE34d0q0k","vertical":true},
      {"title":"Clips · 01","category":"Clips","video":"https://www.youtube.com/watch?v=AqRqk5jkHYw"},
      {"title":"Événements · 03","category":"Événements","video":"https://www.youtube.com/watch?v=7nMqZr6C4oQ"},
      {"title":"Restaurants · 01","category":"Restaurants","video":"https://www.youtube.com/watch?v=c-2cfD9uTz4","vertical":true},
      {"title":"Événements · 08","category":"Événements","video":"https://www.youtube.com/watch?v=5Mmupch8lz0"},
      {"title":"Reels · 02","category":"Reels","video":"https://www.youtube.com/watch?v=CJiSbX9_12k"},
      {"title":"Clips · 02","category":"Clips","video":"https://www.youtube.com/watch?v=bKXIAp6XuQo"},
      {"title":"Sport · 05","category":"Sport","video":"https://www.youtube.com/watch?v=h6ydwfeUnU4"},
      {"title":"Mariages · 01","category":"Mariages","video":"https://www.youtube.com/watch?v=DwgKo4EJ4rE"},
      {"title":"Mariages · 03","category":"Mariages","video":"https://www.youtube.com/watch?v=SvQCOFN941M","vertical":true},
      {"title":"Publicités · 02","category":"Publicités","video":"https://www.youtube.com/watch?v=3aIjKCGgzJw"},
      {"title":"Clips · 03","category":"Clips","video":"https://www.youtube.com/watch?v=K7LccZvrzF0"},
      {"title":"Courts métrages · 02","category":"Courts métrages","video":"https://www.youtube.com/watch?v=19YuxV38pwk","vertical":true},
      {"title":"Événements · 02","category":"Événements","video":"https://www.youtube.com/watch?v=03yXC82N3AA"},
      {"title":"Reels · 13","category":"Reels","video":"https://www.youtube.com/watch?v=qLFwrvMc1OM","vertical":true},
      {"title":"Sport · 02","category":"Sport","video":"https://www.youtube.com/watch?v=e08Ia3rFgms"},
      {"title":"Sport · 03","category":"Sport","video":"https://www.youtube.com/watch?v=WjLna4E_Ulg"},
      {"title":"Reels · 11","category":"Reels","video":"https://www.youtube.com/watch?v=0Orb9gH7pSo","vertical":true,"reel":true},
      {"title":"Reels · 04","category":"Reels","video":"https://www.youtube.com/watch?v=W1YmQYkr7ck","vertical":true},
      {"title":"Publicités · 05","category":"Publicités","video":"https://www.youtube.com/watch?v=1FJgRNfqhJY"},
      {"title":"Cafés · 04","category":"Cafés","video":"https://www.youtube.com/watch?v=LX1x722Nhj0","vertical":true},
      {"title":"Publicités · 03","category":"Publicités","video":"https://www.youtube.com/watch?v=5iZL8A-Eo-I","vertical":true,"reel":true},
      {"title":"Événements · 01","category":"Événements","video":"https://www.youtube.com/watch?v=iZVt1LDjv3U"},
      {"title":"Mariages · 02","category":"Mariages","video":"https://www.youtube.com/watch?v=Iw_pCjwoNJ0","vertical":true},
      {"title":"Cafés · 01","category":"Cafés","video":"https://www.youtube.com/watch?v=88TDyPsQYDc"},
      {"title":"Sport · 04","category":"Sport","video":"https://www.youtube.com/watch?v=aP6L0b45BPw","vertical":true},
      {"title":"Événements · 11","category":"Événements","video":"https://www.youtube.com/watch?v=UEQRXsorVdg"},
      {"title":"Cafés · 05","category":"Cafés","video":"https://www.youtube.com/watch?v=g2BgQ82NIqc","vertical":true},
      {"title":"Sport · 07","category":"Sport","video":"https://www.youtube.com/watch?v=YTADdiPJp8A"},
      {"title":"Sport · 06","category":"Sport","video":"https://www.youtube.com/watch?v=EEeGQEJ7fb8"},
      {"title":"Événements · 06","category":"Événements","video":"https://www.youtube.com/watch?v=TfhGM8aKTng"},
      {"title":"Cafés · 06","category":"Cafés","video":"https://www.youtube.com/watch?v=5eTmmVEg1w4","vertical":true},
      {"title":"Sport · 09","category":"Sport","video":"https://www.youtube.com/watch?v=n-kjUEv-Q-M","vertical":true},
      {"title":"Reels · 09","category":"Reels","video":"https://www.youtube.com/watch?v=FD57r_moa1I","vertical":true,"reel":true},
      {"title":"Sport · 11","category":"Sport","video":"https://www.youtube.com/watch?v=-2t0D-OBa9k","vertical":true},
      {"title":"Événements · 13","category":"Événements","video":"https://www.youtube.com/watch?v=j1mLQJVDO-U","vertical":true},
      {"title":"Sport · 10","category":"Sport","video":"https://www.youtube.com/watch?v=8YdmdmllSPo","vertical":true},
      {"title":"Courts métrages · 03","category":"Courts métrages","video":"https://www.youtube.com/watch?v=y95LTGbLHvg"},
      {"title":"Courts métrages · 01","category":"Courts métrages","video":"https://www.youtube.com/watch?v=bTsc44mFGBU"},
      {"title":"Podcasts · 03","category":"Podcasts","video":"https://www.youtube.com/watch?v=JFzv0Hv-6P8","vertical":true},
      {"title":"Podcasts · 01","category":"Podcasts","video":"https://www.youtube.com/watch?v=M33JDlNnrTc"},
      {"title":"Podcasts · 04","category":"Podcasts","video":"https://www.youtube.com/watch?v=tg7j_cjcR1Y"},
      {"title":"Événements · 07","category":"Événements","video":"https://www.youtube.com/watch?v=dPzG_qQSEEE"},
      {"title":"Événements · 09","category":"Événements","video":"https://www.youtube.com/watch?v=-eV-HlgjkeQ"},
      {"title":"Événements · 10","category":"Événements","video":"https://www.youtube.com/watch?v=z1vNjcQsWMw"},
      {"title":"Événements · 15","category":"Événements","video":"https://www.youtube.com/watch?v=G0l3YJJDOcY"},
      {"title":"Événements · 04","category":"Événements","video":"https://www.youtube.com/watch?v=hFPQ0kIlPqI"},
      {"title":"Événements · 12","category":"Événements","video":"https://www.youtube.com/watch?v=IYhiNQD0NFk"},
      {"title":"Événements · 14","category":"Événements","video":"https://www.youtube.com/watch?v=7rGZ1EZlGiA"},
      {"title":"Publicités · 04","category":"Publicités","video":"https://www.youtube.com/watch?v=16VvKqqkOeU"},
    ],

    // ----- AVIS CLIENTS EN VIDÉO -----
    // Une ligne = un avis. Ajoute ou supprime des lignes quand tu veux.
    //   name : le nom affiché   role : la ligne sous le nom   video : le fichier ou le lien
    reviews: [
      { name: 'Témoignage client 2', role: '', video: 'videos/reviews/IMG_9281-web.mp4', poster: 'videos/reviews/IMG_9281-web.jpg' },
      { name: 'Témoignage client', role: '', video: 'videos/reviews/L3ziiiz0028-web.mp4', poster: 'videos/reviews/L3ziiiz0028-web.jpg' },
    ],

    reviewAudio: ''  // Avis audio (fichier MP3)
  },

  // ---------- Avis écrits publiés sur le site ----------
  // Les avis envoyés par les clients arrivent dans Google Sheets. Pour en PUBLIER un,
  // copie-le ici (après l'avoir relu). Ils apparaissent dans « Avis clients ».
  // Exemple :
  //   { name: 'Sarra B.', brand: 'Karellie.tn', rating: 5, text: 'Vidéos livrées en 24 h, top qualité.' },
  writtenReviews: [
  ]
});
