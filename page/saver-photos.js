'use strict';
// frame-1: screensaver photos: mosques, shrines and landscapes (no crowd shots). Wikimedia Commons images (free licences), shown at 1280 px from
// upload.wikimedia.org with the photographer and licence on screen. "page" is each file's Commons page.
var SAVER_PHOTOS = [
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/cc/Mubashshir-055.jpg/1280px-Mubashshir-055.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Dargah of Khwaja Moinuddin Chishti",
    "place": "Ajmer Sharif, India",
    "credit": "Mubashshir Rizvi · CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Mubashshir-055.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/9f/Green_Dome_at_the_Prophet%27s_Mosque%2C_Medina.jpg/1280px-Green_Dome_at_the_Prophet%27s_Mosque%2C_Medina.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "The Green Dome, Al-Masjid an-Nabawi",
    "place": "Madinah",
    "credit": "Haseeb Malik 07 · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Green_Dome_at_the_Prophet%27s_Mosque,_Medina.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4b/Lake_Attabad%2C_Hunza_Nagar%2C_Pakistan.jpg/1280px-Lake_Attabad%2C_Hunza_Nagar%2C_Pakistan.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Attabad Lake",
    "place": "Hunza, Pakistan",
    "credit": "Taha Rafiq · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Lake_Attabad,_Hunza_Nagar,_Pakistan.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b2/Taj_Mahal_Tomb_at_sunrise.JPG/1280px-Taj_Mahal_Tomb_at_sunrise.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Taj Mahal at sunrise",
    "place": "Agra, India",
    "credit": "MarcBW · CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Taj_Mahal_Tomb_at_sunrise.JPG"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/0e/Al-Masjid_An-Nabawi_%28Bird%27s_Eye_View%29.jpg/1280px-Al-Masjid_An-Nabawi_%28Bird%27s_Eye_View%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Al-Masjid an-Nabawi",
    "place": "Madinah",
    "credit": "Konevi · CC0",
    "page": "https://commons.wikimedia.org/wiki/File:Al-Masjid_An-Nabawi_(Bird%27s_Eye_View).jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/%D8%A7%D9%84%D8%AD%D8%B6%D8%B1%D8%A9_%D8%A7%D9%84%D9%82%D8%A7%D8%AF%D8%B1%D9%8A%D8%A9_%D9%85%D9%86%D8%B8%D8%B1_%D8%B9%D8%A7%D9%85.jpg/1280px-%D8%A7%D9%84%D8%AD%D8%B6%D8%B1%D8%A9_%D8%A7%D9%84%D9%82%D8%A7%D8%AF%D8%B1%D9%8A%D8%A9_%D9%85%D9%86%D8%B8%D8%B1_%D8%B9%D8%A7%D9%85.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Shrine of Shaykh Abdul Qadir Gilani (Ghaus-e-Azam)",
    "place": "Baghdad, Iraq",
    "credit": "Mustafa Waad Saeed · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:%D8%A7%D9%84%D8%AD%D8%B6%D8%B1%D8%A9_%D8%A7%D9%84%D9%82%D8%A7%D8%AF%D8%B1%D9%8A%D8%A9_%D9%85%D9%86%D8%B8%D8%B1_%D8%B9%D8%A7%D9%85.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/c/c2/Wadi_rum_desert.jpg/1280px-Wadi_rum_desert.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Wadi Rum",
    "place": "Jordan",
    "credit": "Peter Chisholm · CC0",
    "page": "https://commons.wikimedia.org/wiki/File:Wadi_rum_desert.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/31/Dargah_of_moinuddin_chishti.jpg/1280px-Dargah_of_moinuddin_chishti.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Dargah of Khwaja Moinuddin Chishti",
    "place": "Ajmer Sharif, India",
    "credit": "VrMUSLIM · CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Dargah_of_moinuddin_chishti.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a4/Dome_of_the_Rock%2C_South_Facade_%282008%29_06.jpg/1280px-Dome_of_the_Rock%2C_South_Facade_%282008%29_06.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Dome of the Rock",
    "place": "Jerusalem",
    "credit": "Godot13 · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Dome_of_the_Rock,_South_Facade_(2008)_06.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/6/69/Shrine_of_Imam_Ali_Najaf_August_2023.jpg/1280px-Shrine_of_Imam_Ali_Najaf_August_2023.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Shrine of Imam Ali",
    "place": "Najaf, Iraq",
    "credit": "Goudarz.memar · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Shrine_of_Imam_Ali_Najaf_August_2023.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Nanga_Parbat_%28Fairy_Meadows%29.jpg/1280px-Nanga_Parbat_%28Fairy_Meadows%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Nanga Parbat from Fairy Meadows",
    "place": "Gilgit-Baltistan, Pakistan",
    "credit": "Zaki Khan89 · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Nanga_Parbat_(Fairy_Meadows).jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/f/fa/Badshahi_Mosque_in_the_evening.jpg/1280px-Badshahi_Mosque_in_the_evening.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Badshahi Mosque",
    "place": "Lahore, Pakistan",
    "credit": "Aizads · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Badshahi_Mosque_in_the_evening.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/7/78/Buland_Darwaza%2C_la_troisi%C3%A8me_porte_du_darg%C3%A2h_Sharif%2C_qui_donne_acc%C3%A8s_au_mausol%C3%A9e_de_Khadja-ud-Din_-_A58951.jpg/1280px-Buland_Darwaza%2C_la_troisi%C3%A8me_porte_du_darg%C3%A2h_Sharif%2C_qui_donne_acc%C3%A8s_au_mausol%C3%A9e_de_Khadja-ud-Din_-_A58951.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Buland Darwaza, Dargah Sharif (1920s)",
    "place": "Ajmer, India",
    "credit": "Dumas Roger · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Buland_Darwaza,_la_troisi%C3%A8me_porte_du_darg%C3%A2h_Sharif,_qui_donne_acc%C3%A8s_au_mausol%C3%A9e_de_Khadja-ud-Din_-_A58951.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/ab/Dome_of_the_Rock_in_sunset.JPG/1280px-Dome_of_the_Rock_in_sunset.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Dome of the Rock at sunset",
    "place": "Jerusalem",
    "credit": "Zxc0505 · CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Dome_of_the_Rock_in_sunset.JPG"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/34/Rub_al_Khali_002.JPG/1280px-Rub_al_Khali_002.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Rub’ al Khali, the Empty Quarter",
    "place": "Arabia",
    "credit": "Nepenthes · CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Rub_al_Khali_002.JPG"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Sultan_Ahmed_Mosque-Blue_Mosque-at_dusk.JPG/1280px-Sultan_Ahmed_Mosque-Blue_Mosque-at_dusk.JPG?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Sultan Ahmed Mosque at dusk",
    "place": "Istanbul, Türkiye",
    "credit": "Jorge Láscar · CC BY-SA 3.0",
    "page": "https://commons.wikimedia.org/wiki/File:Sultan_Ahmed_Mosque-Blue_Mosque-at_dusk.JPG"
  },
  {
    "src": "https://upload.wikimedia.org/wikipedia/commons/d/d9/-%28%D9%85%D8%B1%D9%82%D8%AF_%D8%A7%D9%84%D8%B3%D9%8A%D8%AF_%D8%A7%D8%AD%D9%85%D8%AF_%D8%A7%D9%84%D8%B1%D9%81%D8%A7%D8%B9%D9%8A%29_52_%D9%83%D9%85_%D8%B4%D8%B1%D9%82_%D9%85%D8%AF%D9%8A%D9%86%D8%A9_%D8%A7%D9%84%D8%B1%D9%81%D8%A7%D8%B9%D9%8A.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail_unscaled",
    "name": "Shrine of Sayyid Ahmad Kabir al-Rifa’i",
    "place": "Iraq",
    "credit": "Raghib rzeeg · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:-(%D9%85%D8%B1%D9%82%D8%AF_%D8%A7%D9%84%D8%B3%D9%8A%D8%AF_%D8%A7%D8%AD%D9%85%D8%AF_%D8%A7%D9%84%D8%B1%D9%81%D8%A7%D8%B9%D9%8A)_52_%D9%83%D9%85_%D8%B4%D8%B1%D9%82_%D9%85%D8%AF%D9%8A%D9%86%D8%A9_%D8%A7%D9%84%D8%B1%D9%81%D8%A7%D8%B9%D9%8A.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e4/Neelum_Valley%2CAzad_Kashmir.jpg/1280px-Neelum_Valley%2CAzad_Kashmir.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Neelum Valley",
    "place": "Azad Kashmir",
    "credit": "Kasim Patel · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Neelum_Valley,Azad_Kashmir.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Jerusalem-2013-Temple_Mount-Al-Aqsa_Mosque_%28NE_exposure%29.jpg/1280px-Jerusalem-2013-Temple_Mount-Al-Aqsa_Mosque_%28NE_exposure%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Al-Aqsa Mosque",
    "place": "Jerusalem",
    "credit": "Godot13 · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Jerusalem-2013-Temple_Mount-Al-Aqsa_Mosque_(NE_exposure).jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/38/Faisal_Mosque_snuggled_in_the_hills_of_Margalla.jpg/1280px-Faisal_Mosque_snuggled_in_the_hills_of_Margalla.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Faisal Mosque",
    "place": "Islamabad, Pakistan",
    "credit": "Shoaib Zafar · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Faisal_Mosque_snuggled_in_the_hills_of_Margalla.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/44/Wide_shot_of_the_Green_Dome_at_The_Prophet%27s_Mosque_%28Al_Masjid-e-Nabawi%29.jpg/1280px-Wide_shot_of_the_Green_Dome_at_The_Prophet%27s_Mosque_%28Al_Masjid-e-Nabawi%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "The Green Dome, Al-Masjid an-Nabawi",
    "place": "Madinah",
    "credit": "TheHadiRahim · CC0",
    "page": "https://commons.wikimedia.org/wiki/File:Wide_shot_of_the_Green_Dome_at_The_Prophet%27s_Mosque_(Al_Masjid-e-Nabawi).jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/03/Attabad_Lake_Hunza_Valley.jpg/1280px-Attabad_Lake_Hunza_Valley.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Attabad Lake",
    "place": "Hunza, Pakistan",
    "credit": "Azeemtariq9293 · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Attabad_Lake_Hunza_Valley.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4c/Jama_Masjid%2C_Domes_and_minarets%2C_Old_Delhi%2C_India.jpg/1280px-Jama_Masjid%2C_Domes_and_minarets%2C_Old_Delhi%2C_India.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Jama Masjid",
    "place": "Delhi, India",
    "credit": "Vyacheslav Argenberg · CC BY 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Jama_Masjid,_Domes_and_minarets,_Old_Delhi,_India.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a3/Meshed_ali_usnavy_%28PD%29.jpg/1280px-Meshed_ali_usnavy_%28PD%29.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Shrine of Imam Ali",
    "place": "Najaf, Iraq",
    "credit": "U.S. Navy photo by Photographer's Mate 1st Class Arlo K. Abrahamson. · Public domain",
    "page": "https://commons.wikimedia.org/wiki/File:Meshed_ali_usnavy_(PD).jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/3/30/Ar-Rub%27_Al-Khali_%28Oman%29_kz01.jpg/1280px-Ar-Rub%27_Al-Khali_%28Oman%29_kz01.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Rub’ al Khali",
    "place": "Oman",
    "credit": "Krzysztof Ziarnek, Kenraiz · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Ar-Rub%27_Al-Khali_(Oman)_kz01.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/9/91/Sultan_Ahmed_Mosque_at_night.jpg/1280px-Sultan_Ahmed_Mosque_at_night.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Sultan Ahmed Mosque at night",
    "place": "Istanbul, Türkiye",
    "credit": "Kenyoni · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:Sultan_Ahmed_Mosque_at_night.jpg"
  },
  {
    "src": "https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b0/%D9%85%D8%B3%D8%AC%D8%AF_%D8%A7%D9%84%D8%B1%D9%81%D8%A7%D8%B9%D9%8A_%D9%88_%D9%85%D8%B3%D8%AC%D8%AF_%D8%A7%D9%84%D8%B3%D9%84%D8%B7%D8%A7%D9%86_%D8%AD%D8%B3%D9%86_-_Rifai_Mosque_and_Sultan_Hassan_mosque.jpg/1280px-%D9%85%D8%B3%D8%AC%D8%AF_%D8%A7%D9%84%D8%B1%D9%81%D8%A7%D8%B9%D9%8A_%D9%88_%D9%85%D8%B3%D8%AC%D8%AF_%D8%A7%D9%84%D8%B3%D9%84%D8%B7%D8%A7%D9%86_%D8%AD%D8%B3%D9%86_-_Rifai_Mosque_and_Sultan_Hassan_mosque.jpg?utm_source=commons.wikimedia.org&utm_campaign=imageinfo&utm_content=thumbnail",
    "name": "Al-Rifa’i and Sultan Hassan Mosques",
    "place": "Cairo, Egypt",
    "credit": "Mahmoud Mostafa Ashour · CC BY-SA 4.0",
    "page": "https://commons.wikimedia.org/wiki/File:%D9%85%D8%B3%D8%AC%D8%AF_%D8%A7%D9%84%D8%B1%D9%81%D8%A7%D8%B9%D9%8A_%D9%88_%D9%85%D8%B3%D8%AC%D8%AF_%D8%A7%D9%84%D8%B3%D9%84%D8%B7%D8%A7%D9%86_%D8%AD%D8%B3%D9%86_-_Rifai_Mosque_and_Sultan_Hassan_mosque.jpg"
  }
];
