// Example configuration. Copy to page/config.js (git-ignored) and fill in your own Home Assistant
// address and entity IDs. No token is needed: sign-in is done by auth.js (HA's own login, OAuth).
(function () {
  var P = 'sensor.islamic_prayer_times_';
  var cfg = {
    base: 'http://homeassistant.local:8123',
    ws: 'ws://homeassistant.local:8123/api/websocket',
    host: 'homeassistant.local:8123',
    weather: 'weather.forecast_home',
    waste: '',
    calendars: ['calendar.family', 'calendar.united_states', 'calendar.islamic_holidays'],
    holidays: ['calendar.united_states', 'calendar.islamic_holidays'],
    todo: 'todo.frame', // a Local To-do list (keeps due times)
    events: 'calendar.family', // the add sheet can also create events here
    // Reminder / event alerts from HA's "Frame: reminders and event alerts" automation.
    alerts: { text: 'input_text.frame_alert', chimeFile: 'reminder.wav', phoneName: 'your phone' },
    climate: ['climate.downstairs', 'climate.living_room', 'climate.bedroom_ac'],
    lights: [
      { id: 'light.living_room', name: 'Living room', room: 'Downstairs' },
      { id: 'light.bedroom', name: 'Bedroom', room: 'Upstairs' },
      { id: 'light.desk_lamp', name: 'Desk lamp', room: 'Upstairs' },
      { id: 'light.porch', name: 'Porch', room: 'Outside' },
      { id: 'light.garage', name: 'Garage', room: 'Outside' },
    ],
    ev: null,
    music: null,
    recipes: null,
    prayer: {
      prefix: P,
      athan: [
        { id: 'automation.athan_day', name: 'Athan' },
        { id: 'automation.athan_fajr', name: 'Fajr athan' },
        { id: 'input_boolean.dua_after_athan', name: 'Dua after' },
      ],
    },
    // Eufy camera.* pictures (needs an Eufy integration whose camera.* picture follows the latest event); `live` = P2P livestream.
    cameras: [
      { id: 'camera.doorbell', live: 'camera.doorbell', name: 'Doorbell' },
      { id: 'camera.side_door', live: 'camera.side_door', name: 'Side door' },
      { id: 'camera.backyard', live: 'camera.backyard', name: 'Backyard' },
      { id: 'camera.garage', live: 'camera.garage', name: 'Garage' },
    ],
    quick: [
      { id: 'light.living_room', name: 'Living room' },
      { id: 'light.porch', name: 'Porch' },
      { id: 'switch.upstairs_hall', name: 'Upstairs hall' },
      { id: 'cover.garage_door', name: 'Garage door', confirm: true },
    ],
    // Thermostat shortcut in the Today panel (-/+ change the target by 1 degree).
    homeClimate: { id: 'climate.living_room', name: 'Living room' },
    // Curated, self-contained ayat (surah:ayah); the text is fetched from api.alquran.cloud.
    ayah: { translation: 'en.sahih', everyMinutes: 60, list: [
      '1:5', '2:45', '2:152', '2:153', '2:186', '2:201', '2:216', '3:8', '3:139', '3:159', '3:173',
      '3:190', '7:23', '7:156', '8:46', '9:51', '11:88', '12:87', '13:28', '14:7', '14:40', '16:18', '16:97', '17:24',
      '18:10', '20:114', '21:87', '25:74', '28:24', '29:45', '33:41', '35:15', '39:53', '40:60', '49:13', '50:16',
      '55:13', '64:11', '65:3', '67:2', '93:5', '94:5', '94:6', '103:3', '112:1',
    ] },
    // Athan from HA: its automations press these buttons. Day: slide + full volume; Fajr: audio only, 30 %.
    athan: {
      button: 'input_button.frame_athan',
      fajrButton: 'input_button.frame_athan_fajr',
      // HA switches for the athan on this frame (Prayer tab, "Athan on this frame").
      frameSwitches: { day: 'input_boolean.athan_on_frame', fajr: 'input_boolean.fajr_athan_on_frame', dua: 'input_boolean.dua_after_athan_on_frame' },
      files: { day: '/local/athan/athan.mp3', fajr: '/local/athan/fajr.mp3', dua: '/local/athan/dua.mp3' },
      dayVolume: 1,
      fajrVolume: 0.3,
    },
    // Doorbell popup from HA (automation "Frame doorbell: popup on ring" presses the button).
    doorbell: {
      button: 'input_button.frame_doorbell',
      chime: 'input_boolean.frame_doorbell_chime',
      // Snapshot source for the popup (refreshed every 2 s).
      camera: 'camera.doorbell',
      live: 'camera.doorbell', // P2P livestream while the popup is open
      chimeFile: 'chime.wav',
      showSeconds: 180,
    },
    // Naat tab: a YouTube playlist (the list=PL… id of an Unlisted or Public playlist) or one video id.
    naat: { playlist: '', video: 'EBqRqxA82gs' },
    // Daytime screensaver: after idleMinutes without a touch, dim the backlight and show mosques, shrines and
    // landscapes (saver-photos.js) with a Quranic dua or a hadith. Not during the night window.
    screensaver: { idleMinutes: 5, dimLevel: 50, photoSeconds: 40, textSeconds: 80,
      duas: ['2:201', '3:8', '7:23', '14:40', '17:24', '20:114', '21:87', '23:118', '25:74', '28:24'] },
    // Backlight fully off from this time until 15 min before Fajr; a tap wakes it for 2 minutes.
    night: { off: 'input_datetime.frame_screen_off', fajr: P + 'fajr_prayer', onLevel: 205, wakeMinutes: 2 },
  };
  cfg.extraIds = ['fajr_prayer', 'sunrise_time', 'dhuhr_prayer', 'asr_prayer', 'maghrib_prayer', 'isha_prayer']
    .map(function (k) { return P + k; })
    .concat(cfg.prayer.athan.map(function (a) { return a.id; }), cfg.cameras.map(function (c) { return c.id; }), cfg.cameras.map(function (c) { return c.live; }).filter(Boolean), [cfg.night.off],
      cfg.quick.map(function (q) { return q.id; }), [cfg.athan.button, cfg.athan.fajrButton, cfg.doorbell.button, cfg.doorbell.chime, cfg.doorbell.camera, cfg.alerts.text],
      Object.keys(cfg.athan.frameSwitches).map(function (k) { return cfg.athan.frameSwitches[k]; }));
  window.CONFIG = cfg;
})();
